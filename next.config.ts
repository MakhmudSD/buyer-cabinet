import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  serverExternalPackages: ["@neondatabase/serverless", "drizzle-orm"],
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default nextConfig;
