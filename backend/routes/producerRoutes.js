
const express = require("express");
const router = express.Router();

const {
    getAllProducers,
    addProducer,
    updateProducer,
    deleteProducer
} = require("../controllers/producerController");

// Get all producers
router.get("/", getAllProducers);

// Add a new producer
router.post("/", addProducer);

// Update a producer
router.put("/:id", updateProducer);

// Delete a producer
router.delete("/:id", deleteProducer);

module.exports = router;
