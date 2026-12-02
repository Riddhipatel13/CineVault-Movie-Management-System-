
import { useEffect, useState } from "react";
import API from "../services/api";

function Producers() {
    const [producers, setProducers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingProducerId, setEditingProducerId] = useState(null);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({
        name: "",
        sex: "",
        dob: "",
        bio: ""
    });

    const fetchProducers = async () => {
        try {
            const response = await API.get("/producers");
            setProducers(response.data.data);
        } catch (error) {
            console.error("Failed to fetch producers:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducers();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleEdit = (producer) => {
        setEditingProducerId(producer.producer_id);

        setFormData({
            name: producer.name,
            sex: producer.sex,
            dob: String(producer.dob).slice(0, 10),
            bio: producer.bio || ""
        });

        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingProducerId) {
                await API.put(
                    `/producers/${editingProducerId}`,
                    formData
                );

                alert("Producer updated successfully!");
            } else {
                await API.post("/producers", formData);
                alert("Producer added successfully!");
            }

            setFormData({
                name: "",
                sex: "",
                dob: "",
                bio: ""
            });

            setEditingProducerId(null);
            setShowForm(false);
            fetchProducers();

        } catch (error) {
            console.error("Failed to save producer:", error);

            alert(
                error.response?.data?.message ||
                "Failed to save producer."
            );
        }
    };

    // DELETE PRODUCER
    const handleDelete = async (producerId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this producer?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/producers/${producerId}`);

            alert("Producer deleted successfully!");

            fetchProducers();

        } catch (error) {
            console.error("Failed to delete producer:", error);

            alert(
                error.response?.data?.message ||
                "Unable to delete producer. This producer may be linked to a movie."
            );
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingProducerId(null);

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
                    <p>THE VISIONARIES BEHIND THE FILMS</p>
                    <h2>Our Producers</h2>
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
                    {showForm ? "Cancel" : "+ Add New Producer"}
                </button>

                {showForm && (
                    <form className="movie-form" onSubmit={handleSubmit}>
                        <h3>
                            {editingProducerId
                                ? "Edit Producer"
                                : "Add New Producer"}
                        </h3>

                        <label>Producer Name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Enter producer name"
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
                            placeholder="Write producer biography..."
                            rows="5"
                            value={formData.bio}
                            onChange={handleChange}
                        />

                        <button type="submit" className="nav-button">
                            {editingProducerId
                                ? "Update Producer"
                                : "Save Producer"}
                        </button>
                    </form>
                )}

                <p className="movie-count">
                    Total Producers: {producers.length}
                </p>

                {loading ? (
                    <p>Loading producers...</p>
                ) : (
                    <div className="movie-grid">
                        {producers.map((producer) => (
                            <div
                                className="movie-card"
                                key={producer.producer_id}
                            >
                                <div className="movie-info">
                                    <h3>{producer.name}</h3>

                                    <p className="movie-detail">
                                        Gender: {producer.sex}
                                    </p>

                                    <p className="movie-detail">
                                        DOB: {String(producer.dob).slice(0, 10)}
                                    </p>

                                    <p className="movie-detail">
                                        {producer.bio ||
                                            "No biography available."}
                                    </p>

                                    <button
                                        className="nav-button"
                                        onClick={() => handleEdit(producer)}
                                    >
                                        Edit Producer
                                    </button>

                                    <button
                                        className="nav-button"
                                        onClick={() =>
                                            handleDelete(producer.producer_id)
                                        }
                                    >
                                        Delete Producer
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

export default Producers;
