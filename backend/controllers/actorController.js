
const db = require("../config/db");

// Get all actors
const getAllActors = async (req, res) => {
    try {
        const [actors] = await db.query(
            "SELECT * FROM actors ORDER BY actor_id DESC"
        );

        res.status(200).json({
            success: true,
            count: actors.length,
            data: actors
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch actors"
        });
    }
};

// Add a new actor
const addActor = async (req, res) => {
    try {
        const { name, sex, dob, bio } = req.body;

        if (!name || !sex || !dob) {
            return res.status(400).json({
                success: false,
                message: "Name, sex and date of birth are required"
            });
        }

        const [result] = await db.query(
            "INSERT INTO actors (name, sex, dob, bio) VALUES (?, ?, ?, ?)",
            [name, sex, dob, bio || null]
        );

        res.status(201).json({
            success: true,
            message: "Actor added successfully!",
            actorId: result.insertId
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Failed to add actor"
        });
    }
};

// Update an existing actor
const updateActor = async (req, res) => {
    try {
        const actorId = Number(req.params.id);
        const { name, sex, dob, bio } = req.body;

        if (!Number.isInteger(actorId) || actorId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid actor ID"
            });
        }

        if (!name || !sex || !dob) {
            return res.status(400).json({
                success: false,
                message: "Name, sex and date of birth are required"
            });
        }

        const [result] = await db.query(
            `UPDATE actors
             SET name = ?, sex = ?, dob = ?, bio = ?
             WHERE actor_id = ?`,
            [name, sex, dob, bio || null, actorId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Actor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Actor updated successfully!"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Failed to update actor"
        });
    }
};

// Delete an actor
const deleteActor = async (req, res) => {
    try {
        const actorId = Number(req.params.id);

        if (!Number.isInteger(actorId) || actorId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid actor ID"
            });
        }

        const [result] = await db.query(
            "DELETE FROM actors WHERE actor_id = ?",
            [actorId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Actor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Actor deleted successfully!"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Failed to delete actor"
        });
    }
};

// Export functions
module.exports = {
    getAllActors,
    addActor,
    updateActor,
    deleteActor
};
