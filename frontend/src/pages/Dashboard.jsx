
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

function Dashboard() {
    const { theme, toggleTheme } = useTheme();

    const [stats, setStats] = useState({
        movies: 0,
        actors: 0,
        producers: 0
    });

    const [recentMovies, setRecentMovies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [moviesRes, actorsRes, producersRes] =
                await Promise.all([
                    API.get("/movies"),
                    API.get("/actors"),
                    API.get("/producers")
                ]);

            const movies = moviesRes.data.data || [];
            const actors = actorsRes.data.data || [];
            const producers = producersRes.data.data || [];

            setStats({
                movies: movies.length,
                actors: actors.length,
                producers: producers.length
            });

            setRecentMovies(movies.slice(-5).reverse());

        } catch (error) {
            console.error("Dashboard loading failed:", error);
        } finally {
            setLoading(false);
        }
    };

    const maximum = Math.max(
        stats.movies,
        stats.actors,
        stats.producers,
        1
    );

    const collectionItems = [
        { label: "Movies", value: stats.movies, icon: "🎬" },
        { label: "Actors", value: stats.actors, icon: "🎭" },
        { label: "Producers", value: stats.producers, icon: "🎥" }
    ];

    return (
        <div className="dashboard-page">

            <nav className="navbar">
                <h2 className="logo">CINEVAULT</h2>

                <div className="nav-links">
                    <a href="/">Home</a>
                    <a href="/movies">Movies</a>
                    <a href="/actors">Actors</a>
                    <a href="/producers">Producers</a>
                </div>

                <button className="nav-button" onClick={toggleTheme}>
                    {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
                </button>
            </nav>

            <main className="dashboard-content">

                <section className="dashboard-hero">
                    <div className="dashboard-hero-content">
                        <p>THE WORLD OF CINEMA, IN ONE PLACE</p>

                        <h1>
                            Welcome to <span>CineVault.</span>
                        </h1>

                        <p>
                            Your personal archive of unforgettable films,
                            legendary actors, and visionary producers.
                        </p>

                        <a href="/add-movie">
                            + Add New Movie
                        </a>
                    </div>

                    <div className="dashboard-hero-decoration">
                        <span>✦</span>
                        <h2>THE ART<br />OF CINEMA</h2>
                        <p>EST. 2026</p>
                    </div>
                </section>

                <div className="dashboard-heading">
                    <p className="dashboard-label">CINEMA COLLECTION</p>
                    <h1>Dashboard</h1>
                    <p>Welcome to your CineVault collection overview.</p>
                </div>

                <div className="dashboard-stats">
                    <div className="stat-card">
                        <h3>Total Movies</h3>
                        <p>{loading ? "..." : stats.movies}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Total Actors</h3>
                        <p>{loading ? "..." : stats.actors}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Total Producers</h3>
                        <p>{loading ? "..." : stats.producers}</p>
                    </div>
                </div>

                <section className="collection-overview">
                    <p className="dashboard-label">COLLECTION INSIGHTS</p>
                    <h2>Your Cinema Archive</h2>

                    {collectionItems.map((item) => (
                        <div className="overview-item" key={item.label}>
                            <div className="overview-info">
                                <span>{item.icon} {item.label}</span>
                                <strong>
                                    {loading ? "..." : item.value}
                                </strong>
                            </div>

                            <div className="overview-track">
                                <div
                                    className="overview-fill"
                                    style={{
                                        width: loading
                                            ? "0%"
                                            : `${(item.value / maximum) * 100}%`
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </section>

                <section className="quick-actions-section">
                    <p className="dashboard-label">MANAGE YOUR COLLECTION</p>
                    <h2>Quick Actions</h2>

                    <div className="quick-actions-grid">
                        <a href="/movies" className="quick-action-card">
                            <span>🎬</span>
                            <h3>Manage Movies</h3>
                            <p>Explore and manage your movie collection.</p>
                            <strong>Explore Movies →</strong>
                        </a>

                        <a href="/actors" className="quick-action-card">
                            <span>🎭</span>
                            <h3>Manage Actors</h3>
                            <p>View and manage cinema personalities.</p>
                            <strong>Explore Actors →</strong>
                        </a>

                        <a href="/producers" className="quick-action-card">
                            <span>🎥</span>
                            <h3>Manage Producers</h3>
                            <p>Manage the creators behind every film.</p>
                            <strong>Explore Producers →</strong>
                        </a>
                    </div>
                </section>

                <section className="recent-section">
                    <div className="recent-heading">
                        <div>
                            <p className="dashboard-label">YOUR COLLECTION</p>
                            <h2>Recently Added Movies</h2>
                        </div>

                        <a href="/movies" className="nav-button">
                            View All Movies →
                        </a>
                    </div>

                    {loading ? (
                        <p className="empty-message">Loading movies...</p>
                    ) : recentMovies.length === 0 ? (
                        <p className="empty-message">
                            No movies added yet. Start building your collection!
                        </p>
                    ) : (
                        <div className="recent-movies">
                            {recentMovies.map((movie) => (
                                <Link
                                    to={`/movies/${movie.movie_id}`}
                                    className="recent-movie-card"
                                    key={movie.movie_id}
                                >
                                    <div className="recent-poster">
                                        {movie.poster_path ? (
                                            <img
                                                src={movie.poster_path}
                                                alt={movie.name}
                                            />
                                        ) : (
                                            <span>🎬</span>
                                        )}
                                    </div>

                                    <div>
                                        <h3>{movie.name}</h3>
                                        <p>{movie.year_of_release}</p>
                                        <p>
                                            {movie.producer_name ||
                                                "Unknown Producer"}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
}

export default Dashboard;
