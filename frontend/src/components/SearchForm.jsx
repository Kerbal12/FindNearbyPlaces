import React, { useState } from 'react';

const SearchForm = ({ onSearch }) => {
  const [location, setLocation] = useState('');
  const [choice, setChoice] = useState('1');
  const [minRating, setMinRating] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [autoDetect, setAutoDetect] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!location) {
      alert('Please enter a location.');
      return;
    }
    setLoading(true);
    setError(null);

    onSearch(location, choice, minRating)
      .then(() => {
        // Handle successful search
      })
      .catch((err) => {
        setError('Failed to fetch results. Please try again later.');
      })
      .finally(() => setLoading(false));
  };

  const handleAutoDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation(`${latitude}, ${longitude}`);
          setAutoDetect(true);
        },
        (error) => {
          setError('Unable to retrieve your location. Please enable location services.');
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
    }
  };

  const handleChoice = (choice) => {
    setChoice(choice);
  };

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="location">Enter your location:</label>
        <input
          type="text"
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          disabled={autoDetect}
          placeholder="Enter a city or address"
        />
      </div>

      <button
        type="button"
        className="auto-detect-btn"
        onClick={handleAutoDetectLocation}
        disabled={autoDetect}
      >
        {autoDetect ? 'Location Detected' : 'Auto Detect Location'}
      </button>

      <div className="form-group place-type-buttons">
        <div className="button-group">
          <button
            type="button"
            className={`place-type-btn ${choice === '1' ? 'active' : ''}`}
            onClick={() => handleChoice('1')}
          >
            Hospitals
          </button>
          <button
            type="button"
            className={`place-type-btn ${choice === '2' ? 'active' : ''}`}
            onClick={() => handleChoice('2')}
          >
            Schools
          </button>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="minRating">Minimum Rating:</label>
        <input
          type="number"
          id="minRating"
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          min="1"
          max="5"
          step="0.1"
          placeholder="Min rating"
        />
      </div>

      {error && <p className="error-message">{error}</p>}

      <button
        type="submit"
        className={`search-btn ${loading ? 'loading' : ''}`}
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="spinner"></span> Loading...
          </>
        ) : (
          'Search'
        )}
      </button>
    </form>
  );
};

export default SearchForm;
