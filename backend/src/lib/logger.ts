import pino from "pino";
import env from "../config/env.js";

const logger = pino({
  level: env.logLevel,
  ...(!env.isProduction && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
      },
    },
  }),
});

export default logger;
