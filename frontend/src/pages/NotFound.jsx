import { Link } from "react-router-dom";
import { MapPinOff } from "lucide-react";
import "./NotFound.css";

function NotFound() {
  return (
    <div className="not-found">
      <MapPinOff size={64} />
      <h1>404</h1>
      <h2>This page could not be found</h2>
      <p>
        The page you are looking for may have moved, or the link might be
        incorrect.
      </p>
      <div className="not-found-actions">
        <Link to="/" className="not-found-primary">Go to home</Link>
        <Link to="/services" className="not-found-secondary">Browse services</Link>
      </div>
    </div>
  );
}

export default NotFound;