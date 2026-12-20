import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
const config = { migrationsFolder: "db/migrations" };
const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");
const pool = new Pool({ connectionString });
try {
  const client = await pool.connect();
  try {
    // Serialize concurrent production builds before applying schema migrations.
    await client.query(
      "SELECT pg_advisory_lock(hashtext('buyer-cabinet-migrations'))",
    );
    try {
      await migrate(drizzle(client), config);
      console.log("Database migrations applied.");
    } finally {
      await client.query(
        "SELECT pg_advisory_unlock(hashtext('buyer-cabinet-migrations'))",
      );
    }
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
