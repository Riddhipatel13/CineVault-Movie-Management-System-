
import { useEffect, useState } from "react";
import API from "../services/api";

function Actors() {
    const [actors, setActors] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingActorId, setEditingActorId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        sex: "",
        dob: "",
        bio: ""
    });

    const [loading, setLoading] = useState(true);

    const fetchActors = async () => {
        try {
            const response = await API.get("/actors");
            setActors(response.data.data);
        } catch (error) {
            console.error("Failed to fetch actors:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActors();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleEdit = (actor) => {
        setEditingActorId(actor.actor_id);

        setFormData({
            name: actor.name,
            sex: actor.sex,
            dob: String(actor.dob).slice(0, 10),
            bio: actor.bio || ""
        });

        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingActorId) {
                await API.put(`/actors/${editingActorId}`, formData);
                alert("Actor updated successfully!");
            } else {
                await API.post("/actors", formData);
                alert("Actor added successfully!");
            }

            setFormData({
                name: "",
                sex: "",
                dob: "",
                bio: ""
            });

            setEditingActorId(null);
            setShowForm(false);
            fetchActors();

        } catch (error) {
            console.error("Failed to save actor:", error);
            alert(error.response?.data?.message || "Failed to save actor.");
        }
    };

    // DELETE ACTOR
    const handleDelete = async (actorId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this actor?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/actors/${actorId}`);

            alert("Actor deleted successfully!");

            fetchActors();

        } catch (error) {
            console.error("Failed to delete actor:", error);

            alert(
                error.response?.data?.message ||
                "Unable to delete actor. This actor may be linked to a movie."
            );
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingActorId(null);

        setFormData({
            name: "",
            sex: "",
            dob: "",
            bio: ""
        });
    };

    return (
        <div className="home">
            <section className="movies-section">

                <div className="section-heading">
                    <p>THE TALENT BEHIND THE CINEMA</p>
                    <h2>Our Actors</h2>
                </div>

                <button
                    className="nav-button"
                    onClick={() => {
                        if (showForm) {
                            handleCancel();
                        } else {
                            setShowForm(true);
                        }
                    }}
                >
                    {showForm ? "Cancel" : "+ Add New Actor"}
                </button>

                {showForm && (
                    <form className="movie-form" onSubmit={handleSubmit}>
                        <h3>
                            {editingActorId ? "Edit Actor" : "Add New Actor"}
                        </h3>

                        <label>Actor Name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Enter actor name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />

                        <label>Gender</label>
                        <select
                            name="sex"
                            value={formData.sex}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>

                        <label>Date of Birth</label>
                        <input
                            type="date"
                            name="dob"
                            value={formData.dob}
                            onChange={handleChange}
                            required
                        />

                        <label>Biography</label>
                        <textarea
                            name="bio"
                            placeholder="Write actor biography..."
                            rows="5"
                            value={formData.bio}
                            onChange={handleChange}
                        />

                        <button type="submit" className="nav-button">
                            {editingActorId ? "Update Actor" : "Save Actor"}
                        </button>
                    </form>
                )}

                <p className="movie-count">
                    Total Actors: {actors.length}
                </p>

                {loading ? (
                    <p>Loading actors...</p>
                ) : (
                    <div className="movie-grid">
                        {actors.map((actor) => (
                            <div className="movie-card" key={actor.actor_id}>
                                <div className="movie-info">
                                    <h3>{actor.name}</h3>

                                    <p className="movie-detail">
                                        Gender: {actor.sex}
                                    </p>

                                    <p className="movie-detail">
                                        DOB: {String(actor.dob).slice(0, 10)}
                                    </p>

                                    <p className="movie-detail">
                                        {actor.bio || "No biography available."}
                                    </p>

                                    <button
                                        className="nav-button"
                                        onClick={() => handleEdit(actor)}
                                    >
                                        Edit Actor
                                    </button>

                                    <button
                                        className="nav-button"
                                        onClick={() => handleDelete(actor.actor_id)}
                                    >
                                        Delete Actor
                                    </button>

                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Actors;
