import { useState } from "react";
import { Star } from "lucide-react";
import "./ReviewForm.css";

const ratingLabels = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

// onSubmit receives { rating, comment } and should throw an error if saving fails
function ReviewForm({ providerName, onSubmit, onCancel }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [ratingError, setRatingError] = useState("");
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // While the mouse is over a star, preview that rating
  const shownRating = hoverRating || rating;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    if (rating === 0) {
      setRatingError("Please choose a star rating");
      return;
    }

    try {
      setSaving(true);
      await onSubmit({ rating, comment: comment.trim() });
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Could not submit your review. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="review-form" onSubmit={handleSubmit} noValidate>
      <h4>Rate {providerName}</h4>

      <div className="review-stars-input">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className="star-button"
            onClick={() => {
              setRating(star);
              setRatingError("");
            }}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
          >
            <Star
              size={28}
              fill={star <= shownRating ? "#f59e0b" : "none"}
              color="#f59e0b"
            />
          </button>
        ))}
        {shownRating > 0 && <span className="rating-label">{ratingLabels[shownRating]}</span>}
      </div>
      {ratingError && <span className="review-error">{ratingError}</span>}

      <textarea
        rows={3}
        maxLength={500}
        placeholder="Tell others about your experience (optional)"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />

      {serverError && <div className="review-error-box">{serverError}</div>}

      <div className="review-form-actions">
        <button type="submit" className="action-button primary" disabled={saving}>
          {saving ? "Submitting..." : "Submit review"}
        </button>
        <button type="button" className="review-cancel" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ReviewForm;