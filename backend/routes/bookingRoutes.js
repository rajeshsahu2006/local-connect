const express = require("express");
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getProviderRequests,
  acceptBooking,
  rejectBooking,
  updateBookingStatus,
} = require("../controllers/bookingController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const customerOnly = [protect, authorize("customer")];
const providerOnly = [protect, authorize("provider")];

// ----- Customer -----
router.post("/", customerOnly, createBooking);
router.get("/my", customerOnly, getMyBookings);
router.patch("/:id/cancel", customerOnly, cancelBooking);

// ----- Provider -----
router.get("/requests", providerOnly, getProviderRequests);
router.patch("/:id/accept", providerOnly, acceptBooking);
router.patch("/:id/reject", providerOnly, rejectBooking);
router.patch("/:id/status", providerOnly, updateBookingStatus);

module.exports = router;