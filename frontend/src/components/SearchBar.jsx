import { useState } from "react";
import { Search, MapPin } from "lucide-react";
import "./SearchBar.css";

function SearchBar({
  onSearch,
  initialQuery = "",
  initialLocation = "",
  showLocation = true,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(query.trim(), location.trim());
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-field">
        <Search size={20} />
        <input
          type="text"
          placeholder="What service do you need? (e.g. plumber)"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {showLocation && (
        <div className="search-field">
          <MapPin size={20} />
          <input
            type="text"
            placeholder="Your area or city"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
        </div>
      )}

      <button type="submit" className="search-button">
        Search
      </button>
    </form>
  );
}

export default SearchBar;