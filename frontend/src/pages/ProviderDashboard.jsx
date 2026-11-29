import { useState } from "react";
import {
  Inbox,
  CheckCircle2,
  Clock,
  IndianRupee,
  Calendar,
  MapPin,
  Phone,
  Trash2,
  Plus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import {
  sampleProviderRequests,
  sampleProviderServices,
} from "../utils/sampleBookings";
import { formatDate } from "../utils/formatDate";
import "./Dashboard.css";

function ProviderDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState(sampleProviderRequests);
  const [services, setServices] = useState(sampleProviderServices);
  const [activeTab, setActiveTab] = useState("requests");

  const [newService, setNewService] = useState({ serviceName: "", price: "" });
  const [serviceErrors, setServiceErrors] = useState({});

  const userName = user?.name || "Provider";

  const pendingCount = requests.filter((item) => item.status === "pending").length;
  const acceptedCount = requests.filter((item) => item.status === "accepted").length;
  const completedJobs = requests.filter((item) => item.status === "completed");
  const totalEarnings = completedJobs.reduce((sum, item) => sum + item.price, 0);

  // ===== Booking requests =====
  const updateStatus = (requestId, newStatus) => {
    setRequests(
      requests.map((request) =>
        request._id === requestId ? { ...request, status: newStatus } : request
      )
    );
  };

  // ===== Manage services =====
  const handleServiceChange = (event) => {
    setNewService({ ...newService, [event.target.name]: event.target.value });
    setServiceErrors({ ...serviceErrors, [event.target.name]: "" });
  };

  const handleAddService = (event) => {
    event.preventDefault();

    const errors = {};
    if (newService.serviceName.trim().length < 3) {
      errors.serviceName = "Enter a service name (at least 3 characters)";
    }
    if (!newService.price || Number(newService.price) <= 0) {
      errors.price = "Enter a price greater than 0";
    }
    setServiceErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const serviceToAdd = {
      _id: `ps${Date.now()}`,
      serviceName: newService.serviceName.trim(),
      price: Number(newService.price),
    };
    setServices([...services, serviceToAdd]);
    setNewService({ serviceName: "", price: "" });
  };

  const handleDeleteService = (serviceId) => {
    const confirmed = window.confirm("Remove this service from your profile?");
    if (!confirmed) return;
    setServices(services.filter((service) => service._id !== serviceId));
  };

  return (
    <div className="dashboard-page">
      <h1 className="dashboard-title">Provider Dashboard</h1>
      <p className="dashboard-subtitle">Manage your booking requests and services</p>

      <div className="profile-card">
        <div className="profile-avatar">{userName.charAt(0).toUpperCase()}</div>
        <div className="profile-info">
          <h2>{userName}</h2>
          {user?.email && <p>{user.email}</p>}
          {user?.phone && <p>{user.phone}</p>}
          <span className="profile-role">{user?.role || "provider"}</span>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><Inbox size={24} /></div>
          <div>
            <strong>{pendingCount}</strong>
            <span>New requests</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Clock size={24} /></div>
          <div>
            <strong>{acceptedCount}</strong>
            <span>Accepted jobs</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><CheckCircle2 size={24} /></div>
          <div>
            <strong>{completedJobs.length}</strong>
            <span>Completed jobs</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><IndianRupee size={24} /></div>
          <div>
            <strong>₹{totalEarnings.toLocaleString("en-IN")}</strong>
            <span>Earned so far</span>
          </div>
        </div>
      </div>

      <div className="tabs">
        <button
          className={activeTab === "requests" ? "tab active" : "tab"}
          onClick={() => setActiveTab("requests")}
        >
          Booking requests
        </button>
        <button
          className={activeTab === "services" ? "tab active" : "tab"}
          onClick={() => setActiveTab("services")}
        >
          Manage services
        </button>
      </div>

      {/* ===== Booking requests tab ===== */}
      {activeTab === "requests" && (
        <div className="booking-list">
          {requests.length === 0 ? (
            <div className="panel empty-box">
              <p>No booking requests yet.</p>
            </div>
          ) : (
            requests.map((request) => (
              <div className="booking-item" key={request._id}>
                <div className="booking-item-top">
                  <div>
                    <h3>{request.serviceName}</h3>
                    <p>Customer: {request.customerName}</p>
                  </div>
                  <StatusBadge status={request.status} />
                </div>

                <div className="booking-details">
                  <span>
                    <Calendar size={15} />
                    {formatDate(request.bookingDate)} at {request.bookingTime}
                  </span>
                  <span>
                    <IndianRupee size={15} />
                    {request.price.toLocaleString("en-IN")}
                  </span>
                  <span>
                    <Phone size={15} />
                    {request.customerPhone}
                  </span>
                  <span>
                    <MapPin size={15} />
                    {request.address}
                  </span>
                </div>

                {request.description && (
                  <p className="booking-note">{request.description}</p>
                )}

                {request.status === "pending" && (
                  <div className="booking-actions">
                    <button
                      className="action-button success"
                      onClick={() => updateStatus(request._id, "accepted")}
                    >
                      Accept
                    </button>
                    <button
                      className="action-button danger"
                      onClick={() => updateStatus(request._id, "rejected")}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {request.status === "accepted" && (
                  <div className="booking-actions">
                    <button
                      className="action-button primary"
                      onClick={() => updateStatus(request._id, "completed")}
                    >
                      Mark as completed
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ===== Manage services tab ===== */}
      {activeTab === "services" && (
        <div className="panel">
          <div className="panel-header">
            <h2>Your services</h2>
          </div>

          <form className="service-form" onSubmit={handleAddService} noValidate>
            <div>
              <input
                type="text"
                name="serviceName"
                placeholder="Service name (e.g. Fan Repair)"
                value={newService.serviceName}
                onChange={handleServiceChange}
                className={serviceErrors.serviceName ? "has-error" : ""}
              />
              {serviceErrors.serviceName && (
                <span className="field-error">{serviceErrors.serviceName}</span>
              )}
            </div>
            <div>
              <input
                type="number"
                name="price"
                placeholder="Price in ₹"
                min="1"
                value={newService.price}
                onChange={handleServiceChange}
                className={serviceErrors.price ? "has-error" : ""}
              />
              {serviceErrors.price && (
                <span className="field-error">{serviceErrors.price}</span>
              )}
            </div>
            <button type="submit" className="action-button primary">
              <Plus size={16} />
              Add
            </button>
          </form>

          {services.length === 0 ? (
            <div className="empty-box">
              <p>You have not added any service yet.</p>
            </div>
          ) : (
            <ul className="manage-list">
              {services.map((service) => (
                <li key={service._id}>
                  <span>{service.serviceName}</span>
                  <div className="manage-list-right">
                    <strong>₹{service.price.toLocaleString("en-IN")}</strong>
                    <button
                      className="icon-button"
                      onClick={() => handleDeleteService(service._id)}
                      aria-label="Remove service"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default ProviderDashboard;