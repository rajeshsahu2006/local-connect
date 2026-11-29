import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SearchBar from "./components/SearchBar";
import ServiceCard from "./components/ServiceCard";
import ProviderCard from "./components/ProviderCard";
import Loading from "./components/Loading";
import ProtectedRoute from "./components/ProtectedRoute";

const sampleService = {
  serviceName: "Home Wiring and Repair",
  category: "Electrician",
  description: "Switchboard repair, wiring, fan and light fitting by trained electricians.",
  price: 299,
};

const sampleProvider = {
  _id: "123",
  businessName: "Sharma Electricals",
  category: "Electrician",
  location: "Napier Town, Jabalpur",
  experience: 8,
  price: 350,
  averageRating: 4.6,
  reviewCount: 24,
};

function TestPage() {
  const [searchResult, setSearchResult] = useState("");

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}>
      <h1 style={{ color: "#1d4ed8", textAlign: "center", marginBottom: "24px" }}>
        Phase 2 Component Test
      </h1>

      <SearchBar
        onSearch={(query, location) =>
          setSearchResult(`Searched for: "${query}" in "${location}"`)
        }
      />
      <p style={{ textAlign: "center", margin: "12px 0 30px" }}>{searchResult}</p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
        }}
      >
        <ServiceCard service={sampleService} />
        <ProviderCard provider={sampleProvider} />
      </div>

      <Loading text="Loading providers..." />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<TestPage />} />
              <Route path="/login" element={<h2 style={{ textAlign: "center", padding: "60px" }}>Login page (coming soon)</h2>} />
              <Route
                path="/customer-dashboard"
                element={
                  <ProtectedRoute>
                    <h2 style={{ textAlign: "center", padding: "60px" }}>Private page: you are logged in</h2>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;