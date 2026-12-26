import localFont from "next/font/local";

/** Heading typeface. Loaded this way so it is preloaded and its fallback has the same width: headings do not re-wrap. */
export const marcellus = localFont({
  src: "../../node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-marcellus",
  adjustFontFallback: "Times New Roman",
});
