
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

const taskRoutes = require("./routes/taskRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// MongoDB connection events
mongoose.connection.on("connected", () => {
    console.log("MongoDB connected successfully.");
});

mongoose.connection.on("disconnected", () => {
    console.error("MongoDB connection lost.");
});

mongoose.connection.on("reconnected", () => {
    console.log("MongoDB connection restored.");
});

mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error);
});

// Middleware
app.use(cors());
app.use(express.json({ limit: "100kb" }));

// Health check
app.get("/health", (req, res) => {
    const databaseReady = mongoose.connection.readyState === 1;

    res.status(databaseReady ? 200 : 503).json({
        status: databaseReady ? "ok" : "unavailable"
    });
});

// Backend home route
app.get("/", (req, res) => {
    res.send("SprintFlow Backend is Running!");
});

// Task API routes
app.use("/api/tasks", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            message: "The database is temporarily unavailable. Please try again."
        });
    }

    next();
}, taskRoutes);

// Error handling middleware
app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Request body contains invalid JSON."
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            message: "Request body is too large."
        });
    }

    console.error("Unhandled request error:", error);

    return res.status(500).json({
        message: "An unexpected server error occurred."
    });
});

// Start server
async function startServer() {
    if (!process.env.MONGO_URI) {
        console.error("MONGO_URI is not configured.");
        process.exit(1);
    }

    try {
        console.log("Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000
        });

        app.listen(PORT, () => {
            console.log(`SprintFlow server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB startup connection failed:");
        console.error(error);
        process.exit(1);
    }
}

startServer();
