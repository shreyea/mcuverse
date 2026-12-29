import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old address, from when marathons had their own page.
  redirects: async () => [{ source: "/box-office", destination: "/jarvis", permanent: true }],
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
