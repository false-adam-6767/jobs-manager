const config = require("./config/env");
const connectDB = require("./db/connect");
const app = require("./app");

const start = async () => {
  try {
    await connectDB(config.mongoUri);
    console.log("Connected to MongoDB");

    const server = app.listen(config.port, () => {
      console.log(`Server is listening on port ${config.port}...`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`Port ${config.port} is already in use.`);
      } else {
        console.error("Server startup error:", err);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

start();
