import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

async function startServer() {
    try {
        const PORT = process.env.PORT || 3000;

        await connectDB();

        app.listen(PORT, (error) => {
            if (error) {
                console.error("HTTP startup failed:", error.message);
                process.exit(1);
            }

            console.log(`Server is running on: http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();