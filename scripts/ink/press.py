"""Inks flat backdrops and props so they match the figures, and packs every drawing for the site.
python press.py flat FLAT_DIR OUT_DIR [name-part ...]   |   python press.py pack ART_DIR FLAT_OUT PUBLIC_DIR SIZES_JSON"""
import sys, os, json, glob
import numpy as np
from PIL import Image
INK = np.array([17, 11, 20], np.float32)

def blur(a, r):
    for ax in (0, 1):
        p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(2)], mode="edge"); c = np.cumsum(p, ax, dtype=np.float64); n = 2 * r + 1
        a = ((c[n:] - c[:-n]) if ax == 0 else (c[:, n:] - c[:, :-n])).astype(np.float32) / n
    return a

def noise(h, w, cell, seed):
    rng = np.random.default_rng(seed); g = rng.random((h // cell + 3, w // cell + 3), dtype=np.float32); return np.asarray(Image.fromarray(g).resize(((g.shape[1]) * cell, (g.shape[0]) * cell), Image.BICUBIC))[:h, :w]

def ink(path, prop):
    im = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32); seed = sum(map(ord, os.path.basename(path)))
    if prop:
        ys, xs = np.nonzero(im[..., 3] > 20); m = 26; y0, y1, x0, x1 = max(0, ys.min() - m), min(im.shape[0], ys.max() + m), max(0, xs.min() - m), min(im.shape[1], xs.max() + m); im = im[y0:y1, x0:x1]
    H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # A hand is never quite steady.
    k = 5 if prop else 7; sx = np.clip(xx + (noise(H, W, 34, seed) - .5) * k + (noise(H, W, 9, seed + 1) - .5) * 2.6, 0, W - 1).astype(int); sy = np.clip(yy + (noise(H, W, 30, seed + 2) - .5) * k + (noise(H, W, 9, seed + 3) - .5) * 2.6, 0, H - 1).astype(int); im = im[sy, sx]
    rgb, al = im[..., :3], im[..., 3] > 110; line = al & (rgb.max(-1) < 34)
    key = (rgb[..., 0] // 6 * 1849 + rgb[..., 1] // 6 * 43 + rgb[..., 2] // 6).astype(int); key[~al] = -1; key[line] = -2
    # Puff every flat shape up a little, as if it were carved, to find out where the light falls.
    names, count = np.unique(key, return_counts=True); height = np.zeros((H, W), np.float32); wash = np.zeros((H, W), np.float32)
    for n, c in zip(names, count):
        if n < 0 or c < 500: continue
        mask = (key == n).astype(np.float32); on = mask > 0; a, b, d = blur(blur(mask, 4), 4), blur(blur(mask, 13), 13), blur(blur(mask, 38), 38)
        height[on] = (a * 9 + b * 26 + d * 52)[on]
    soft = blur(height, 2); gx = np.gradient(soft, axis=1); gy = np.gradient(soft, axis=0); s = 1.5 if prop else 1.0; nz = 1 / np.sqrt(1 + (gx * s) ** 2 + (gy * s) ** 2); L = (gx * s * .62 + gy * s * .66) * nz * .95 + nz * .5
    if not prop: L = L + .16 - .34 * np.clip(yy / H - .62, 0, 1) - .16 * np.abs(xx / W - .5) + (noise(H, W, 120, seed + 5) - .5) * .3
    else: L = L + .06
    ang = .62; u = xx * np.cos(ang) + yy * np.sin(ang); v = -xx * np.sin(ang) + yy * np.cos(ang); wob = noise(H, W, 22, seed + 6) * 6
    tri = 1 - np.abs(((v + wob) / 9.5) % 1 * 2 - 1); cut = (-.02 if prop else -.12) + tri ** 1.7 * .3
    P = 7.; du, dv = (xx * .866 + yy * .5) / P % 1 - .5, (-xx * .5 + yy * .866) / P % 1 - .5; dot = np.hypot(du, dv)
    shade = rgb * np.array([.54, .46, .6]) * .84 + np.array([58, 26, 92]) * .16; light = rgb * .64 + np.array([255, 246, 214]) * .36; out = rgb.copy()
    glow = (rgb.min(-1) > 236); out = np.where(((L < .3) | ((L < .52) & (dot < .62 * (1 - (L - .3) / .22))))[..., None] & ~glow[..., None], shade, out); out = np.where(((L > .74) & (dot < .66 * np.clip((L - .72) / .2, 0, 1)))[..., None], light, out)
    # Dry-brush streaks in the big flat areas.
    st = noise(H, W, 5, seed + 8) * .4 + np.asarray(Image.fromarray(np.random.default_rng(seed + 9).random((H // 4 + 2, W // 60 + 2), dtype=np.float32)).resize((W, H), Image.BICUBIC)) * .6; out = np.where(((st > .74) & (L < .6))[..., None] & ~glow[..., None], out * .84, out)
    black = (L < cut) & ~glow
    fat = blur(line.astype(np.float32), 2) > (.30 + noise(H, W, 26, seed + 7) * .34)
    out[black | fat | line] = INK; alpha = al | (fat if prop else al)
    if prop: ring = blur(blur(al.astype(np.float32), 2), 1) > .2; out[ring & ~al] = INK; alpha = ring | al
    out *= 1 + (np.random.default_rng(seed).random((H, W, 1), dtype=np.float32) - .5) * .06
    res = Image.fromarray(np.dstack([np.clip(out, 0, 255), alpha * 255.]).astype(np.uint8), "RGBA"); f = .8 if prop else .875; res = res.resize((round(W * f), round(H * f)), Image.LANCZOS)
    return res, ([x0 * f, y0 * f] if prop else [0, 0]), f

if sys.argv[1] == "logos":
    # python press.py logos PNG_DIR PUBLIC_DIR : square emblems, small enough to use as icons
    for f in sorted(glob.glob(sys.argv[2] + "/*.png")):
        m = ink(f, True)[0]; n = max(m.size) + 8; c = Image.new("RGBA", (n, n)); c.alpha_composite(m, ((n - m.width) // 2, (n - m.height) // 2)); c.resize((288, 288), Image.LANCZOS).save(f"{sys.argv[3]}/logo-{os.path.basename(f)[:-4]}.webp", quality=86, method=5)
elif sys.argv[1] == "flat":
    src, dst, want = sys.argv[2], sys.argv[3], sys.argv[4:]; os.makedirs(dst, exist_ok=True)
    for f in sorted(glob.glob(src + "/*.png")):
        k = os.path.basename(f)[:-4]
        if want and not any(w in k for w in want): continue
        r, (a, b), z = ink(f, k.startswith("prop-")); s = 2.5 * z
        r.save(f"{dst}/{k}.webp", quality=84, method=4); json.dump([r.width, r.height, round(260 * s - a, 1), round(260 * s - b, 1), round(s, 3)] if k.startswith("prop-") else [r.width, r.height, 0, 0, 1], open(f"{dst}/{k}.json", "w"))
else:
    art, flat, pub, sizes = sys.argv[2:6]; os.makedirs(pub, exist_ok=True); all = {}
    for f in sorted(glob.glob(art + "/*.json")):
        k = os.path.basename(f)[:-5]; m = json.load(open(f)); raw = art + "/" + k + ".rgba"; to = f"{pub}/{k}.webp"
        if not os.path.exists(to) or os.path.getmtime(to) < os.path.getmtime(raw): Image.frombytes("RGBA", (m[0], m[1]), open(raw, "rb").read()).save(to, quality=82, method=4)
        all[k] = m
    for f in glob.glob(flat + "/../sets/*.set"):
        to = f"{pub}/{os.path.basename(f)[:-4]}.webp"
        if not os.path.exists(to) or os.path.getmtime(to) < os.path.getmtime(f):
            tall = f.endswith("-c.set")
            if f.endswith("-d.set"): Image.frombytes("RGBA", (2400, 1260), open(f, "rb").read()).convert("RGB").resize((1920, 1008), Image.LANCZOS).save(to, quality=78, method=4); continue
            Image.frombytes("RGBA", (1680, 1260) if tall else (2100, 788), open(f, "rb").read()).convert("RGB").resize((1260, 945) if tall else (1500, 563), Image.LANCZOS).save(to, quality=80, method=4)
    for f in sorted(glob.glob(flat + "/prop-*.json")):
        k = os.path.basename(f)[:-5]; m = json.load(open(f)); all[k] = m; open(f"{pub}/{k}.webp", "wb").write(open(f"{flat}/{k}.webp", "rb").read())
    # Sculpted objects replace their flat versions, and six people make a crowd.
    things = flat + "/../things"
    for f in glob.glob(things + "/*.size"):
        k = "prop-" + os.path.basename(f)[:-5]; w, h, x, y = json.load(open(f)); im = Image.frombytes("RGBA", (w, h), open(f[:-5] + ".obj", "rb").read()); l, u, r, d = im.getbbox(); r += (r - l) % 2; d += (d - u) % 2
        im = im.crop((l, u, r, d)); im.resize((round(im.width * .7), round(im.height * .7)), Image.LANCZOS).save(f"{pub}/{k}.webp", quality=84, method=4); all[k] = [round(im.width * .7), round(im.height * .7), round((x - l) * .7, 1), round((y - u) * .7, 1), 2.1]
    if os.path.exists(things + "/folk5.folk"):
        S, W, H = .92, 620, 460; c = Image.new("RGBA", (W, H))
        for i, (x, dy) in {1: (120, 0), 4: (490, 0), 0: (210, 10), 3: (400, 10), 2: (62, 26), 5: (306, 26)}.items():
            w, h, ox, oy = json.load(open(f"{things}/folk{i}.folk")); im = Image.frombytes("RGBA", (w, h), open(f"{things}/folk{i}.rgba", "rb").read()).resize((round(w * S), round(h * S)), Image.LANCZOS); c.alpha_composite(im, (max(0, round(x - ox * S)), max(0, round(H - 34 + dy - oy * S))))
        c.save(f"{pub}/prop-crowd.webp", quality=84, method=4); all["prop-crowd"] = [W, H, W / 2, H - 14, 2.9]
    open(sizes, "w", newline="\n").write("{\n" + ",\n".join(f'"{k}":{json.dumps(v, separators=(",", ":"))}' for k, v in all.items()) + "\n}\n"); print(len(all), "drawings,", round(sum(os.path.getsize(x) for x in glob.glob(pub + "/*.webp")) / 1e6, 1), "MB")
