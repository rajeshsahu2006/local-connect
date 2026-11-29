import { Link } from "react-router-dom";
import { Star, MapPin, Briefcase } from "lucide-react";
import "./ProviderCard.css";

function ProviderCard({ provider }) {
  const rating = provider.averageRating || 0;
  const reviewCount = provider.reviewCount || 0;

  // If there is no profile image, show the first letter of the business name
  const firstLetter = provider.businessName
    ? provider.businessName.charAt(0).toUpperCase()
    : "?";

  return (
    <div className="provider-card">
      <div className="provider-top">
        {provider.profileImage ? (
          <img
            src={provider.profileImage}
            alt={provider.businessName}
            className="provider-image"
          />
        ) : (
          <div className="provider-avatar">{firstLetter}</div>
        )}

        <div>
          <h3>{provider.businessName}</h3>
          <span className="provider-category">{provider.category}</span>
        </div>
      </div>

      <div className="provider-rating">
        <Star size={16} fill="#f59e0b" color="#f59e0b" />
        <strong>{rating > 0 ? rating.toFixed(1) : "New"}</strong>
        {reviewCount > 0 && <span>({reviewCount} reviews)</span>}
      </div>

      <div className="provider-details">
        <p>
          <MapPin size={15} />
          {provider.location}
        </p>
        <p>
          <Briefcase size={15} />
          {provider.experience} years experience
        </p>
      </div>

      <div className="provider-footer">
        <div className="provider-price">
          <span>Starting at</span>
          <strong>₹{Number(provider.price).toLocaleString("en-IN")}</strong>
        </div>
        <Link to={`/providers/${provider._id}`} className="provider-button">
          View Profile
        </Link>
      </div>
    </div>
  );
}

export default ProviderCard;