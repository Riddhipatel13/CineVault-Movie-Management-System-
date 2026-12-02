
const db = require("../config/db");

// Get all producers
const getAllProducers = async (req, res) => {
    try {
        const [producers] = await db.query(
            "SELECT * FROM producers ORDER BY producer_id DESC"
        );

        res.status(200).json({
            success: true,
            count: producers.length,
            data: producers
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch producers"
        });
    }
};

// Add a new producer
const addProducer = async (req, res) => {
    try {
        const { name, sex, dob, bio } = req.body;

        if (!name || !sex || !dob) {
            return res.status(400).json({
                success: false,
                message: "Name, sex and date of birth are required"
            });
        }

        const [result] = await db.query(
            "INSERT INTO producers (name, sex, dob, bio) VALUES (?, ?, ?, ?)",
            [name, sex, dob, bio || null]
        );

        res.status(201).json({
            success: true,
            message: "Producer added successfully!",
            producerId: result.insertId
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Failed to add producer"
        });
    }
};

// Update an existing producer
const updateProducer = async (req, res) => {
    try {
        const producerId = Number(req.params.id);
        const { name, sex, dob, bio } = req.body;

        if (!Number.isInteger(producerId) || producerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid producer ID"
            });
        }

        if (!name || !sex || !dob) {
            return res.status(400).json({
                success: false,
                message: "Name, sex and date of birth are required"
            });
        }

        const [result] = await db.query(
            `UPDATE producers
             SET name = ?, sex = ?, dob = ?, bio = ?
             WHERE producer_id = ?`,
            [name, sex, dob, bio || null, producerId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Producer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Producer updated successfully!"
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Failed to update producer"
        });
    }
};


 // Delete a producer
const deleteProducer = async (req, res) => {
    try {
        const producerId = Number(req.params.id);

        if (!Number.isInteger(producerId) || producerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid producer ID"
            });
        }

        const [result] = await db.query(
            "DELETE FROM producers WHERE producer_id = ?",
            [producerId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Producer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Producer deleted successfully!"
        });

    } catch (error) {
        console.error(error.message);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                success: false,
                message: "Cannot delete producer because movies are linked to this producer."
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete producer"
        });
    }
};

// Export functions
module.exports = {
    getAllProducers,
    addProducer,
    updateProducer,
    deleteProducer
};
