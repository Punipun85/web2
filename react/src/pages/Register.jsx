import { useState } from "react";
import "../app.css";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleRegister = async (e) => {
        e.preventDefault();

        const res = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || "Registrasi gagal");
            return;
        }

        alert("Registrasi berhasil, silakan login");
        window.location.href = "/login";
    };

    return (
        <div className="page-container">
            <h2>Register</h2>

            <form onSubmit={handleRegister} className="form-group">

                <input
                    type="text"
                    className="form-input"
                    placeholder="Nama"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="email"
                    className="form-input"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    className="form-input"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit" className="btn btn-primary">Register</button>

                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => window.location.href = "/login"}
                >
                    Login
                </button>

            </form>
        </div>
    );
}
