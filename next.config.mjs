/** @type {import('next').NextConfig} */
const isGhPages = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  output: isGhPages ? "export" : undefined,
  basePath: isGhPages ? "/DiDixCZAR" : "",
  trailingSlash: isGhPages,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
