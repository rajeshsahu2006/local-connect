const mongoose = require("mongoose");
const { CATEGORIES } = require("../config/constants");

const serviceSchema = new mongoose.Schema(
  {
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
    },
    serviceName: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
      minlength: [3, "Service name must be at least 3 characters"],
      maxlength: [80, "Service name cannot be longer than 80 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: { values: CATEGORIES, message: "{VALUE} is not a valid category" },
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [300, "Description cannot be longer than 300 characters"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be greater than 0"],
    },
  },
  { timestamps: true }
);

serviceSchema.index({ providerId: 1 });
serviceSchema.index({ category: 1 });
serviceSchema.index({ serviceName: "text", description: "text" });

module.exports = mongoose.model("Service", serviceSchema);