const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

// Load the values from the .env file (must run before using process.env)
dotenv.config();

const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const providerRoutes = require("./routes/providerRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

// Loading the models creates their collections and indexes in MongoDB
require("./models");

const app = express();

// ===== Middleware =====
// Allow only our React app to call this API
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Lets the server read JSON sent in request bodies
app.use(express.json());

// ===== Test routes =====
app.get("/", (req, res) => {
  res.send("Local Connect API is running");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Local Connect backend is working",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    time: new Date().toISOString(),
  });
});



// ===== API routes =====
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
// reviews routes will be added in a later phase

// ===== Error handling (must stay at the bottom) =====
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to the database first, then start listening
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});