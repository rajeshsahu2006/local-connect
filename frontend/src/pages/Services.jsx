import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";
import api from "../services/api";
import SearchBar from "../components/SearchBar";
import ProviderCard from "../components/ProviderCard";
import Loading from "../components/Loading";
import { categoryList } from "../utils/categoryIcons";
import "./Services.css";

function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState("rating");
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const searchText = searchParams.get("search") || "";
  const locationText = searchParams.get("location") || "";
  const selectedCategory = searchParams.get("category") || "";

  // Fetch providers from the backend whenever a filter changes
  useEffect(() => {
    let ignore = false;

    const loadProviders = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const response = await api.get("/providers", {
          params: {
            search: searchText,
            location: locationText,
            category: selectedCategory,
            sort: sortBy,
          },
        });
        if (!ignore) setProviders(response.data.providers);
      } catch (error) {
        if (!ignore) {
          setLoadError(
            error.response?.data?.message || "Could not load providers. Please try again."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadProviders();

    return () => {
      ignore = true;
    };
  }, [searchText, locationText, selectedCategory, sortBy]);

  // Update the URL so that filters can be shared and the back button works
  const updateFilters = (changes) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    setSearchParams(params);
  };

  const handleSearch = (query, location) => {
    updateFilters({ search: query, location: location });
  };

  const clearFilters = () => setSearchParams({});

  const hasFilters = searchText || locationText || selectedCategory;

  return (
    <div className="services-page">
      <section className="services-header">
        <h1>Find local professionals</h1>
        <p>Compare prices and ratings, then book the one that suits you.</p>
        <SearchBar
          key={`${searchText}-${locationText}`}
          onSearch={handleSearch}
          initialQuery={searchText}
          initialLocation={locationText}
        />
      </section>

      <section className="services-body">
        <div className="category-chips">
          <button
            className={!selectedCategory ? "chip active" : "chip"}
            onClick={() => updateFilters({ category: "" })}
          >
            All
          </button>
          {categoryList.map((category) => (
            <button
              key={category}
              className={selectedCategory === category ? "chip active" : "chip"}
              onClick={() => updateFilters({ category: category })}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="services-toolbar">
          <p>
            {!loading && !loadError && (
              <>
                <strong>{providers.length}</strong>{" "}
                {providers.length === 1 ? "provider" : "providers"} found
              </>
            )}
          </p>

          <div className="toolbar-right">
            {hasFilters && (
              <button className="clear-button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort providers"
            >
              <option value="rating">Highest rated</option>
              <option value="priceLow">Price: low to high</option>
              <option value="priceHigh">Price: high to low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <Loading text="Finding providers..." />
        ) : loadError ? (
          <div className="empty-state">
            <SearchX size={48} />
            <h3>Something went wrong</h3>
            <p>{loadError}</p>
          </div>
        ) : providers.length > 0 ? (
          <div className="providers-grid">
            {providers.map((provider) => (
              <ProviderCard key={provider._id} provider={provider} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <SearchX size={48} />
            <h3>No providers found</h3>
            <p>Try a different search word, area or category.</p>
            <button className="clear-button" onClick={clearFilters}>
              Show all providers
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default Services;