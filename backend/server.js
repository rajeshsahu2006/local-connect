const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// Load the values from the .env file
dotenv.config();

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
    time: new Date().toISOString(),
  });
});

// Real routes (auth, services, providers, bookings, reviews) will be added here in later phases

// ===== Error handling (must stay at the bottom) =====
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});