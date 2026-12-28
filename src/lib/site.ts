/** The site's name, in one place. Change it here and it changes everywhere, from the cover to the calendar file. */
export const site = {
  words: ["Marvelous", "Archive"] as const,
  name: "Marvelous Archive",
  about: "An unofficial MCU fan archive",
};
/** Where the site lives, for links that have to be complete, such as the picture shown when someone shares a page. */
export const home = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
