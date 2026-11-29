import { Link } from "react-router-dom";
import { Wrench } from "lucide-react";
import "./Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-about">
          <div className="footer-logo">
            <Wrench size={22} />
            <span>Local Connect</span>
          </div>
          <p>
            Find trusted electricians, plumbers, carpenters and more in your
            area, and book them in a few clicks.
          </p>
        </div>

        <div className="footer-column">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Sign Up</Link>
        </div>

        <div className="footer-column">
          <h4>Popular Services</h4>
          <Link to="/services">Electricians</Link>
          <Link to="/services">Plumbers</Link>
          <Link to="/services">Carpenters</Link>
          <Link to="/services">AC Repair</Link>
        </div>

        <div className="footer-column">
          <h4>Contact</h4>
          <p>support@localconnect.com</p>
          <p>+91 98765 43210</p>
          <p>Jabalpur, Madhya Pradesh</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {currentYear} Local Connect. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;