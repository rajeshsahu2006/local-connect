import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Wrench, Menu, X, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  const getLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  const isProvider = user && user.role === "provider";
  const dashboardPath = isProvider ? "/provider-dashboard" : "/customer-dashboard";

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <Wrench size={26} />
          <span>Local Connect</span>
        </Link>

        <button
          className="navbar-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        <nav className={menuOpen ? "navbar-links open" : "navbar-links"}>
          <NavLink to="/" end className={getLinkClass} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/services" className={getLinkClass} onClick={closeMenu}>
            Services
          </NavLink>

          {isLoggedIn ? (
            <>
              {!isProvider && (
                <NavLink to="/my-bookings" className={getLinkClass} onClick={closeMenu}>
                  My Bookings
                </NavLink>
              )}
              <NavLink to={dashboardPath} className={getLinkClass} onClick={closeMenu}>
                Dashboard
              </NavLink>
              <button className="btn-logout" onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={getLinkClass} onClick={closeMenu}>
                Login
              </NavLink>
              <Link to="/register" className="btn-register" onClick={closeMenu}>
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;