import type { NextConfig } from "next";

// Puppeteer bundles a native Chromium binary; it must not be bundled by
// webpack/turbopack for server code, just required at runtime like a normal
// Node dependency.
const nextConfig: NextConfig = {
  serverExternalPackages: ["puppeteer"],
  // Next's floating dev badge. Development only, so it was never going to
  // ship, but it sits over the bottom-left corner of every screenshot.
  devIndicators: false,
};

export default nextConfig;
