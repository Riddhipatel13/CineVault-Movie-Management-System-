
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

function AddMovie() {
    const [producers, setProducers] = useState([]);
    const [actors, setActors] = useState([]);
    const [selectedActors, setSelectedActors] = useState([]);

    const [name, setName] = useState("");
    const [year, setYear] = useState("");
    const [plot, setPlot] = useState("");
    const [producerId, setProducerId] = useState("");
    const [poster, setPoster] = useState(null);
    const [preview, setPreview] = useState("");
    const [saving, setSaving] = useState(false);

    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const producerResponse = await API.get("/producers");
                const actorResponse = await API.get("/actors");

                setProducers(producerResponse.data.data);
                setActors(actorResponse.data.data);
            } catch (error) {
                console.error("Failed to load actors or producers:", error);
                alert("Failed to load actors or producers.");
            }
        };

        fetchData();
    }, []);

    const handleActorChange = (actorId) => {
        setSelectedActors((currentActors) => {
            if (currentActors.includes(actorId)) {
                return currentActors.filter((id) => id !== actorId);
            }

            return [...currentActors, actorId];
        });
    };

    const handlePosterChange = (event) => {
        const file = event.target.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG or WEBP image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Poster size must be less than 5 MB.");
            event.target.value = "";
            return;
        }

        setPoster(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (selectedActors.length === 0) {
            alert("Please select at least one actor.");
            return;
        }

        if (!producerId) {
            alert("Please select a producer.");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("name", name);
            formData.append("year_of_release", year);
            formData.append("plot", plot);
            formData.append("producer_id", producerId);
            formData.append("actor_ids", JSON.stringify(selectedActors));

            if (poster) {
                formData.append("poster", poster);
            }

            const response = await API.post("/movies", formData);

            alert(response.data.message || "Movie added successfully!");

            navigate("/movies");

        } catch (error) {
            console.error("Add Movie Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to add movie. Please try again."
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
                    <a href="/movies">Movies</a>
                    <a href="/actors">Actors</a>
                    <a href="/producers">Producers</a>
                </div>

                <button
                    className="nav-button"
                    onClick={toggleTheme}
                    type="button"
                >
                    {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
                </button>
            </nav>

            <section className="movies-section">
                <div className="section-heading">
                    <p>EXPAND YOUR CINEMATIC ARCHIVE</p>
                    <h2>Add New Movie</h2>
                </div>

                <form className="movie-form" onSubmit={handleSubmit}>
                    <label>Movie Name</label>
                    <input
                        type="text"
                        placeholder="Enter movie name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

                    <label>Year of Release</label>
                    <input
                        type="number"
                        placeholder="Enter release year"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        min="1888"
                        max="2155"
                        required
                    />

                    <label>Plot / Description</label>
                    <textarea
                        placeholder="Write movie story or description..."
                        rows="5"
                        value={plot}
                        onChange={(e) => setPlot(e.target.value)}
                        required
                    />

                    <label>Select Producer</label>
                    <select
                        value={producerId}
                        onChange={(e) => setProducerId(e.target.value)}
                        required
                    >
                        <option value="">Choose a producer</option>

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
                                    checked={selectedActors.includes(actor.actor_id)}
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

                    {/* MOVIE POSTER UPLOAD */}
                    <label style={{
                        marginTop: "20px",
                        display: "block"
                    }}>
                        Upload Movie Poster
                    </label>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePosterChange}
                        style={{
                            display: "block",
                            width: "100%",
                            marginTop: "12px",
                            padding: "12px",
                            color: "white",
                            background: "#252525",
                            border: "1px solid #c5a253",
                            borderRadius: "8px",
                            cursor: "pointer"
                        }}
                    />

                    {preview && (
                        <div style={{ marginTop: "20px" }}>
                            <p>Poster Preview</p>

                            <img
                                src={preview}
                                alt="Movie poster preview"
                                style={{
                                    width: "180px",
                                    height: "250px",
                                    objectFit: "cover",
                                    borderRadius: "10px",
                                    border: "1px solid #c5a253"
                                }}
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        className="nav-button"
                        disabled={saving}
                    >
                        {saving ? "Saving Movie..." : "Save Movie"}
                    </button>
                </form>
            </section>
        </div>
    );
}

export default AddMovie;
