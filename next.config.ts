import type { NextConfig } from "next";

// DEMO=1 builds plain files for GitHub Pages. There is no server there, so the store runs inside the visitor's browser.
const demo = process.env.DEMO === "1";
const base = process.env.BASE_PATH ?? "";

const config: NextConfig = {
  basePath: base,
  env: { NEXT_PUBLIC_DEMO: demo ? "1" : "", NEXT_PUBLIC_BASE: base },
  images: { unoptimized: true },
  // The API routes are .ts files and the pages are .tsx, so the demo leaves the API out by not looking for .ts.
  ...(demo ? { output: "export" as const, trailingSlash: true, pageExtensions: ["tsx"] } : { pageExtensions: ["tsx", "ts"] }),
};

export default config;
