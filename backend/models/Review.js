const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot be more than 5"],
    },
    comment: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Comment cannot be longer than 500 characters"],
    },
  },
  { timestamps: true } // createdAt is added automatically
);

// A customer can review a provider only once
reviewSchema.index({ customerId: 1, providerId: 1 }, { unique: true });
reviewSchema.index({ providerId: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);