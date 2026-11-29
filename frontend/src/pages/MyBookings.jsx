import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, IndianRupee } from "lucide-react";
import api from "../services/api";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import { formatDate } from "../utils/formatDate";
import "./Dashboard.css";

const isUpcoming = (booking) =>
  booking.status === "pending" || booking.status === "accepted";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [activeTab, setActiveTab] = useState("upcoming");

  useEffect(() => {
    let ignore = false;

    const loadBookings = async () => {
      try {
        const response = await api.get("/bookings/my");
        if (!ignore) setBookings(response.data.bookings);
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

    loadBookings();

    return () => {
      ignore = true;
    };
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm("Are you sure you want to cancel this booking?");
    if (!confirmed) return;

    setActionMessage("");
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

      {!loadError && visibleBookings.length === 0 ? (
        <div className="panel empty-box">
          <p>No bookings here yet.</p>
          <p>
            <Link to="/services">Find a service provider</Link>
          </p>
        </div>
      ) : (
        <div className="booking-list">
          {visibleBookings.map((booking) => (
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;