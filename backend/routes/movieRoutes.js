
const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");

const {
    getAllMovies,
    getMovieById,
    addMovie,
    updateMovie,
    deleteMovie
} = require("../controllers/movieController");

// Get all movies
router.get("/", getAllMovies);

// Get a single movie by ID
router.get("/:id", getMovieById);

// Add a movie with poster upload
router.post("/", upload.single("poster"), addMovie);

// Update a movie with optional poster upload
router.put("/:id", upload.single("poster"), updateMovie);

// Delete a movie
router.delete("/:id", deleteMovie);

module.exports = router;
