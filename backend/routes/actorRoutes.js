
const express = require("express");
const router = express.Router();

const {
    getAllActors,
    addActor,
    updateActor,
    deleteActor
} = require("../controllers/actorController");

// Get all actors
router.get("/", getAllActors);

// Add a new actor
router.post("/", addActor);

// Update an actor
router.put("/:id", updateActor);

// Delete an actor
router.delete("/:id", deleteActor);

module.exports = router;
