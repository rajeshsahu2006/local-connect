const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");

// Only these fields are ever sent back to the frontend (never the password)
const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  createdAt: user.createdAt,
});

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;

  // Basic input checks (the model checks format rules like email and phone)
  const allValuesAreText = [name, email, phone, password].every(
    (value) => typeof value === "string"
  );
  if (!allValuesAreText || !name.trim() || !email.trim() || !phone.trim() || !password) {
    res.status(400);
    throw new Error("Please fill in name, email, phone and password");
  }

  // Nobody can register as anything except these two roles
  const finalRole = role || "customer";
  if (!["customer", "provider"].includes(finalRole)) {
    res.status(400);
    throw new Error("Role must be either customer or provider");
  }

  const emailExists = await User.findOne({ email: email.toLowerCase().trim() });
  if (emailExists) {
    res.status(409);
    throw new Error("An account with this email already exists");
  }

  // The password is hashed automatically inside the User model before saving
  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: finalRole,
  });

  res.status(201).json({
    user: formatUser(user),
    token: generateToken(user._id),
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    res.status(400);
    throw new Error("Please enter your email and password");
  }

  // The password field is hidden by default, so we ask for it with select("+password")
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

  // Same message for "no such email" and "wrong password" so attackers learn nothing
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.json({
    user: formatUser(user),
    token: generateToken(user._id),
  });
});

// GET /api/auth/me  (needs a valid token)
const getMe = asyncHandler(async (req, res) => {
  res.json({ user: formatUser(req.user) });
});

module.exports = { register, login, getMe };