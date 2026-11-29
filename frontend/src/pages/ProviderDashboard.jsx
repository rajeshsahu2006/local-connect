import { useEffect, useState } from "react";
import {
  Inbox,
  CheckCircle2,
  Clock,
  IndianRupee,
  Calendar,
  MapPin,
  Phone,
  Briefcase,
  Trash2,
  Plus,
  Pencil,
  Check,
  X,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import ProviderProfileForm from "../components/ProviderProfileForm";
import { sampleProviderRequests } from "../utils/sampleBookings";
import { formatDate } from "../utils/formatDate";
import "./Dashboard.css";

// Checks a service name and price, returns an object of error messages
const validateServiceValues = (values) => {
  const errors = {};
  if (values.serviceName.trim().length < 3) {
    errors.serviceName = "Enter a service name (at least 3 characters)";
  }
  if (!values.price || Number(values.price) <= 0) {
    errors.price = "Enter a price greater than 0";
  }
  return errors;
};

function ProviderDashboard() {
  const { user } = useAuth();

  // ----- Provider profile (real data) -----
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);

  // ----- Booking requests (still sample data until Phase 10) -----
  const [requests, setRequests] = useState(sampleProviderRequests);

  const [activeTab, setActiveTab] = useState("requests");

  // ----- Service management -----
  const [newService, setNewService] = useState({ serviceName: "", price: "" });
  const [serviceErrors, setServiceErrors] = useState({});
  const [serviceMessage, setServiceMessage] = useState("");
  const [savingService, setSavingService] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editValues, setEditValues] = useState({ serviceName: "", price: "" });

  const userName = user?.name || "Provider";

  // Load the provider's profile when the dashboard opens
  useEffect(() => {
    let ignore = false;

    const loadProfile = async () => {
      try {
        const response = await api.get("/providers/me");
        if (ignore) return;
        setProfile(response.data.provider);
        setProfileMissing(false);
      } catch (error) {
        if (ignore) return;
        if (error.response?.status === 404) {
          // No profile yet: show the "create profile" form
          setProfileMissing(true);
        } else {
          setLoadError(
            error.response?.data?.message || "Could not load your dashboard. Please try again."
          );
        }
      } finally {
        if (!ignore) setLoadingProfile(false);
      }
    };

    loadProfile();

    return () => {
      ignore = true;
    };
  }, []);

  // ===== Profile actions =====
  const handleCreateProfile = async (profileData) => {
    const response = await api.post("/providers", profileData);
    setProfile(response.data.provider);
    setProfileMissing(false);
    setActiveTab("services");
  };

  const handleUpdateProfile = async (profileData) => {
    const response = await api.put("/providers/me", profileData);
    setProfile(response.data.provider);
    setEditingProfile(false);
  };

  // ===== Booking request actions (sample data for now) =====
  const updateStatus = (requestId, newStatus) => {
    setRequests(
      requests.map((request) =>
        request._id === requestId ? { ...request, status: newStatus } : request
      )
    );
  };

  // ===== Service actions (real API) =====
  const handleNewServiceChange = (event) => {
    setNewService({ ...newService, [event.target.name]: event.target.value });
    setServiceErrors({ ...serviceErrors, [event.target.name]: "" });
  };

  const handleAddService = async (event) => {
    event.preventDefault();
    setServiceMessage("");

    const errors = validateServiceValues(newService);
    setServiceErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      setSavingService(true);
      const response = await api.post("/providers/me/services", {
        serviceName: newService.serviceName.trim(),
        price: Number(newService.price),
      });
      setProfile({ ...profile, services: [...profile.services, response.data.service] });
      setNewService({ serviceName: "", price: "" });
    } catch (error) {
      setServiceMessage(error.response?.data?.message || "Could not add the service. Please try again.");
    } finally {
      setSavingService(false);
    }
  };

  const startEditingService = (service) => {
    setEditingServiceId(service._id);
    setEditValues({ serviceName: service.serviceName, price: String(service.price) });
    setServiceMessage("");
  };

  const handleSaveService = async (serviceId) => {
    setServiceMessage("");

    const errors = validateServiceValues(editValues);
    if (Object.keys(errors).length > 0) {
      setServiceMessage(Object.values(errors).join(". "));
      return;
    }

    try {
      const response = await api.put(`/providers/me/services/${serviceId}`, {
        serviceName: editValues.serviceName.trim(),
        price: Number(editValues.price),
      });
      setProfile({
        ...profile,
        services: profile.services.map((service) =>
          service._id === serviceId ? response.data.service : service
        ),
      });
      setEditingServiceId(null);
    } catch (error) {
      setServiceMessage(error.response?.data?.message || "Could not update the service. Please try again.");
    }
  };

  const handleDeleteService = async (serviceId) => {
    const confirmed = window.confirm("Remove this service from your profile?");
    if (!confirmed) return;

    setServiceMessage("");
    try {
      await api.delete(`/providers/me/services/${serviceId}`);
      setProfile({
        ...profile,
        services: profile.services.filter((service) => service._id !== serviceId),
      });
    } catch (error) {
      setServiceMessage(error.response?.data?.message || "Could not remove the service. Please try again.");
    }
  };

  // ===== Screens =====
  if (loadingProfile) {
    return <Loading fullPage text="Loading your dashboard..." />;
  }

  if (loadError) {
    return (
      <div className="dashboard-page">
        <div className="panel empty-box">
          <p>{loadError}</p>
        </div>
      </div>
    );
  }

  if (profileMissing) {
    return (
      <div className="dashboard-page">
        <h1 className="dashboard-title">Create your provider profile</h1>
        <p className="dashboard-subtitle">
          Customers can find and book you once you add your business details
        </p>
        <div className="panel">
          <ProviderProfileForm onSubmit={handleCreateProfile} submitLabel="Create profile" />
        </div>
      </div>
    );
  }

  // Numbers shown in the stat cards (booking numbers are sample data for now)
  const pendingCount = requests.filter((item) => item.status === "pending").length;
  const acceptedCount = requests.filter((item) => item.status === "accepted").length;
  const completedJobs = requests.filter((item) => item.status === "completed");
  const totalEarnings = completedJobs.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="dashboard-page">
      <h1 className="dashboard-title">Provider Dashboard</h1>
      <p className="dashboard-subtitle">Manage your booking requests, services and profile</p>

      <div className="profile-card">
        <div className="profile-avatar">{profile.businessName.charAt(0).toUpperCase()}</div>
        <div className="profile-info">
          <h2>{profile.businessName}</h2>
          <p>{userName}{user?.email ? ` · ${user.email}` : ""}</p>
          {user?.phone && <p>{user.phone}</p>}
          <span className="profile-role">{profile.category}</span>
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
        <button
          className={activeTab === "profile" ? "tab active" : "tab"}
          onClick={() => setActiveTab("profile")}
        >
          My profile
        </button>
      </div>

      {/* ===== Booking requests tab ===== */}
      {activeTab === "requests" && (
        <div className="booking-list">
          <p className="booking-note">
            These requests are sample data. Real booking requests will appear here after Phase 10.
          </p>
          {requests.map((request) => (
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
          ))}
        </div>
      )}

      {/* ===== Manage services tab ===== */}
      {activeTab === "services" && (
        <div className="panel">
          <div className="panel-header">
            <h2>Your services</h2>
          </div>

          {serviceMessage && <div className="service-message">{serviceMessage}</div>}

          <form className="service-form" onSubmit={handleAddService} noValidate>
            <div>
              <input
                type="text"
                name="serviceName"
                placeholder="Service name (e.g. Fan Repair)"
                value={newService.serviceName}
                onChange={handleNewServiceChange}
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
                onChange={handleNewServiceChange}
                className={serviceErrors.price ? "has-error" : ""}
              />
              {serviceErrors.price && (
                <span className="field-error">{serviceErrors.price}</span>
              )}
            </div>
            <button type="submit" className="action-button primary" disabled={savingService}>
              <Plus size={16} />
              {savingService ? "Adding..." : "Add"}
            </button>
          </form>

          {profile.services.length === 0 ? (
            <div className="empty-box">
              <p>You have not added any service yet. Customers can book only the services you add here.</p>
            </div>
          ) : (
            <ul className="manage-list">
              {profile.services.map((service) => (
                <li key={service._id}>
                  {editingServiceId === service._id ? (
                    <>
                      <div className="inline-edit">
                        <input
                          type="text"
                          value={editValues.serviceName}
                          onChange={(event) =>
                            setEditValues({ ...editValues, serviceName: event.target.value })
                          }
                        />
                        <input
                          type="number"
                          min="1"
                          value={editValues.price}
                          onChange={(event) =>
                            setEditValues({ ...editValues, price: event.target.value })
                          }
                        />
                      </div>
                      <div className="manage-list-right">
                        <button
                          className="icon-button ok"
                          onClick={() => handleSaveService(service._id)}
                          aria-label="Save service"
                        >
                          <Check size={18} />
                        </button>
                        <button
                          className="icon-button neutral"
                          onClick={() => setEditingServiceId(null)}
                          aria-label="Cancel editing"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span>{service.serviceName}</span>
                      <div className="manage-list-right">
                        <strong>₹{service.price.toLocaleString("en-IN")}</strong>
                        <button
                          className="icon-button neutral"
                          onClick={() => startEditingService(service)}
                          aria-label="Edit service"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="icon-button"
                          onClick={() => handleDeleteService(service._id)}
                          aria-label="Remove service"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ===== My profile tab ===== */}
      {activeTab === "profile" && (
        <div className="panel">
          {editingProfile ? (
            <>
              <div className="panel-header">
                <h2>Edit profile</h2>
              </div>
              <ProviderProfileForm
                initialValues={profile}
                onSubmit={handleUpdateProfile}
                submitLabel="Save changes"
                onCancel={() => setEditingProfile(false)}
              />
            </>
          ) : (
            <>
              <div className="panel-header">
                <h2>{profile.businessName}</h2>
                <button className="action-button primary" onClick={() => setEditingProfile(true)}>
                  Edit profile
                </button>
              </div>

              <div className="booking-details">
                <span><Briefcase size={15} />{profile.experience} years experience</span>
                <span><IndianRupee size={15} />Starting at {profile.price.toLocaleString("en-IN")}</span>
                <span><MapPin size={15} />{profile.location}</span>
                <span><Clock size={15} />{profile.availability}</span>
              </div>

              <p className="booking-note">{profile.description}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default ProviderDashboard;