import { spawnSync } from "node:child_process";

const scripts =
  process.env.DATABASE_URL && process.env.VERCEL_ENV === "production"
    ? ["db:migrate", "db:seed", "build"]
    : ["build"];
for (const script of scripts) {
  const result = spawnSync("npm", ["run", script], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
