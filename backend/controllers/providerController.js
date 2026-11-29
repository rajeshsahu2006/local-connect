const Provider = require("../models/Provider");
const Service = require("../models/Service");
const Review = require("../models/Review");
const asyncHandler = require("../utils/asyncHandler");
const escapeRegex = require("../utils/escapeRegex");
const { CATEGORIES } = require("../config/constants");

// Only these fields can be set by the provider.
// (userId, averageRating and reviewCount can never be changed from outside.)
const PROVIDER_FIELDS = [
  "businessName",
  "category",
  "description",
  "experience",
  "location",
  "price",
  "availability",
  "profileImage",
];

const SERVICE_FIELDS = ["serviceName", "description", "price"];

const pickFields = (body, allowedFields) => {
  const data = {};
  allowedFields.forEach((field) => {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  });
  return data;
};

const getSortOption = (sort) => {
  if (sort === "priceLow") return { price: 1 };
  if (sort === "priceHigh") return { price: -1 };
  return { averageRating: -1, reviewCount: -1 }; // default: highest rated first
};

// Finds the provider profile of the logged-in user, or stops with a 404
const getOwnProvider = async (req, res) => {
  const provider = await Provider.findOne({ userId: req.user._id });
  if (!provider) {
    res.status(404);
    throw new Error("Provider profile not found. Please create your profile first.");
  }
  return provider;
};

// ================= PUBLIC =================

// GET /api/providers?search=&category=&location=&sort=rating|priceLow|priceHigh&limit=
const getProviders = asyncHandler(async (req, res) => {
  const { search, category, location, sort, limit } = req.query;
  const filter = {};

  if (category) {
    if (!CATEGORIES.includes(category)) {
      res.status(400);
      throw new Error("Invalid category");
    }
    filter.category = category;
  }

  if (typeof location === "string" && location.trim()) {
    filter.location = new RegExp(escapeRegex(location.trim()), "i");
  }

  if (typeof search === "string" && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");

    // Also find providers whose service names match (e.g. "fan" finds an electrician)
    const providerIdsFromServices = await Service.find({ serviceName: pattern }).distinct("providerId");

    filter.$or = [
      { businessName: pattern },
      { category: pattern },
      { description: pattern },
      { _id: { $in: providerIdsFromServices } },
    ];
  }

  const maxResults = Math.min(Number(limit) || 50, 100);

  const providers = await Provider.find(filter)
    .sort(getSortOption(sort))
    .limit(maxResults);

  res.json({ providers });
});

// GET /api/providers/:id
const getProviderById = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id);
  if (!provider) {
    res.status(404);
    throw new Error("Provider not found");
  }

  const services = await Service.find({ providerId: provider._id }).sort({ createdAt: 1 });

  res.json({ provider: { ...provider.toObject(), services } });
});

// GET /api/providers/:id/reviews
const getProviderReviews = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id);
  if (!provider) {
    res.status(404);
    throw new Error("Provider not found");
  }

  const reviews = await Review.find({ providerId: provider._id })
    .populate("customerId", "name")
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    reviews: reviews.map((review) => ({
      _id: review._id,
      customerName: review.customerId ? review.customerId.name : "Customer",
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    })),
  });
});

// ================= PROVIDER ONLY =================

// POST /api/providers  (create my profile)
const createProviderProfile = asyncHandler(async (req, res) => {
  const existingProfile = await Provider.findOne({ userId: req.user._id });
  if (existingProfile) {
    res.status(409);
    throw new Error("You have already created your provider profile");
  }

  const provider = await Provider.create({
    ...pickFields(req.body, PROVIDER_FIELDS),
    userId: req.user._id,
  });

  res.status(201).json({ provider: { ...provider.toObject(), services: [] } });
});

// GET /api/providers/me
const getMyProfile = asyncHandler(async (req, res) => {
  const provider = await getOwnProvider(req, res);
  const services = await Service.find({ providerId: provider._id }).sort({ createdAt: 1 });

  res.json({ provider: { ...provider.toObject(), services } });
});

// PUT /api/providers/me
const updateMyProfile = asyncHandler(async (req, res) => {
  const provider = await getOwnProvider(req, res);
  const oldCategory = provider.category;

  Object.assign(provider, pickFields(req.body, PROVIDER_FIELDS));
  await provider.save();

  // Keep the category of all services in sync with the provider's category
  if (provider.category !== oldCategory) {
    await Service.updateMany({ providerId: provider._id }, { category: provider.category });
  }

  const services = await Service.find({ providerId: provider._id }).sort({ createdAt: 1 });
  res.json({ provider: { ...provider.toObject(), services } });
});

// POST /api/providers/me/services
const addService = asyncHandler(async (req, res) => {
  const provider = await getOwnProvider(req, res);

  const service = await Service.create({
    ...pickFields(req.body, SERVICE_FIELDS),
    providerId: provider._id,
    category: provider.category,
  });

  res.status(201).json({ service });
});

// PUT /api/providers/me/services/:serviceId
const updateService = asyncHandler(async (req, res) => {
  const provider = await getOwnProvider(req, res);

  // Searching by both id and providerId makes sure it is really this provider's service
  const service = await Service.findOne({
    _id: req.params.serviceId,
    providerId: provider._id,
  });
  if (!service) {
    res.status(404);
    throw new Error("Service not found");
  }

  Object.assign(service, pickFields(req.body, SERVICE_FIELDS));
  await service.save();

  res.json({ service });
});

// DELETE /api/providers/me/services/:serviceId
const deleteService = asyncHandler(async (req, res) => {
  const provider = await getOwnProvider(req, res);

  const service = await Service.findOneAndDelete({
    _id: req.params.serviceId,
    providerId: provider._id,
  });
  if (!service) {
    res.status(404);
    throw new Error("Service not found");
  }

  res.json({ message: "Service removed" });
});

module.exports = {
  getProviders,
  getProviderById,
  getProviderReviews,
  createProviderProfile,
  getMyProfile,
  updateMyProfile,
  addService,
  updateService,
  deleteService,
};