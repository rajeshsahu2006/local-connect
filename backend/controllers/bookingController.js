const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const Service = require("../models/Service");
const asyncHandler = require("../utils/asyncHandler");
const { BOOKING_STATUSES, TIME_SLOTS } = require("../config/constants");

// Which status changes each role is allowed to make
const PROVIDER_TRANSITIONS = {
  pending: ["accepted", "rejected"],
  accepted: ["completed", "cancelled"],
};

const CUSTOMER_TRANSITIONS = {
  pending: ["cancelled"],
  accepted: ["cancelled"],
};

// Today's date as YYYY-MM-DD (server local time)
const getTodayDate = () => new Date().toLocaleDateString("en-CA");

// The shape of a booking sent to the frontend.
// "provider" is included only when the provider was loaded (customer view),
// "customer" only when the customer was loaded (provider view).
const formatBooking = (booking) => {
  const result = {
    _id: booking._id,
    status: booking.status,
    serviceName: booking.serviceName,
    price: booking.price,
    bookingDate: booking.bookingDate,
    bookingTime: booking.bookingTime,
    address: booking.address,
    description: booking.description,
    createdAt: booking.createdAt,
  };

  if (booking.providerId && booking.providerId.businessName) {
    result.provider = {
      _id: booking.providerId._id,
      businessName: booking.providerId.businessName,
      category: booking.providerId.category,
      location: booking.providerId.location,
    };
  }

  if (booking.customerId && booking.customerId.name) {
    result.customer = {
      _id: booking.customerId._id,
      name: booking.customerId.name,
      phone: booking.customerId.phone,
    };
  }

  return result;
};

// Changes the status only if the role is allowed to make that change
const applyStatusChange = (booking, newStatus, allowedTransitions, res) => {
  const allowedNext = allowedTransitions[booking.status] || [];

  if (!allowedNext.includes(newStatus)) {
    res.status(400);
    throw new Error(`A ${booking.status} booking cannot be changed to ${newStatus}`);
  }

  booking.status = newStatus;
};

// Finds a booking that belongs to the logged-in provider, or stops with a 404
const findProviderBooking = async (req, res) => {
  const provider = await Provider.findOne({ userId: req.user._id });
  if (!provider) {
    res.status(404);
    throw new Error("Provider profile not found. Please create your profile first.");
  }

  // Searching by both id and providerId means a provider can never touch someone else's booking
  const booking = await Booking.findOne({ _id: req.params.id, providerId: provider._id });
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }

  return booking;
};

// ================= CUSTOMER =================

// POST /api/bookings
const createBooking = asyncHandler(async (req, res) => {
  const { providerId, serviceId, bookingDate, bookingTime, address, description } = req.body;

  const requiredAreText = [providerId, serviceId, bookingDate, bookingTime, address].every(
    (value) => typeof value === "string" && value.trim()
  );
  if (!requiredAreText) {
    res.status(400);
    throw new Error("Please fill in all the booking details");
  }
  if (description !== undefined && typeof description !== "string") {
    res.status(400);
    throw new Error("Description must be text");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate) || Number.isNaN(Date.parse(bookingDate))) {
    res.status(400);
    throw new Error("Please choose a valid date");
  }
  if (bookingDate < getTodayDate()) {
    res.status(400);
    throw new Error("Booking date cannot be in the past");
  }
  if (!TIME_SLOTS.includes(bookingTime)) {
    res.status(400);
    throw new Error("Please choose a valid time slot");
  }

  const provider = await Provider.findById(providerId);
  if (!provider) {
    res.status(404);
    throw new Error("Provider not found");
  }

  // The service must really belong to this provider
  const service = await Service.findOne({ _id: serviceId, providerId: provider._id });
  if (!service) {
    res.status(404);
    throw new Error("This service is not offered by the selected provider");
  }

  const date = new Date(bookingDate); // stored as midnight UTC of that day

  const slotTaken = await Booking.findOne({
    providerId: provider._id,
    bookingDate: date,
    bookingTime,
    status: "accepted",
  });
  if (slotTaken) {
    res.status(409);
    throw new Error("The provider is already booked at this time. Please choose another time.");
  }

  const duplicate = await Booking.findOne({
    customerId: req.user._id,
    providerId: provider._id,
    bookingDate: date,
    bookingTime,
    status: { $in: ["pending", "accepted"] },
  });
  if (duplicate) {
    res.status(409);
    throw new Error("You already have a booking with this provider at this time");
  }

  const booking = await Booking.create({
    customerId: req.user._id,
    providerId: provider._id,
    serviceId: service._id,
    serviceName: service.serviceName,
    price: service.price,
    bookingDate: date,
    bookingTime,
    address,
    description: description || "",
  });

  res.status(201).json({ booking: formatBooking(booking) });
});

// GET /api/bookings/my
const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ customerId: req.user._id })
    .populate("providerId", "businessName category location")
    .sort({ createdAt: -1 });

  res.json({ bookings: bookings.map(formatBooking) });
});

// PATCH /api/bookings/:id/cancel
const cancelBooking = asyncHandler(async (req, res) => {
  // Searching by both id and customerId means a customer can only cancel their own booking
  const booking = await Booking.findOne({ _id: req.params.id, customerId: req.user._id });
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }

  applyStatusChange(booking, "cancelled", CUSTOMER_TRANSITIONS, res);
  await booking.save();

  res.json({ booking: formatBooking(booking) });
});

// ================= PROVIDER =================

// GET /api/bookings/requests
const getProviderRequests = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({ userId: req.user._id });
  if (!provider) {
    res.status(404);
    throw new Error("Provider profile not found. Please create your profile first.");
  }

  const bookings = await Booking.find({ providerId: provider._id })
    .populate("customerId", "name phone")
    .sort({ createdAt: -1 });

  res.json({ bookings: bookings.map(formatBooking) });
});

// PATCH /api/bookings/:id/accept
const acceptBooking = asyncHandler(async (req, res) => {
  const booking = await findProviderBooking(req, res);

  applyStatusChange(booking, "accepted", PROVIDER_TRANSITIONS, res);

  // A provider cannot accept two bookings for the same date and time
  const slotTaken = await Booking.findOne({
    _id: { $ne: booking._id },
    providerId: booking.providerId,
    bookingDate: booking.bookingDate,
    bookingTime: booking.bookingTime,
    status: "accepted",
  });
  if (slotTaken) {
    res.status(409);
    throw new Error("You already have an accepted booking at this date and time");
  }

  await booking.save();
  res.json({ booking: formatBooking(booking) });
});

// PATCH /api/bookings/:id/reject
const rejectBooking = asyncHandler(async (req, res) => {
  const booking = await findProviderBooking(req, res);

  applyStatusChange(booking, "rejected", PROVIDER_TRANSITIONS, res);
  await booking.save();

  res.json({ booking: formatBooking(booking) });
});

// PATCH /api/bookings/:id/status   body: { "status": "completed" } or { "status": "cancelled" }
const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (typeof status !== "string" || !BOOKING_STATUSES.includes(status)) {
    res.status(400);
    throw new Error("Please provide a valid status");
  }
  if (!["completed", "cancelled"].includes(status)) {
    res.status(400);
    throw new Error("Status must be completed or cancelled. Use the accept and reject options for new requests.");
  }

  const booking = await findProviderBooking(req, res);

  applyStatusChange(booking, status, PROVIDER_TRANSITIONS, res);
  await booking.save();

  res.json({ booking: formatBooking(booking) });
});

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  getProviderRequests,
  acceptBooking,
  rejectBooking,
  updateBookingStatus,
};