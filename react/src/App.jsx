import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Todos from "./pages/Todos";
import Register from "./pages/Register";
import Navbar from "./komponen/Navbar";
import Profile from "./komponen/Profile";

export default function App() {
    return (
        <BrowserRouter>
            <Navbar />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<Todos />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile" element={<Profile />} />
            </Routes>
        </BrowserRouter>
    );
}
