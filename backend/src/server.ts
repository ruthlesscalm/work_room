import app from "./app.js";
import env from "./config/env.js";
import { connectDB } from "./database/db.js";
import logger from "./lib/logger.js";

await connectDB();

const PORT = env.port;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});
