import { Link } from "react-router-dom";
import { ClipboardList, Clock, CheckCircle2, Calendar } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import { sampleCustomerBookings } from "../utils/sampleBookings";
import { formatDate } from "../utils/formatDate";
import "./Dashboard.css";

function CustomerDashboard() {
  const { user } = useAuth();
  const bookings = sampleCustomerBookings;

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter((item) => item.status === "pending").length;
  const completedBookings = bookings.filter((item) => item.status === "completed").length;
  const recentBookings = bookings.slice(0, 3);

  const userName = user?.name || "Customer";

  return (
    <div className="dashboard-page">
      <h1 className="dashboard-title">Welcome, {userName.split(" ")[0]}</h1>
      <p className="dashboard-subtitle">Here is a quick look at your activity</p>

      <div className="profile-card">
        <div className="profile-avatar">{userName.charAt(0).toUpperCase()}</div>
        <div className="profile-info">
          <h2>{userName}</h2>
          {user?.email && <p>{user.email}</p>}
          {user?.phone && <p>{user.phone}</p>}
          <span className="profile-role">{user?.role || "customer"}</span>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><ClipboardList size={24} /></div>
          <div>
            <strong>{totalBookings}</strong>
            <span>Total bookings</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Clock size={24} /></div>
          <div>
            <strong>{pendingBookings}</strong>
            <span>Pending bookings</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><CheckCircle2 size={24} /></div>
          <div>
            <strong>{completedBookings}</strong>
            <span>Completed bookings</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Recent bookings</h2>
          <Link to="/my-bookings" className="panel-link">View all</Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="empty-box">
            <p>You have not booked any service yet.</p>
            <p><Link to="/services">Find a service provider</Link></p>
          </div>
        ) : (
          <div className="booking-list">
            {recentBookings.map((booking) => (
              <div className="booking-item" key={booking._id}>
                <div className="booking-item-top">
                  <div>
                    <h3>{booking.serviceName}</h3>
                    <p>{booking.providerName}</p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
                <div className="booking-details">
                  <span>
                    <Calendar size={15} />
                    {formatDate(booking.bookingDate)} at {booking.bookingTime}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerDashboard;