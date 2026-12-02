
import { useEffect, useState } from "react";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

function Home() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const response = await API.get("/movies");
                setMovies(response.data.data);
            } catch (err) {
                setError("Unable to load movies. Please try again.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchMovies();
    }, []);

    return (
        <div className="home">

            <nav className="navbar">
                <div className="logo">
                    CINE<span>VAULT</span>
                </div>

                <div className="nav-links">
                    <a href="/">Home</a>
                    <a href="#movies">Movies</a>
                    <a href="#about">About</a>
                    <a href="/dashboard">Dashboard</a>
                </div>

                <div className="nav-actions">
                    <button
                        className="nav-button"
                        onClick={toggleTheme}
                    >
                        {theme === "dark"
                            ? "☀️ Light Mode"
                            : "🌙 Dark Mode"}
                    </button>

                    <a href="/movies" className="nav-button">
                        Explore Collection
                    </a>
                </div>
            </nav>

            <section className="hero-section">
                <div className="hero-content">
                    <p className="hero-tag">THE ART OF CINEMA</p>

                    <h1>
                        Every Film Has
                        <br />
                        A <span>Story</span> Worth
                        <br />
                        Remembering.
                    </h1>

                    <p className="hero-description">
                        Discover, manage and preserve your favourite
                        cinematic masterpieces in one place.
                    </p>

                    <a href="#movies" className="explore-button">
                        Explore Movies →
                    </a>
                </div>

                <div className="hero-side">
                    <p>EST. 2026</p>
                    <h2>CINEMA</h2>
                    <p>BEYOND ENTERTAINMENT</p>
                </div>
            </section>

            <section className="movies-section" id="movies">
                <div className="section-heading">
                    <p>YOUR CINEMATIC COLLECTION</p>
                    <h2>Featured Movies</h2>
                </div>

                {loading && <p>Loading movies...</p>}

                {error && <p>{error}</p>}

                {!loading && !error && movies.length === 0 && (
                    <p>No movies available yet.</p>
                )}

                <div className="movie-grid">
                    {movies.map((movie) => (
                        <div className="movie-card" key={movie.movie_id}>

                            <div className="movie-poster">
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

                            <div className="movie-info">
                                <h3>{movie.name}</h3>

                                <p className="movie-year">
                                    {movie.year_of_release}
                                </p>

                                <p className="movie-plot">
                                    {movie.plot}
                                </p>

                                <p className="movie-detail">
                                    <strong>Producer:</strong>{" "}
                                    {movie.producer_name}
                                </p>

                                <p className="movie-detail">
                                    <strong>Actors:</strong>{" "}
                                    {movie.actors || "Not specified"}
                                </p>
                            </div>

                        </div>
                    ))}
                </div>
            </section>

            <section className="about-section" id="about">
                <p>WELCOME TO CINEVAULT</p>
                <h2>A Home for Every Great Story.</h2>
            </section>

        </div>
    );
}

export default Home;
