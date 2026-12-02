
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

function MovieDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const fetchMovieDetails = async () => {
            try {
                const response = await API.get(`/movies/${id}`);
                console.log("MOVIE DATA:", response.data.data);
                setMovie(response.data.data);
            } catch (err) {
                console.error(err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load movie details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMovieDetails();
    }, [id]);

    const handleDeleteMovie = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${movie.name}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeleting(true);

            await API.delete(`/movies/${id}`);

            alert("Movie deleted successfully!");
            navigate("/movies");
        } catch (err) {
            console.error("Delete Movie Error:", err);
            alert(
                err.response?.data?.message ||
                "Failed to delete movie."
            );
            setDeleting(false);
        }
    };

    return (
        <div className="home movie-details-page">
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

            <main className="movie-details-content">
                <button
                    className="back-to-movies"
                    onClick={() => navigate("/movies")}
                >
                    ← Back to Movies
                </button>

                {loading && (
                    <p className="empty-message">
                        Loading movie details...
                    </p>
                )}

                {error && !loading && (
                    <div className="movie-error">
                        <h2>Movie Not Found</h2>
                        <p>{error}</p>
                        <button onClick={() => navigate("/movies")}>
                            Return to Collection
                        </button>
                    </div>
                )}

                {!loading && !error && movie && (
                    <div className="movie-details-layout">
                        <div className="movie-details-poster">
                            {movie.poster_path ? (
                                <img
                                    src={movie.poster_path}
                                    alt={movie.name}
                                />
                            ) : (
                                <div className="poster-placeholder">
                                    <span>CINEVAULT</span>
                                    <h3>{movie.name}</h3>
                                    <p>NO POSTER AVAILABLE</p>
                                </div>
                            )}
                        </div>

                        <div className="movie-details-information">
                            <p className="dashboard-label">
                                THE CINEMATIC ARCHIVE
                            </p>

                            <h1>{movie.name}</h1>

                            <p className="details-release-year">
                                {movie.year_of_release}
                            </p>

                            <div className="details-divider" />

                            <h2>About the Movie</h2>

                            <p className="details-plot">
                                {movie.plot}
                            </p>

                            <div className="details-meta">
                                <div>
                                    <span>PRODUCER</span>
                                    <h3>{movie.producer_name}</h3>
                                </div>

                                <div>
                                    <span>CAST</span>
                                    <h3>{movie.actors || "Not specified"}</h3>
                                </div>

                                <div>
                                    <span>MOVIE ID</span>
                                    <h3>#{movie.movie_id}</h3>
                                </div>
                            </div>

                            <div style={{
                                display: "flex",
                                gap: "15px",
                                flexWrap: "wrap",
                                marginTop: "30px"
                            }}>
                                <button
                                    className="nav-button"
                                    onClick={() =>
                                        navigate(`/edit-movie/${movie.movie_id}`)
                                    }
                                >
                                    ✏️ Edit Movie
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDeleteMovie}
                                    disabled={deleting}
                                    style={{
                                        background: "#a83232",
                                        color: "#ffffff",
                                        border: "1px solid #a83232",
                                        padding: "12px 22px",
                                        borderRadius: "4px",
                                        cursor: deleting ? "not-allowed" : "pointer",
                                        opacity: deleting ? 0.6 : 1
                                    }}
                                >
                                    {deleting ? "Deleting..." : "🗑️ Delete Movie"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default MovieDetails;
