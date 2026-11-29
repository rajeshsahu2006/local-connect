import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";
import SearchBar from "../components/SearchBar";
import ProviderCard from "../components/ProviderCard";
import { categoryList } from "../utils/categoryIcons";
import { sampleProviders } from "../utils/sampleData";
import "./Services.css";

function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState("rating");

  const searchText = searchParams.get("search") || "";
  const locationText = searchParams.get("location") || "";
  const selectedCategory = searchParams.get("category") || "";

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

  const visibleProviders = useMemo(() => {
    const query = searchText.toLowerCase();
    const area = locationText.toLowerCase();

    const filtered = sampleProviders.filter((provider) => {
      const matchesCategory =
        !selectedCategory || provider.category === selectedCategory;

      const matchesLocation =
        !area || provider.location.toLowerCase().includes(area);

      const matchesSearch =
        !query ||
        provider.businessName.toLowerCase().includes(query) ||
        provider.category.toLowerCase().includes(query) ||
        provider.description.toLowerCase().includes(query) ||
        provider.services.some((service) =>
          service.serviceName.toLowerCase().includes(query)
        );

      return matchesCategory && matchesLocation && matchesSearch;
    });

    const sorted = [...filtered];
    if (sortBy === "rating") {
      sorted.sort((a, b) => b.averageRating - a.averageRating);
    } else if (sortBy === "priceLow") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "priceHigh") {
      sorted.sort((a, b) => b.price - a.price);
    }
    return sorted;
  }, [searchText, locationText, selectedCategory, sortBy]);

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
            <strong>{visibleProviders.length}</strong>{" "}
            {visibleProviders.length === 1 ? "provider" : "providers"} found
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

        {visibleProviders.length > 0 ? (
          <div className="providers-grid">
            {visibleProviders.map((provider) => (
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