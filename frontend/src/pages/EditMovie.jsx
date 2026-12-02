
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

function EditMovie() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const [producers, setProducers] = useState([]);
    const [actors, setActors] = useState([]);
    const [selectedActors, setSelectedActors] = useState([]);

    const [formData, setFormData] = useState({
        name: "",
        year_of_release: "",
        plot: "",
        producer_id: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [movieResponse, producerResponse, actorResponse] =
                    await Promise.all([
                        API.get(`/movies/${id}`),
                        API.get("/producers"),
                        API.get("/actors")
                    ]);

                const movie = movieResponse.data.data;

                setFormData({
                    name: movie.name || "",
                    year_of_release: movie.year_of_release || "",
                    plot: movie.plot || "",
                    producer_id: String(movie.producer_id || "")
                });

                const actorIds = movie.actor_ids
                    ? String(movie.actor_ids).split(",").map(Number)
                    : [];

                setSelectedActors(actorIds);
                setProducers(producerResponse.data.data);
                setActors(actorResponse.data.data);

            } catch (err) {
                console.error("Edit Movie Loading Error:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load movie information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleActorChange = (actorId) => {
        setSelectedActors((currentActors) => {
            if (currentActors.includes(actorId)) {
                return currentActors.filter((id) => id !== actorId);
            }

            return [...currentActors, actorId];
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (selectedActors.length === 0) {
            setError("Please select at least one actor.");
            return;
        }

        try {
            setSaving(true);

            await API.put(`/movies/${id}`, {
                ...formData,
                year_of_release: Number(formData.year_of_release),
                producer_id: Number(formData.producer_id),
                actor_ids: selectedActors
            });

            alert("Movie updated successfully!");
            navigate(`/movies/${id}`);

        } catch (err) {
            console.error("Update Movie Error:", err);
            setError(
                err.response?.data?.message ||
                "Failed to update movie."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="home">
            <nav className="navbar">
                <div className="logo">
                    CINE<span>VAULT</span>
                </div>

                <div className="nav-links">
                    <a href="/">Home</a>
                    <a href="/dashboard">Dashboard</a>
                    <a href="/movies">Movies</a>
                    <a href="/actors">Actors</a>
                    <a href="/producers">Producers</a>
                </div>

                <button className="nav-button" onClick={toggleTheme}>
                    {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
                </button>
            </nav>

            <section className="movies-section">
                <div className="section-heading">
                    <p>UPDATE YOUR CINEMATIC ARCHIVE</p>
                    <h2>Edit Movie</h2>
                </div>

                {loading ? (
                    <p className="empty-message">
                        Loading movie information...
                    </p>
                ) : error && !formData.name ? (
                    <div className="movie-error">
                        <p>{error}</p>
                        <button
                            className="nav-button"
                            onClick={() => navigate("/movies")}
                        >
                            Back to Movies
                        </button>
                    </div>
                ) : (
                    <form className="movie-form" onSubmit={handleSubmit}>
                        <label>Movie Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter movie name"
                            required
                        />

                        <label>Year of Release</label>
                        <input
                            type="number"
                            name="year_of_release"
                            value={formData.year_of_release}
                            onChange={handleChange}
                            placeholder="Enter release year"
                            min="1888"
                            required
                        />

                        <label>Plot / Description</label>
                        <textarea
                            name="plot"
                            value={formData.plot}
                            onChange={handleChange}
                            placeholder="Write movie story or description..."
                            rows="5"
                            required
                        />

                        <label>Select Producer</label>
                        <select
                            name="producer_id"
                            value={formData.producer_id}
                            onChange={handleChange}
                            required
                        >
                            <option value="" disabled>
                                Choose a producer
                            </option>

                            {producers.map((producer) => (
                                <option
                                    key={producer.producer_id}
                                    value={producer.producer_id}
                                >
                                    {producer.name}
                                </option>
                            ))}
                        </select>

                        <label>Select Actors</label>

                        <div className="actor-selection">
                            {actors.map((actor) => (
                                <label
                                    className="actor-option"
                                    key={actor.actor_id}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedActors.includes(
                                            actor.actor_id
                                        )}
                                        onChange={() =>
                                            handleActorChange(actor.actor_id)
                                        }
                                    />

                                    <span>{actor.name}</span>
                                </label>
                            ))}
                        </div>

                        <p className="selected-count">
                            Selected Actors: {selectedActors.length}
                        </p>

                        {error && (
                            <p className="movie-error">{error}</p>
                        )}

                        <button
                            type="submit"
                            className="nav-button"
                            disabled={saving}
                        >
                            {saving ? "Updating Movie..." : "Update Movie"}
                        </button>

                        <button
                            type="button"
                            className="back-to-movies"
                            onClick={() => navigate(`/movies/${id}`)}
                        >
                            Cancel
                        </button>
                    </form>
                )}
            </section>
        </div>
    );
}

export default EditMovie;
