import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Star,
  MapPin,
  Briefcase,
  Clock,
  CheckCircle2,
  CalendarCheck,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";
import "./ProviderDetails.css";

const formatReviewDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function ProviderDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadProvider = async () => {
      setLoading(true);
      setNotFound(false);
      setLoadError("");

      try {
        const [providerResponse, reviewsResponse] = await Promise.all([
          api.get(`/providers/${id}`),
          api.get(`/providers/${id}/reviews`),
        ]);

        if (ignore) return;
        setProvider(providerResponse.data.provider);
        setReviews(reviewsResponse.data.reviews);
      } catch (error) {
        if (ignore) return;
        const status = error.response?.status;
        if (status === 404 || status === 400) {
          setNotFound(true);
        } else {
          setLoadError("Could not load this profile. Please try again.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadProvider();

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return <Loading fullPage text="Loading provider..." />;
  }

  if (notFound || loadError || !provider) {
    return (
      <div className="details-not-found">
        <h2>{loadError ? "Something went wrong" : "Provider not found"}</h2>
        <p>{loadError || "This profile may have been removed or the link is incorrect."}</p>
        <Link to="/services" className="details-book-button">
          Browse all providers
        </Link>
      </div>
    );
  }

  const firstLetter = provider.businessName.charAt(0).toUpperCase();
  const rating = provider.averageRating || 0;

  return (
    <div className="details-page">
      {/* ===== Profile header ===== */}
      <section className="details-header">
        <div className="details-header-inner">
          {provider.profileImage ? (
            <img
              src={provider.profileImage}
              alt={provider.businessName}
              className="details-image"
            />
          ) : (
            <div className="details-avatar">{firstLetter}</div>
          )}

          <div className="details-heading">
            <span className="details-category">{provider.category}</span>
            <h1>{provider.businessName}</h1>
            <div className="details-meta">
              <span>
                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                {rating > 0 ? rating.toFixed(1) : "New"}
                {provider.reviewCount > 0 && ` (${provider.reviewCount} reviews)`}
              </span>
              <span>
                <MapPin size={16} />
                {provider.location}
              </span>
              <span>
                <Briefcase size={16} />
                {provider.experience} years experience
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="details-layout">
        {/* ===== Left column ===== */}
        <div className="details-main">
          <div className="details-box">
            <h2>About</h2>
            <p>{provider.description}</p>
            <p className="details-availability">
              <Clock size={16} />
              Available: {provider.availability}
            </p>
          </div>

          <div className="details-box">
            <h2>Services offered</h2>
            {provider.services.length === 0 ? (
              <p className="no-reviews">This provider has not added any services yet.</p>
            ) : (
              <ul className="services-list">
                {provider.services.map((service) => (
                  <li key={service._id}>
                    <span>
                      <CheckCircle2 size={18} />
                      {service.serviceName}
                    </span>
                    <strong>₹{service.price.toLocaleString("en-IN")}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="details-box">
            <h2>Ratings and reviews</h2>
            {reviews.length === 0 ? (
              <p className="no-reviews">No reviews yet. Be the first to book and review.</p>
            ) : (
              reviews.map((review) => (
                <div className="review" key={review._id}>
                  <div className="review-top">
                    <strong>{review.customerName}</strong>
                    <span>{formatReviewDate(review.createdAt)}</span>
                  </div>
                  <div className="review-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        fill={star <= review.rating ? "#f59e0b" : "none"}
                        color="#f59e0b"
                      />
                    ))}
                  </div>
                  {review.comment && <p>{review.comment}</p>}
                </div>
              ))
            )}
          </div>
        </div>

        {/* ===== Booking box ===== */}
        <aside className="details-side">
          <div className="booking-box">
            <span>Starting at</span>
            <strong>₹{provider.price.toLocaleString("en-IN")}</strong>
            <p>Final price depends on the work. The provider will confirm after your request.</p>
            {user?.role === "provider" ? (
              <p>Log in with a customer account to book services.</p>
            ) : (
              <Link to={`/booking/${provider._id}`} className="details-book-button">
                <CalendarCheck size={18} />
                Book this service
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default ProviderDetails;