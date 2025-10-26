// Load environment variables early
const dotenv = require("dotenv");
console.log("Loading environment variables...");
dotenv.config({ path: "config/config.env" }); // Ensure the path is correct

// Check if PORT is loaded
console.log("PORT from .env:", process.env.PORT);

// Import dependencies
const express = require("express"); // Just in case not in app.js
const app = require("./app"); // Must export a valid Express app
const cors = require("cors");
const connectDatabase = require("./config/database");

// Enable CORS
app.use(cors());

// Handle uncaught exceptions (should be on top ideally)
process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err.message);
    process.exit(1);
});

// Connect to the database
try {
    console.log("Connecting to the database...");
    connectDatabase();
    console.log("Database connected successfully.");
} catch (error) {
    console.error("Database connection error:", error.message);
}

// Start the server
const PORT = process.env.PORT || 7000;
const server = app.listen(PORT, () => {
    console.log(`✅ Server is running on http://localhost:${PORT}`);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
    console.error("Unhandled Rejection:", err.message);
    server.close(() => {
        process.exit(1);
    });
});
