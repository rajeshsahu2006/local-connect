const mongoose = require("mongoose");
const { CATEGORIES } = require("../config/constants");

const providerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // one provider profile per user
    },
    businessName: {
      type: String,
      required: [true, "Business name is required"],
      trim: true,
      maxlength: [80, "Business name cannot be longer than 80 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: { values: CATEGORIES, message: "{VALUE} is not a valid category" },
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [800, "Description cannot be longer than 800 characters"],
    },
    experience: {
      type: Number,
      required: [true, "Experience is required"],
      min: [0, "Experience cannot be negative"],
      max: [60, "Please enter a valid experience"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Starting price is required"],
      min: [1, "Price must be greater than 0"],
    },
    availability: {
      type: String,
      trim: true,
      default: "Mon - Sat, 9 AM - 6 PM",
    },
    profileImage: {
      type: String,
      default: "",
    },
    // Updated automatically when customers add reviews (Phase 11)
    averageRating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Speeds up filtering and searching on the Services page
providerSchema.index({ category: 1 });
providerSchema.index({ location: 1 });
providerSchema.index({ businessName: "text", description: "text" });

module.exports = mongoose.model("Provider", providerSchema);