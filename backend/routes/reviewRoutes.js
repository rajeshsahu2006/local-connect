const express = require("express");
const { createReview, getMyReviews } = require("../controllers/reviewController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const customerOnly = [protect, authorize("customer")];

router.post("/", customerOnly, createReview);
router.get("/my", customerOnly, getMyReviews);

module.exports = router;