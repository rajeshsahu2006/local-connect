const Service = require("../models/Service");
const asyncHandler = require("../utils/asyncHandler");
const escapeRegex = require("../utils/escapeRegex");
const { CATEGORIES } = require("../config/constants");

// GET /api/services?search=fan&category=Electrician&limit=6
const getServices = asyncHandler(async (req, res) => {
  const { search, category, limit } = req.query;
  const filter = {};

  if (category) {
    if (!CATEGORIES.includes(category)) {
      res.status(400);
      throw new Error("Invalid category");
    }
    filter.category = category;
  }

  if (typeof search === "string" && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [
      { serviceName: pattern },
      { description: pattern },
      { category: pattern },
    ];
  }

  const maxResults = Math.min(Number(limit) || 50, 100);

  const services = await Service.find(filter)
    .populate("providerId", "businessName location averageRating reviewCount")
    .sort({ createdAt: -1 })
    .limit(maxResults);

  res.json({ services });
});

// GET /api/services/:id
const getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id).populate(
    "providerId",
    "businessName location experience price averageRating reviewCount"
  );

  if (!service) {
    res.status(404);
    throw new Error("Service not found");
  }

  res.json({ service });
});

module.exports = { getServices, getServiceById };