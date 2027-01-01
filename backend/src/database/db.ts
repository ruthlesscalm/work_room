import { Pool } from "pg";
import cfg from "../config/config.js";
import logger from "../lib/logger.js";

const pool = new Pool({
  connectionString: cfg.dataBaseUrl,
});

pool.on("error", (err) => {
  logger.error({ err }, "Unexpected error on idle client");
  process.exit(-1);
});

export const connectDB = async () => {
  try {
    await pool.query("SELECT 1");
    logger.info("Database connected successfully");
  } catch (error) {
    logger.error({ error }, `DB Error`);
    process.exit(1);
  }
};

export default pool;
