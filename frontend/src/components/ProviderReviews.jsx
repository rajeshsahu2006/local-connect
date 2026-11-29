import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import api from "../services/api";
import Loading from "./Loading";
import { formatDate } from "../utils/formatDate";
import "./ProviderReviews.css";

// Shows the reviews a provider has received, with their current average rating
function ProviderReviews({ providerId }) {
  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadReviews = async () => {
      try {
        const [providerResponse, reviewsResponse] = await Promise.all([
          api.get(`/providers/${providerId}`),
          api.get(`/providers/${providerId}/reviews`),
        ]);

        if (ignore) return;
        setProvider(providerResponse.data.provider);
        setReviews(reviewsResponse.data.reviews);
      } catch (error) {
        if (!ignore) setLoadError("Could not load your reviews. Please try again.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadReviews();

    return () => {
      ignore = true;
    };
  }, [providerId]);

  if (loading) {
    return <Loading text="Loading reviews..." />;
  }

  if (loadError) {
    return (
      <div className="panel">
        <p className="service-message">{loadError}</p>
      </div>
    );
  }

  const rating = provider.averageRating || 0;

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Customer reviews</h2>
      </div>

      <div className="pr-summary">
        <span className="pr-score">{rating > 0 ? rating.toFixed(1) : "New"}</span>
        <div>
          <div className="pr-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={18}
                fill={star <= Math.round(rating) ? "#f59e0b" : "none"}
                color="#f59e0b"
              />
            ))}
          </div>
          <span className="pr-count">
            {provider.reviewCount} {provider.reviewCount === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="empty-box">
          <p>No reviews yet. They will appear here after customers rate your completed jobs.</p>
        </div>
      ) : (
        reviews.map((review) => (
          <div className="pr-item" key={review._id}>
            <div className="pr-item-top">
              <strong>{review.customerName}</strong>
              <span>{formatDate(review.createdAt)}</span>
            </div>
            <div className="pr-stars">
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
  );
}

export default ProviderReviews;