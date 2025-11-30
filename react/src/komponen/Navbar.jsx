import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../app.css";

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/" className="brand">TodosApp</Link>
      </div>

      <div className="navbar-right">
        {!user ? (
          <div className="auth-buttons">
            <Link to="/login" className="btn">Login</Link>
            <Link to="/register" className="btn">Register</Link>
          </div>
        ) : (
          <div className="profile-menu">
            <img
              src={user.avatar || "https://via.placeholder.com/40"}
              className="profile-img"
            />
            <div className="dropdown">
              <Link to="/profile">Profile</Link>
              <button onClick={handleLogout}>Logout</button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
