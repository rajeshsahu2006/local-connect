const express = require("express");
const {
  getProviders,
  getProviderById,
  getProviderReviews,
  createProviderProfile,
  getMyProfile,
  updateMyProfile,
  addService,
  updateService,
  deleteService,
} = require("../controllers/providerController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Only logged-in users with the provider role can use these
const providerOnly = [protect, authorize("provider")];

// ----- Public -----
router.get("/", getProviders);

// ----- Provider only (these must come before "/:id") -----
router.post("/", providerOnly, createProviderProfile);
router.get("/me", providerOnly, getMyProfile);
router.put("/me", providerOnly, updateMyProfile);
router.post("/me/services", providerOnly, addService);
router.put("/me/services/:serviceId", providerOnly, updateService);
router.delete("/me/services/:serviceId", providerOnly, deleteService);

// ----- Public -----
router.get("/:id", getProviderById);
router.get("/:id/reviews", getProviderReviews);

module.exports = router;