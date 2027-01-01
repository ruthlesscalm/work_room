import path from "node:path"
import pool from "../database/db.js";
import fs from "node:fs/promises"

const migration_dirname = path.join(import.meta.dirname, "../", "migrations");

const CREATE_MIGRATION_TABLE = `
CREATE SCHEMA IF NOT EXISTS app;

CREATE TABLE IF NOT EXISTS app.migrations (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT current_timestamp
);
`

async function migrate(): Promise<void> {
  const files = (await fs.readdir(migration_dirname))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  const client = await pool.connect();
  let inTransaction: boolean = false;
  try {
    await client.query(CREATE_MIGRATION_TABLE);

    for (const file of files) {
      const already = await client.query(
        "SELECT 1 from app.migrations where name = $1",
        [file],
      );
      if (already.rowCount && already.rowCount > 0) {
        continue;
      }

      const sql = await fs.readFile(path.join(migration_dirname, file), "utf8");
      if (!sql.trim()) {
        throw new Error(`Empty migration file: ${file}`);
      }

      await client.query("BEGIN");
      inTransaction = true;
      await client.query(sql);
      await client.query("Insert into app.migrations (name) values ($1)", [
        file,
      ]);
      await client.query("COMMIT");
      inTransaction = false;

      console.log(`Applied ${file}`);
    }
  } catch (err) {
    if (inTransaction) {
      try {
        await client.query("ROLLBACK");
        console.log("Rollback was Successful");
      } catch (rollbackErr) {
        console.error("Rollback failed:", rollbackErr);
      }
    }
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error("Migration failed: ", err);
  process.exit(1);
})
