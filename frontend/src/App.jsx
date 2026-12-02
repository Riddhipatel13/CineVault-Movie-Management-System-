
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Movies from "./pages/movies";
import AddMovie from "./pages/AddMovie";
import Actors from "./pages/Actors";
import Producers from "./pages/Producers";
import Dashboard from "./pages/Dashboard";
import MovieDetails from "./pages/MovieDetails";
import EditMovie from "./pages/EditMovie";

import { ThemeProvider } from "./context/ThemeContext";

import "./App.css";

function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/movies" element={<Movies />} />
                    <Route path="/movies/:id" element={<MovieDetails />} />
                    <Route path="/add-movie" element={<AddMovie />} />
                    <Route path="/edit-movie/:id" element={<EditMovie />} />
                    <Route path="/actors" element={<Actors />} />
                    <Route path="/producers" element={<Producers />} />
                </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;
