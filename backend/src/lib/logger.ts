import pino from "pino";
import cfg from "../config/config.js";

const logger = pino({
  level: cfg.logLevel,
  ...(!cfg.isProduction && {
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
