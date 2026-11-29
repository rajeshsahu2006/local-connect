import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, CalendarCheck, Smile, ShieldCheck, Star } from "lucide-react";
import api from "../services/api";
import SearchBar from "../components/SearchBar";
import ServiceCard from "../components/ServiceCard";
import ProviderCard from "../components/ProviderCard";
import Loading from "../components/Loading";
import { categoryList, getCategoryIcon } from "../utils/categoryIcons";
import "./Home.css";

const howItWorksSteps = [
  { icon: Search, title: "Search a service", text: "Tell us what you need and where. Browse nearby professionals with prices and ratings." },
  { icon: CalendarCheck, title: "Book a time", text: "Pick a date and time that suits you and share your address and the problem." },
  { icon: Smile, title: "Get it done", text: "The provider arrives, fixes the problem, and you leave a review afterwards." },
];

const testimonials = [
  { name: "Anjali Mishra", city: "Jabalpur", text: "My AC stopped cooling on a Sunday and I found a technician within minutes. He came the same evening and fixed it." },
  { name: "Rohit Patel", city: "Jabalpur", text: "I liked that I could compare prices and ratings before booking. The electrician was on time and polite." },
  { name: "Sneha Jain", city: "Jabalpur", text: "Booking a cleaning service was simple, and the team did a really thorough job. I will use it again." },
];

function Home() {
  const navigate = useNavigate();
  const [popularServices, setPopularServices] = useState([]);
  const [featuredProviders, setFeaturedProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadHomeData = async () => {
      try {
        const [servicesResponse, providersResponse] = await Promise.all([
          api.get("/services", { params: { limit: 6 } }),
          api.get("/providers", { params: { sort: "rating", limit: 3 } }),
        ]);

        if (ignore) return;
        setPopularServices(servicesResponse.data.services);
        setFeaturedProviders(providersResponse.data.providers);
      } catch (error) {
        if (!ignore) {
          setLoadError("Could not load services right now. Please try again in a moment.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadHomeData();

    // Stops updating the page if the user leaves before the data arrives
    return () => {
      ignore = true;
    };
  }, []);

  const handleSearch = (query, location) => {
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (location) params.set("location", location);
    navigate(`/services?${params.toString()}`);
  };

  return (
    <div className="home">
      {/* ===== Hero ===== */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">
            <ShieldCheck size={16} />
            Trusted local professionals
          </span>
          <h1>Find the right expert for every job around your home</h1>
          <p>
            Electricians, plumbers, carpenters and more. Compare ratings and
            prices, then book in a few clicks.
          </p>
          <SearchBar onSearch={handleSearch} />
        </div>
      </section>

      {/* ===== Categories ===== */}
      <section className="home-section">
        <h2>Browse by category</h2>
        <p className="section-subtitle">Pick the kind of help you are looking for</p>
        <div className="category-grid">
          {categoryList.map((category) => {
            const Icon = getCategoryIcon(category);
            return (
              <Link
                key={category}
                to={`/services?category=${encodeURIComponent(category)}`}
                className="category-card"
              >
                <div className="category-icon">
                  <Icon size={26} />
                </div>
                <span>{category}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {loading ? (
        <Loading text="Loading services and providers..." />
      ) : loadError ? (
        <p className="section-subtitle" style={{ marginTop: "40px" }}>{loadError}</p>
      ) : (
        <>
          {/* ===== Popular services ===== */}
          <section className="home-section">
            <h2>Popular services</h2>
            <p className="section-subtitle">Most booked by people in your area</p>
            {popularServices.length === 0 ? (
              <p className="section-subtitle">No services have been added yet.</p>
            ) : (
              <div className="card-grid">
                {popularServices.map((service) => (
                  <ServiceCard key={service._id} service={service} />
                ))}
              </div>
            )}
          </section>

          {/* ===== Featured providers ===== */}
          <section className="home-section">
            <h2>Featured providers</h2>
            <p className="section-subtitle">Highly rated professionals you can rely on</p>
            {featuredProviders.length === 0 ? (
              <p className="section-subtitle">No providers have joined yet.</p>
            ) : (
              <div className="card-grid">
                {featuredProviders.map((provider) => (
                  <ProviderCard key={provider._id} provider={provider} />
                ))}
              </div>
            )}
            <div className="section-action">
              <Link to="/services" className="outline-button">View all providers</Link>
            </div>
          </section>
        </>
      )}

      {/* ===== How it works ===== */}
      <section className="home-section how-it-works">
        <h2>How it works</h2>
        <p className="section-subtitle">Three simple steps from problem to solution</p>
        <div className="steps-grid">
          {howItWorksSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div className="step-card" key={step.title}>
                <div className="step-number">{index + 1}</div>
                <Icon size={30} className="step-icon" />
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== Testimonials ===== */}
      <section className="home-section">
        <h2>What customers say</h2>
        <p className="section-subtitle">Real experiences from people who booked through Local Connect</p>
        <div className="card-grid">
          {testimonials.map((item) => (
            <div className="testimonial-card" key={item.name}>
              <div className="testimonial-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={16} fill="#f59e0b" color="#f59e0b" />
                ))}
              </div>
              <p>"{item.text}"</p>
              <div className="testimonial-author">
                <strong>{item.name}</strong>
                <span>{item.city}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Call to action ===== */}
      <section className="cta">
        <h2>Are you a skilled professional?</h2>
        <p>Join Local Connect, get booking requests from nearby customers and grow your business.</p>
        <Link to="/register" className="cta-button">Join as a provider</Link>
      </section>
    </div>
  );
}

export default Home;