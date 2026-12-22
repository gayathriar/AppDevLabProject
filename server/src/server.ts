import "reflect-metadata";


import { env } from "./config/env";

import app from "./app";
import { DatabaseConnection } from "./config/DatabaseConnection"

const startServer = async (): Promise<void> => {
    try {
        // Initialize database before accepting incoming HTTP requests
        await DatabaseConnection.getInstance().init();

        app.listen(env.port, () => {
            console.log(`Server is running on port ${env.port}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();