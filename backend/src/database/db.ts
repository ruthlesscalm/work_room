import { Pool } from "pg";
import cfg from "../config/config.js";

const pool = new Pool({
  connectionString: cfg.dataBaseUrl,
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
  process.exit(-1);
});

export const connectDB = async () => {
  try {
    await pool.query("SELECT 1");
    console.log("Database connected successfully");
  } catch (error) {
    console.error(`DB Error: ${error}`);
    process.exit(1);
  }
};

export default pool;
