
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

function Movies() {
    const [movies, setMovies] = useState([]);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const { theme, toggleTheme } = useTheme();

    const fetchMovies = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/movies");
            setMovies(response.data.data || []);
        } catch (err) {
            setError("Failed to load movies. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies();
    }, []);

    const filteredMovies = movies.filter((movie) => {
        const searchText = search.toLowerCase();

        return (
            String(movie.name || "").toLowerCase().includes(searchText) ||
            String(movie.producer_name || "").toLowerCase().includes(searchText) ||
            String(movie.actors || "").toLowerCase().includes(searchText) ||
            String(movie.year_of_release || "").includes(searchText)
        );
    });

    const sortedMovies = [...filteredMovies].sort((a, b) => {
        if (sortBy === "newest") {
            return Number(b.year_of_release) - Number(a.year_of_release);
        }

        if (sortBy === "oldest") {
            return Number(a.year_of_release) - Number(b.year_of_release);
        }

        if (sortBy === "name") {
            return a.name.localeCompare(b.name);
        }

        return 0;
    });

    return (
        <div className="home movie-page">

            <nav className="navbar">
                <div className="logo">
                    CINE<span>VAULT</span>
                </div>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/movies">Movies</Link>
                    <Link to="/actors">Actors</Link>
                    <Link to="/producers">Producers</Link>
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

                <div className="section-heading movie-page-heading">
                    <p>THE CINEMATIC ARCHIVE</p>
                    <h2>Explore the Collection</h2>
                    <span>
                        Discover stories, legendary performances, and
                        unforgettable cinema.
                    </span>
                </div>

                <div className="movie-summary">
                    <div className="movie-summary-card">
                        <span>🎬</span>
                        <div>
                            <h3>{loading ? "..." : movies.length}</h3>
                            <p>Total Movies</p>
                        </div>
                    </div>

                    <div className="movie-summary-card">
                        <span>🔎</span>
                        <div>
                            <h3>{loading ? "..." : filteredMovies.length}</h3>
                            <p>Search Results</p>
                        </div>
                    </div>
                </div>

                <div className="movie-toolbar movie-toolbar-enhanced">

                    <input
                        type="text"
                        placeholder="Search by movie, actor, producer or year..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    {search && (
                        <button
                            className="clear-search-button"
                            onClick={() => setSearch("")}
                            type="button"
                        >
                            Clear Search
                        </button>
                    )}

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="name">Movie Name (A-Z)</option>
                    </select>

                    <Link
                        to="/add-movie"
                        className="nav-button"
                    >
                        + Add New Movie
                    </Link>

                </div>

                {loading && (
                    <p className="empty-message">
                        Loading your cinematic collection...
                    </p>
                )}

                {error && (
                    <div className="movie-error">
                        <p>{error}</p>
                        <button onClick={fetchMovies} type="button">
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <p className="movie-count">
                        Showing {sortedMovies.length} of {movies.length} movies
                    </p>
                )}

                {!loading && !error && (
                    <div className="movie-grid">

                        {sortedMovies.map((movie) => (
                            <Link
                                to={`/movies/${movie.movie_id}`}
                                className="movie-card clickable-movie-card"
                                key={movie.movie_id}
                            >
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

                                    <div className="movie-information">
                                        <p className="movie-detail">
                                            <strong>Producer:</strong>{" "}
                                            {movie.producer_name || "Not specified"}
                                        </p>

                                        <p className="movie-detail">
                                            <strong>Actors:</strong>{" "}
                                            {movie.actors || "Not specified"}
                                        </p>
                                    </div>

                                    <p className="movie-view-details">
                                        VIEW MOVIE DETAILS →
                                    </p>
                                </div>
                            </Link>
                        ))}

                    </div>
                )}

                {!loading && !error && sortedMovies.length === 0 && (
                    <div className="empty-message movie-empty-state">
                        <span>🎞️</span>
                        <h3>No Movies Found</h3>

                        <p>
                            Try another search or add a new movie to your collection.
                        </p>

                        {search && (
                            <button
                                className="nav-button"
                                onClick={() => setSearch("")}
                                type="button"
                            >
                                Clear Search
                            </button>
                        )}
                    </div>
                )}

            </section>
        </div>
    );
}

export default Movies;
