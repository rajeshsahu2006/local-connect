import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, IndianRupee } from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import { sampleCustomerBookings } from "../utils/sampleBookings";
import { formatDate } from "../utils/formatDate";
import "./Dashboard.css";

function MyBookings() {
  const [bookings, setBookings] = useState(sampleCustomerBookings);
  const [activeTab, setActiveTab] = useState("upcoming");

  const isUpcoming = (booking) =>
    booking.status === "pending" || booking.status === "accepted";

  const visibleBookings = bookings.filter((booking) => {
    if (activeTab === "upcoming") return isUpcoming(booking);
    if (activeTab === "history") return !isUpcoming(booking);
    return true;
  });

  const handleCancel = (bookingId) => {
    const confirmed = window.confirm("Are you sure you want to cancel this booking?");
    if (!confirmed) return;

    setBookings(
      bookings.map((booking) =>
        booking._id === bookingId ? { ...booking, status: "cancelled" } : booking
      )
    );
  };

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

      {visibleBookings.length === 0 ? (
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
                    {booking.providerName} · {booking.category}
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
                  >
                    Cancel booking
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