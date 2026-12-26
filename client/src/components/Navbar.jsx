import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

// The links depend on the user's role.
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand navbar-dark bg-success">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">Anna Sethu</Link>
        <div className="navbar-nav me-auto">
          {user && <NavLink className="nav-link" to="/listings">Browse food</NavLink>}
          {user?.role === "DONOR" && <NavLink className="nav-link" to="/donor" end>My listings</NavLink>}
          {user?.role === "DONOR" && <NavLink className="nav-link" to="/donor/new">Post food</NavLink>}
          {user?.role === "RECIPIENT" && <NavLink className="nav-link" to="/recipient">My claims</NavLink>}
          {user?.role === "ADMIN" && <NavLink className="nav-link" to="/admin">Admin</NavLink>}
        </div>
        {user ? (
          <div className="d-flex align-items-center gap-3 text-white">
            <span className="small">{user.name} ({user.role})</span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Log out</button>
          </div>
        ) : (
          <div className="navbar-nav">
            <NavLink className="nav-link" to="/login">Log in</NavLink>
            <NavLink className="nav-link" to="/register">Register</NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}
