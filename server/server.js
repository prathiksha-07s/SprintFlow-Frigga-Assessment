
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);




const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

const taskRoutes = require("./routes/taskRoutes");

dotenv.config();

const app = express();

mongoose.connection.on("connected", () => {
    console.log("MongoDB connected.");
});

mongoose.connection.on("disconnected", () => {
    console.error("MongoDB connection lost.");
});

mongoose.connection.on("reconnected", () => {
    console.log("MongoDB connection restored.");
});

mongoose.connection.on("error", error => {
    console.error("MongoDB connection error:", error.name);
});

app.use(cors());
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req, res) => {
    const databaseReady = mongoose.connection.readyState === 1;

    res.status(databaseReady ? 200 : 503).json({
        status: databaseReady ? "ok" : "unavailable"
    });
});

app.get("/", (req, res) => {
    res.send("SprintFlow Backend is Running!");
});

app.use("/api/tasks", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            message: "The database is temporarily unavailable. Please try again."
        });
    }

    next();
}, taskRoutes);

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Request body contains invalid JSON." });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({ message: "Request body is too large." });
    }

    console.error("Unhandled request error:", error.name || "Error");
    return res.status(500).json({ message: "An unexpected server error occurred." });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
    if (!process.env.MONGO_URI) {
        console.error("MONGO_URI is not configured; server was not started.");
        process.exitCode = 1;
        return;
    }

    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000
        });

        app.listen(PORT, () => {
            console.log(`SprintFlow server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB startup connection failed:", error.name || "Error");
        process.exitCode = 1;
    }
}

startServer();
