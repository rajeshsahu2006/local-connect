import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getCategoryIcon } from "../utils/categoryIcons";
import "./ServiceCard.css";

function ServiceCard({ service }) {
  const Icon = getCategoryIcon(service.category);

  return (
    <div className="service-card">
      <div className="service-icon">
        <Icon size={28} />
      </div>

      <h3>{service.serviceName}</h3>
      <p className="service-description">{service.description}</p>

      <div className="service-footer">
        <span className="service-price">
          From ₹{Number(service.price).toLocaleString("en-IN")}
        </span>
        <Link to={`/services?category=${encodeURIComponent(service.category)}`} className="service-link">
          Find providers
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

export default ServiceCard;