const Review = require("../models/Review");
const Provider = require("../models/Provider");
const Booking = require("../models/Booking");
const asyncHandler = require("../utils/asyncHandler");

// Recalculates the provider's average rating and review count from all of their reviews
const refreshProviderRating = async (providerId) => {
  const stats = await Review.aggregate([
    { $match: { providerId } },
    {
      $group: {
        _id: "$providerId",
        average: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats.length > 0 ? Math.round(stats[0].average * 10) / 10 : 0;
  const reviewCount = stats.length > 0 ? stats[0].count : 0;

  await Provider.findByIdAndUpdate(providerId, { averageRating, reviewCount });

  return { averageRating, reviewCount };
};

const formatReview = (review) => ({
  _id: review._id,
  providerId: review.providerId,
  rating: review.rating,
  comment: review.comment,
  createdAt: review.createdAt,
});

// POST /api/reviews   body: { providerId, rating, comment }
const createReview = asyncHandler(async (req, res) => {
  const { providerId, rating, comment } = req.body;

  if (typeof providerId !== "string" || !providerId.trim()) {
    res.status(400);
    throw new Error("Please choose the provider you want to review");
  }

  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error("Rating must be a whole number from 1 to 5");
  }

  if (comment !== undefined && typeof comment !== "string") {
    res.status(400);
    throw new Error("Comment must be text");
  }

  const provider = await Provider.findById(providerId);
  if (!provider) {
    res.status(404);
    throw new Error("Provider not found");
  }

  // Only customers who got a completed job from this provider can review
  const hasCompletedBooking = await Booking.exists({
    customerId: req.user._id,
    providerId: provider._id,
    status: "completed",
  });
  if (!hasCompletedBooking) {
    res.status(403);
    throw new Error("You can review a provider only after a completed booking");
  }

  const alreadyReviewed = await Review.exists({
    customerId: req.user._id,
    providerId: provider._id,
  });
  if (alreadyReviewed) {
    res.status(409);
    throw new Error("You have already reviewed this provider");
  }

  const review = await Review.create({
    customerId: req.user._id,
    providerId: provider._id,
    rating,
    comment: comment || "",
  });

  const updatedRating = await refreshProviderRating(provider._id);

  res.status(201).json({
    review: formatReview(review),
    provider: updatedRating,
  });
});

// GET /api/reviews/my   (the reviews written by the logged-in customer)
const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ customerId: req.user._id }).sort({ createdAt: -1 });

  res.json({ reviews: reviews.map(formatReview) });
});

module.exports = { createReview, getMyReviews };