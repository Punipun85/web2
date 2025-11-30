import { useState } from "react";
import "../app.css";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        const res = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || "Login gagal");
            return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));


        localStorage.setItem("token", data.token);
        window.location.href = "/";
    };

    return (
        <div className="page-container">
            <h2>Login</h2>

            <form onSubmit={handleLogin} className="form-group">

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

                <button type="submit" className="btn btn-primary">Login</button>

                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => window.location.href = "/register"}
                >
                    Register
                </button>

            </form>
        </div>
    );
}
