import app from "./app.js";
import env from "./config/env.js";
import connectDB from "./config/db.js";
import logger from "./utils/logger.js";

const startServer = async () => {
    await connectDB();

    app.listen(env.port,"0.0.0.0", () => {
        logger.info(`Taza backend running on port ${env.port}`, {
            env: env.nodeEnv,
        });
    });
};

startServer();