import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  output: process.env.PAGES_BUILD === "1" ? "export" : undefined,
  trailingSlash: true,
  basePath: process.env.PAGES_BUILD === "1" ? "/ASCIICREATE" : "",
  outputFileTracingRoot: process.cwd(),
};
export default config;
