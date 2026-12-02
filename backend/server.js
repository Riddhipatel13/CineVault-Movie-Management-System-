
const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./config/db");
const movieRoutes = require("./routes/movieRoutes");
const actorRoutes = require("./routes/actorRoutes");
const producerRoutes = require("./routes/producerRoutes");

require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded movie posters
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api/actors", actorRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/producers", producerRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("Welcome to CineVault API!");
});

// Database test route
app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS result");

        res.json({
            message: "MySQL connected successfully!",
            data: rows
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`CineVault server is running on port ${PORT}`);
});
