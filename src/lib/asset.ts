/** The folder the site is served from: empty, except on GitHub Pages. */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** The address of a file in public/. Links and images get theirs from Next.js. */
export const asset = (path: string) => `${base}${path}`;
