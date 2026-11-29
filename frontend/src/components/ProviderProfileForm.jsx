import { useState } from "react";
import { categoryList } from "../utils/categoryIcons";
import "./ProviderProfileForm.css";

const emptyValues = {
  businessName: "",
  category: "",
  description: "",
  experience: "",
  location: "",
  price: "",
  availability: "Mon - Sat, 9 AM - 6 PM",
};

// initialValues is given when editing an existing profile
function ProviderProfileForm({ initialValues, onSubmit, submitLabel = "Save profile", onCancel }) {
  const startValues = initialValues
    ? {
        businessName: initialValues.businessName,
        category: initialValues.category,
        description: initialValues.description,
        experience: String(initialValues.experience),
        location: initialValues.location,
        price: String(initialValues.price),
        availability: initialValues.availability || emptyValues.availability,
      }
    : emptyValues;

  const [formData, setFormData] = useState(startValues);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};
    const experience = Number(formData.experience);
    const price = Number(formData.price);

    if (formData.businessName.trim().length < 3) {
      newErrors.businessName = "Business name must be at least 3 characters";
    }
    if (!formData.category) {
      newErrors.category = "Please choose your category";
    }
    if (formData.description.trim().length < 20) {
      newErrors.description = "Please describe your work in at least 20 characters";
    }
    if (formData.experience === "" || experience < 0 || experience > 60) {
      newErrors.experience = "Enter experience between 0 and 60 years";
    }
    if (formData.location.trim().length < 3) {
      newErrors.location = "Please enter your area and city";
    }
    if (formData.price === "" || price <= 0) {
      newErrors.price = "Enter a starting price greater than 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    try {
      setSaving(true);
      await onSubmit({
        businessName: formData.businessName.trim(),
        category: formData.category,
        description: formData.description.trim(),
        experience: Number(formData.experience),
        location: formData.location.trim(),
        price: Number(formData.price),
        availability: formData.availability.trim(),
      });
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Could not save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="pf-form" onSubmit={handleSubmit} noValidate>
      {serverError && <div className="pf-message">{serverError}</div>}

      <div className="pf-row">
        <div className="pf-group">
          <label htmlFor="businessName">Business name</label>
          <input
            id="businessName"
            name="businessName"
            type="text"
            placeholder="e.g. Sharma Electricals"
            value={formData.businessName}
            onChange={handleChange}
            className={errors.businessName ? "has-error" : ""}
          />
          {errors.businessName && <span className="pf-error">{errors.businessName}</span>}
        </div>

        <div className="pf-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={errors.category ? "has-error" : ""}
          >
            <option value="">Select category</option>
            {categoryList.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          {errors.category && <span className="pf-error">{errors.category}</span>}
        </div>
      </div>

      <div className="pf-group">
        <label htmlFor="description">About your work</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          placeholder="Tell customers what you do, your experience and how you work"
          value={formData.description}
          onChange={handleChange}
          className={errors.description ? "has-error" : ""}
        />
        {errors.description && <span className="pf-error">{errors.description}</span>}
      </div>

      <div className="pf-row">
        <div className="pf-group">
          <label htmlFor="experience">Experience (years)</label>
          <input
            id="experience"
            name="experience"
            type="number"
            min="0"
            max="60"
            value={formData.experience}
            onChange={handleChange}
            className={errors.experience ? "has-error" : ""}
          />
          {errors.experience && <span className="pf-error">{errors.experience}</span>}
        </div>

        <div className="pf-group">
          <label htmlFor="price">Starting price (₹)</label>
          <input
            id="price"
            name="price"
            type="number"
            min="1"
            value={formData.price}
            onChange={handleChange}
            className={errors.price ? "has-error" : ""}
          />
          {errors.price && <span className="pf-error">{errors.price}</span>}
        </div>
      </div>

      <div className="pf-row">
        <div className="pf-group">
          <label htmlFor="location">Area and city</label>
          <input
            id="location"
            name="location"
            type="text"
            placeholder="e.g. Napier Town, Jabalpur"
            value={formData.location}
            onChange={handleChange}
            className={errors.location ? "has-error" : ""}
          />
          {errors.location && <span className="pf-error">{errors.location}</span>}
        </div>

        <div className="pf-group">
          <label htmlFor="availability">Availability</label>
          <input
            id="availability"
            name="availability"
            type="text"
            placeholder="e.g. Mon - Sat, 9 AM - 6 PM"
            value={formData.availability}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="pf-actions">
        <button type="submit" className="pf-button primary" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="pf-button" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ProviderProfileForm;