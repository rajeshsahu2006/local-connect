import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Services from "./pages/Services";
import ProviderDetails from "./pages/ProviderDetails";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import CustomerDashboard from "./pages/CustomerDashboard";
import ProviderDashboard from "./pages/ProviderDashboard";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Every page below is shown inside the Layout (Navbar + Footer) */}
          <Route element={<Layout />}>
            {/* ===== Public pages ===== */}
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/providers/:id" element={<ProviderDetails />} />

            {/* ===== Only for visitors who are not logged in ===== */}
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <Login />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <Register />
                </PublicOnlyRoute>
              }
            />

            {/* ===== Customer-only pages ===== */}
            <Route
              element={
                <ProtectedRoute allowedRoles={["customer"]}>
                  <Outlet />
                </ProtectedRoute>
              }
            >
              <Route path="/booking/:providerId" element={<Booking />} />
              <Route path="/my-bookings" element={<MyBookings />} />
              <Route path="/customer-dashboard" element={<CustomerDashboard />} />
            </Route>

            {/* ===== Provider-only pages ===== */}
            <Route
              element={
                <ProtectedRoute allowedRoles={["provider"]}>
                  <Outlet />
                </ProtectedRoute>
              }
            >
              <Route path="/provider-dashboard" element={<ProviderDashboard />} />
            </Route>

            {/* ===== Any other URL ===== */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;