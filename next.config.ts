import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emit a self-contained server in .next/standalone for the runtime image.
  output: "standalone",
  agentRules: false,
};

export default nextConfig;
