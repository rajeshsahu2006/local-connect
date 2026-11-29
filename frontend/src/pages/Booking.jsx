import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Calendar, Clock, MapPin, FileText, Wrench } from "lucide-react";
import api from "../services/api";
import Loading from "../components/Loading";
import "./Auth.css";
import "./Booking.css";

const timeSlots = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM",
  "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM",
];

// Today's date in YYYY-MM-DD format (local time), used to block past dates
const getTodayDate = () => new Date().toLocaleDateString("en-CA");

function Booking() {
  const { providerId } = useParams();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(null);
  const [loadingProvider, setLoadingProvider] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const [formData, setFormData] = useState({
    serviceId: "",
    bookingDate: "",
    bookingTime: "",
    address: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadProvider = async () => {
      setLoadingProvider(true);
      setLoadFailed(false);

      try {
        const response = await api.get(`/providers/${providerId}`);
        if (!ignore) setProvider(response.data.provider);
      } catch (error) {
        if (!ignore) setLoadFailed(true);
      } finally {
        if (!ignore) setLoadingProvider(false);
      }
    };

    loadProvider();

    return () => {
      ignore = true;
    };
  }, [providerId]);

  if (loadingProvider) {
    return <Loading fullPage text="Loading booking form..." />;
  }

  if (loadFailed || !provider) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1>Provider not found</h1>
          <p className="auth-subtitle">We could not find the provider you want to book.</p>
          <Link to="/services" className="auth-button booking-link-button">
            Browse providers
          </Link>
        </div>
      </div>
    );
  }

  if (provider.services.length === 0) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1>No services available</h1>
          <p className="auth-subtitle">
            {provider.businessName} has not added any services yet. Please check back later.
          </p>
          <Link to="/services" className="auth-button booking-link-button">
            Browse providers
          </Link>
        </div>
      </div>
    );
  }

  const selectedService = provider.services.find(
    (service) => service._id === formData.serviceId
  );

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.serviceId) {
      newErrors.serviceId = "Please select a service";
    }

    if (!formData.bookingDate) {
      newErrors.bookingDate = "Please choose a date";
    } else if (formData.bookingDate < getTodayDate()) {
      newErrors.bookingDate = "Date cannot be in the past";
    }

    if (!formData.bookingTime) {
      newErrors.bookingTime = "Please choose a time";
    }

    if (formData.address.trim().length < 10) {
      newErrors.address = "Please enter your full address (at least 10 characters)";
    }

    if (formData.description.length > 500) {
      newErrors.description = "Description must be under 500 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    setSuccessMessage("");

    if (!validateForm()) return;

    try {
      setLoading(true);
      await api.post("/bookings", {
        providerId: provider._id,
        serviceId: formData.serviceId,
        bookingDate: formData.bookingDate,
        bookingTime: formData.bookingTime,
        address: formData.address.trim(),
        description: formData.description.trim(),
      });

      setSuccessMessage("Booking request sent. Redirecting to your bookings...");
      setTimeout(() => navigate("/my-bookings"), 1000);
    } catch (error) {
      if (error.response) {
        setServerError(error.response.data.message || "Could not create booking. Please try again.");
      } else {
        setServerError("Could not connect to the server. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card booking-card">
        <h1>Book a service</h1>
        <p className="auth-subtitle">Fill in the details and the provider will confirm your request</p>

        <div className="booking-provider">
          <div className="booking-avatar">{provider.businessName.charAt(0)}</div>
          <div>
            <strong>{provider.businessName}</strong>
            <span>{provider.category} · {provider.location}</span>
          </div>
        </div>

        {serverError && <div className="auth-message error">{serverError}</div>}
        {successMessage && <div className="auth-message success">{successMessage}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="serviceId">Service</label>
            <div className={errors.serviceId ? "input-wrapper has-error" : "input-wrapper"}>
              <Wrench size={18} />
              <select
                id="serviceId"
                name="serviceId"
                value={formData.serviceId}
                onChange={handleChange}
              >
                <option value="">Select a service</option>
                {provider.services.map((service) => (
                  <option key={service._id} value={service._id}>
                    {service.serviceName} - ₹{service.price}
                  </option>
                ))}
              </select>
            </div>
            {errors.serviceId && <span className="field-error">{errors.serviceId}</span>}
          </div>

          <div className="booking-row">
            <div className="form-group">
              <label htmlFor="bookingDate">Date</label>
              <div className={errors.bookingDate ? "input-wrapper has-error" : "input-wrapper"}>
                <Calendar size={18} />
                <input
                  type="date"
                  id="bookingDate"
                  name="bookingDate"
                  min={getTodayDate()}
                  value={formData.bookingDate}
                  onChange={handleChange}
                />
              </div>
              {errors.bookingDate && <span className="field-error">{errors.bookingDate}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="bookingTime">Time</label>
              <div className={errors.bookingTime ? "input-wrapper has-error" : "input-wrapper"}>
                <Clock size={18} />
                <select
                  id="bookingTime"
                  name="bookingTime"
                  value={formData.bookingTime}
                  onChange={handleChange}
                >
                  <option value="">Select time</option>
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              {errors.bookingTime && <span className="field-error">{errors.bookingTime}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="address">Service address</label>
            <div className={errors.address ? "input-wrapper textarea-wrapper has-error" : "input-wrapper textarea-wrapper"}>
              <MapPin size={18} />
              <textarea
                id="address"
                name="address"
                rows={2}
                placeholder="House number, street, area, city"
                value={formData.address}
                onChange={handleChange}
              />
            </div>
            {errors.address && <span className="field-error">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Describe the problem (optional)</label>
            <div className={errors.description ? "input-wrapper textarea-wrapper has-error" : "input-wrapper textarea-wrapper"}>
              <FileText size={18} />
              <textarea
                id="description"
                name="description"
                rows={3}
                placeholder="Tell the provider what needs to be done"
                value={formData.description}
                onChange={handleChange}
              />
            </div>
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          {selectedService && (
            <div className="booking-summary">
              <span>Estimated price</span>
              <strong>₹{selectedService.price.toLocaleString("en-IN")}</strong>
            </div>
          )}

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Sending request..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Booking;