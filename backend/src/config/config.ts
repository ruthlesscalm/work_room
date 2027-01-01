import dotenv from "dotenv";
dotenv.config();

const logLevels = ["fatal", "error", "warn", "info", "debug", "trace"] as const;

type LogLevel = (typeof logLevels)[number];

interface Config {
  port: number;
  nodeEnv: "development" | "production";
  isProduction: boolean;
  logLevel: LogLevel;
  dataBaseUrl: string;
  accessTokenSecret: string;
  refreshTokenSecret: string;
}

const port = Number(process.env.PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid Port value, Must be an Integer between 1 and 65535");
}

const nodeEnv = process.env.NODE_ENV;

if (!nodeEnv) {
  throw new Error("NODE_ENV not set");
}

if (nodeEnv !== "development" && nodeEnv !== "production") {
  throw new Error("NODE_ENV should either be development or production");
}

const rawLogLevel = process.env.LOG_LEVEL;
if (!rawLogLevel) {
  throw new Error("LOG_LEVEL not set");
}

function isLogLevel(level: unknown): level is LogLevel {
  return typeof level === "string" && logLevels.includes(level as LogLevel);
}

if (!isLogLevel(rawLogLevel)) {
  throw new Error("Invalid log level");
}

const dataBaseUrl = process.env.DATABASE_URL;

if (!dataBaseUrl) {
  throw new Error("Database URL cannot be empty");
}

const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;

if (!accessTokenSecret) {
  throw new Error("JWT Access Secret cannot be empty");
}

const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;

if (!refreshTokenSecret) {
  throw new Error("JWT Refresh Secret cannot be empty");
}

const cfg = {
  port: port,
  nodeEnv: nodeEnv,
  isProduction: nodeEnv === "production",
  logLevel: rawLogLevel,
  dataBaseUrl: dataBaseUrl,
  accessTokenSecret: accessTokenSecret,
  refreshTokenSecret: refreshTokenSecret,
} as const satisfies Config;

export default cfg;
