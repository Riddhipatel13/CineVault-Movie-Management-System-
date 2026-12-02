
const db = require("../config/db");

// Convert actor_ids from FormData into an array
const getActorIds = (actorIds) => {
    if (typeof actorIds === "string") {
        try {
            actorIds = JSON.parse(actorIds);
        } catch {
            return null;
        }
    }

    if (!Array.isArray(actorIds)) {
        return null;
    }

    const ids = actorIds.map(Number);

    if (ids.some(id => !Number.isInteger(id) || id <= 0)) {
        return null;
    }

    return ids;
};

// GET ALL MOVIES
const getAllMovies = async (req, res) => {
    try {
        const [movies] = await db.query(`
            SELECT
                m.movie_id,
                m.name,
                m.year_of_release,
                m.plot,
                m.poster_path,
                p.name AS producer_name,
                GROUP_CONCAT(DISTINCT a.name) AS actors
            FROM movies m
            JOIN producers p ON m.producer_id = p.producer_id
            LEFT JOIN movieactors ma ON m.movie_id = ma.movie_id
            LEFT JOIN actors a ON ma.actor_id = a.actor_id
            GROUP BY m.movie_id
            ORDER BY m.movie_id DESC
        `);

        res.status(200).json({
            success: true,
            count: movies.length,
            data: movies
        });

    } catch (error) {
        console.error("Get Movies Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch movies"
        });
    }
};

// GET MOVIE BY ID
const getMovieById = async (req, res) => {
    try {
        const movieId = Number(req.params.id);

        if (!Number.isInteger(movieId) || movieId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid movie ID"
            });
        }

        const [movies] = await db.query(
            `SELECT
                m.movie_id,
                m.name,
                m.year_of_release,
                m.plot,
                m.poster_path,
                p.producer_id,
                p.name AS producer_name,
                GROUP_CONCAT(
                    DISTINCT a.actor_id
                    ORDER BY a.actor_id
                ) AS actor_ids,
                GROUP_CONCAT(
                    DISTINCT a.name
                    ORDER BY a.actor_id
                    SEPARATOR ', '
                ) AS actors
            FROM movies m
            JOIN producers p ON m.producer_id = p.producer_id
            LEFT JOIN movieactors ma ON m.movie_id = ma.movie_id
            LEFT JOIN actors a ON ma.actor_id = a.actor_id
            WHERE m.movie_id = ?
            GROUP BY m.movie_id`,
            [movieId]
        );

        if (movies.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Movie not found"
            });
        }

        res.status(200).json({
            success: true,
            data: movies[0]
        });

    } catch (error) {
        console.error("Get Movie By ID Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch movie details"
        });
    }
};

// ADD MOVIE
const addMovie = async (req, res) => {
    let connection;

    try {
        const {
            name,
            year_of_release,
            plot,
            producer_id
        } = req.body;

        const actorIds = getActorIds(req.body.actor_ids);

        if (
            !name?.trim() ||
            !year_of_release ||
            !plot?.trim() ||
            !producer_id ||
            !actorIds ||
            actorIds.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all valid movie details"
            });
        }

        const posterPath = req.file
            ? `http://localhost:5000/uploads/${req.file.filename}`
            : null;

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [result] = await connection.query(
            `INSERT INTO movies
            (name, year_of_release, plot, poster_path, producer_id)
            VALUES (?, ?, ?, ?, ?)`,
            [
                name.trim(),
                year_of_release,
                plot.trim(),
                posterPath,
                producer_id
            ]
        );

        const movieId = result.insertId;

        const actorValues = actorIds.map(
            actorId => [movieId, actorId]
        );

        await connection.query(
            "INSERT INTO movieactors (movie_id, actor_id) VALUES ?",
            [actorValues]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Movie added successfully!",
            movieId
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Add Movie Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to add movie"
        });

    } finally {
        if (connection) connection.release();
    }
};

// UPDATE MOVIE
const updateMovie = async (req, res) => {
    let connection;

    try {
        const movieId = Number(req.params.id);

        const {
            name,
            year_of_release,
            plot,
            producer_id
        } = req.body;

        const actorIds = getActorIds(req.body.actor_ids);

        if (
            !Number.isInteger(movieId) ||
            movieId <= 0 ||
            !name?.trim() ||
            !year_of_release ||
            !plot?.trim() ||
            !producer_id ||
            !actorIds ||
            actorIds.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid movie details"
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [existing] = await connection.query(
            "SELECT movie_id FROM movies WHERE movie_id = ?",
            [movieId]
        );

        if (existing.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Movie not found"
            });
        }

        // Keep the old poster if no new file is uploaded
        const posterPath = req.file
            ? `http://localhost:5000/uploads/${req.file.filename}`
            : null;

        await connection.query(
            `UPDATE movies
             SET name = ?,
                 year_of_release = ?,
                 plot = ?,
                 producer_id = ?,
                 poster_path = COALESCE(?, poster_path)
             WHERE movie_id = ?`,
            [
                name.trim(),
                year_of_release,
                plot.trim(),
                producer_id,
                posterPath,
                movieId
            ]
        );

        await connection.query(
            "DELETE FROM movieactors WHERE movie_id = ?",
            [movieId]
        );

        const actorValues = actorIds.map(
            actorId => [movieId, actorId]
        );

        await connection.query(
            "INSERT INTO movieactors (movie_id, actor_id) VALUES ?",
            [actorValues]
        );

        await connection.commit();

        res.status(200).json({
            success: true,
            message: "Movie updated successfully!"
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Update Movie Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to update movie"
        });

    } finally {
        if (connection) connection.release();
    }
};

// DELETE MOVIE
const deleteMovie = async (req, res) => {
    try {
        const movieId = Number(req.params.id);

        if (!Number.isInteger(movieId) || movieId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid movie ID"
            });
        }

        const [result] = await db.query(
            "DELETE FROM movies WHERE movie_id = ?",
            [movieId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Movie not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Movie deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Movie Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete movie"
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    getAllMovies,
    getMovieById,
    addMovie,
    updateMovie,
    deleteMovie
};
