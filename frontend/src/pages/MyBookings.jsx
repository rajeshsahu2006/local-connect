import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, IndianRupee, Star } from "lucide-react";
import api from "../services/api";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import ReviewForm from "../components/ReviewForm";
import { formatDate } from "../utils/formatDate";
import "./Dashboard.css";

const isUpcoming = (booking) =>
  booking.status === "pending" || booking.status === "accepted";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [reviewingBookingId, setReviewingBookingId] = useState(null);
  const [activeTab, setActiveTab] = useState("upcoming");

  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
        const [bookingsResponse, reviewsResponse] = await Promise.all([
          api.get("/bookings/my"),
          api.get("/reviews/my"),
        ]);

        if (ignore) return;
        setBookings(bookingsResponse.data.bookings);
        setMyReviews(reviewsResponse.data.reviews);
      } catch (error) {
        if (!ignore) {
          setLoadError(
            error.response?.data?.message || "Could not load your bookings. Please try again."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  // A quick lookup: providerId -> the review this customer already wrote for them
  const reviewByProvider = {};
  myReviews.forEach((review) => {
    reviewByProvider[review.providerId] = review;
  });

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm("Are you sure you want to cancel this booking?");
    if (!confirmed) return;

    setActionMessage("");
    setSuccessMessage("");
    setCancellingId(bookingId);

    try {
      const response = await api.patch(`/bookings/${bookingId}/cancel`);
      const newStatus = response.data.booking.status;

      setBookings((current) =>
        current.map((booking) =>
          booking._id === bookingId ? { ...booking, status: newStatus } : booking
        )
      );
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Could not cancel the booking. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // If this fails, the error goes back to the review form, which shows it
  const handleReviewSubmit = async (booking, { rating, comment }) => {
    const response = await api.post("/reviews", {
      providerId: booking.provider._id,
      rating,
      comment,
    });

    setMyReviews((current) => [response.data.review, ...current]);
    setReviewingBookingId(null);
    setActionMessage("");
    setSuccessMessage(`Thank you! Your review for ${booking.provider.businessName} has been posted.`);
  };

  if (loading) {
    return <Loading fullPage text="Loading your bookings..." />;
  }

  const visibleBookings = bookings.filter((booking) => {
    if (activeTab === "upcoming") return isUpcoming(booking);
    if (activeTab === "history") return !isUpcoming(booking);
    return true;
  });

  // Upcoming bookings: the nearest date first
  if (activeTab === "upcoming") {
    visibleBookings.sort((a, b) => a.bookingDate.localeCompare(b.bookingDate));
  }

  return (
    <div className="dashboard-page">
      <h1 className="dashboard-title">My Bookings</h1>
      <p className="dashboard-subtitle">Track your requests and see your booking history</p>

      <div className="tabs">
        <button
          className={activeTab === "upcoming" ? "tab active" : "tab"}
          onClick={() => setActiveTab("upcoming")}
        >
          Upcoming
        </button>
        <button
          className={activeTab === "history" ? "tab active" : "tab"}
          onClick={() => setActiveTab("history")}
        >
          History
        </button>
        <button
          className={activeTab === "all" ? "tab active" : "tab"}
          onClick={() => setActiveTab("all")}
        >
          All
        </button>
      </div>

      {loadError && <div className="service-message">{loadError}</div>}
      {actionMessage && <div className="service-message">{actionMessage}</div>}
      {successMessage && <div className="review-success">{successMessage}</div>}

      {!loadError && visibleBookings.length === 0 ? (
        <div className="panel empty-box">
          <p>No bookings here yet.</p>
          <p>
            <Link to="/services">Find a service provider</Link>
          </p>
        </div>
      ) : (
        <div className="booking-list">
          {visibleBookings.map((booking) => {
            const myReview = booking.provider ? reviewByProvider[booking.provider._id] : null;

            return (
              <div className="booking-item" key={booking._id}>
                <div className="booking-item-top">
                  <div>
                    <h3>{booking.serviceName}</h3>
                    <p>
                      {booking.provider?.businessName || "Provider"}
                      {booking.provider?.category ? ` · ${booking.provider.category}` : ""}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="booking-details">
                  <span>
                    <Calendar size={15} />
                    {formatDate(booking.bookingDate)}
                  </span>
                  <span>
                    <Clock size={15} />
                    {booking.bookingTime}
                  </span>
                  <span>
                    <IndianRupee size={15} />
                    {booking.price.toLocaleString("en-IN")}
                  </span>
                  <span>
                    <MapPin size={15} />
                    {booking.address}
                  </span>
                </div>

                {booking.description && (
                  <p className="booking-note">{booking.description}</p>
                )}

                {isUpcoming(booking) && (
                  <div className="booking-actions">
                    <button
                      className="action-button danger"
                      onClick={() => handleCancel(booking._id)}
                      disabled={cancellingId === booking._id}
                    >
                      {cancellingId === booking._id ? "Cancelling..." : "Cancel booking"}
                    </button>
                  </div>
                )}

                {/* Review area: only for completed bookings */}
                {booking.status === "completed" && booking.provider && (
                  <div className="review-area">
                    {myReview ? (
                      <p className="review-summary">
                        <span className="review-summary-stars">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={16}
                              fill={star <= myReview.rating ? "#f59e0b" : "none"}
                              color="#f59e0b"
                            />
                          ))}
                        </span>
                        You rated {booking.provider.businessName} {myReview.rating}/5
                      </p>
                    ) : reviewingBookingId === booking._id ? (
                      <ReviewForm
                        providerName={booking.provider.businessName}
                        onSubmit={(reviewData) => handleReviewSubmit(booking, reviewData)}
                        onCancel={() => setReviewingBookingId(null)}
                      />
                    ) : (
                      <button
                        className="action-button primary"
                        onClick={() => {
                          setReviewingBookingId(booking._id);
                          setSuccessMessage("");
                        }}
                      >
                        Write a review
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyBookings;