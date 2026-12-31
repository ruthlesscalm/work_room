import { closeSync, mkdirSync, openSync } from "node:fs";
import path from "node:path";
import { argv } from "node:process";

const migrationsDir = path.join(import.meta.dirname, "..", "src", "migrations");

const d = new Date();
const pad = (n) => String(n).padStart(2, "0");
const timestamp = [
  d.getFullYear(),
  pad(d.getMonth() + 1),
  pad(d.getDate()),
  pad(d.getHours()),
  pad(d.getMinutes()),
  pad(d.getSeconds()),
].join("");

const fileName = argv[2];

if (!fileName) {
  throw new Error("Give file name as the first argument along with .sql extension");
}

if (!fileName.endsWith(".sql")) {
  throw new Error("Only sql files are allowed, use .sql extension");
}

mkdirSync(migrationsDir, { recursive: true });

const filePath = path.join(migrationsDir, `${timestamp}_${fileName}`);

closeSync(openSync(filePath, "a"));

console.log(`Migration file created: ${filePath}`);
