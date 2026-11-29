const mongoose = require("mongoose");
const { BOOKING_STATUSES } = require("../config/constants");

const bookingSchema = new mongoose.Schema(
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
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    // A copy of the service name and price at the time of booking.
    // Old bookings stay correct even if the provider edits or deletes the service later.
    serviceName: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    bookingDate: {
      type: Date,
      required: [true, "Booking date is required"],
    },
    bookingTime: {
      type: String,
      required: [true, "Booking time is required"],
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
      minlength: [10, "Please enter your full address"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Description cannot be longer than 500 characters"],
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "pending",
    },
  },
  { timestamps: true }
);

// Fast lookups for "my bookings" and "provider requests"
bookingSchema.index({ customerId: 1, createdAt: -1 });
bookingSchema.index({ providerId: 1, status: 1 });
// Used to check whether a provider is already booked at a date and time
bookingSchema.index({ providerId: 1, bookingDate: 1, bookingTime: 1 });

module.exports = mongoose.model("Booking", bookingSchema);