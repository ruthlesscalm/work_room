import app from "./app.js";
import cfg from "./config/config.js";
import { connectDB } from "./database/db.js";
import logger from "./lib/logger.js";

await connectDB();

const PORT = cfg.port;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});
