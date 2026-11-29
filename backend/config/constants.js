// Service categories used across the whole project
const CATEGORIES = [
  "Electrician",
  "Plumber",
  "Carpenter",
  "Mechanic",
  "Painter",
  "Cleaning",
  "AC Repair",
  "Home Repair",
];

const BOOKING_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "completed",
  "cancelled",
];

// Same time slots that the booking form shows
const TIME_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
];

module.exports = { CATEGORIES, BOOKING_STATUSES, TIME_SLOTS };