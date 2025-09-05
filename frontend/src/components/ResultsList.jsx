import React, { useState } from 'react';

const ResultsList = ({ results, placeType, location }) => {
  const [selectedPlace, setSelectedPlace] = useState(null);

  const formatDistance = (distance) => {
    return distance ? (distance / 1000).toFixed(1) : 'N/A'; // Convert meters to kilometers, handle null/undefined
  };

  const handlePlaceClick = (placeName) => {
    setSelectedPlace(placeName); // Update selected place to trigger iframe display
  };

  // Helper function to determine if location is coordinates
  const isCoordinates = (location) => {
    const regex = /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/; // Regex to match coordinates (e.g., "8.5318699, 76.9700623")
    return regex.test(location);
  };

  return (
    <div className="results-container">
      {results.length > 0 ? (
        <>
          <h2 className="results-header">
            {isCoordinates(location)
              ? `${placeType} near your location:`
              : `${placeType} near ${location}:`}
          </h2>
          <div className="results-list">
            {results.map((place, index) => (
              <div className="result-card" key={index}>
                <h3 className="result-name">{place.name}</h3>
                <p className="result-address">
                  <strong>Address:</strong> {place.address || 'Address not available'}
                </p>
                <p className="result-rating">
                  <strong>Rating:</strong> {place.rating ? place.rating : 'N/A'}
                </p>
                <p className="result-reviews">
                  <strong>Reviews:</strong> {place.reviews ? place.reviews : 'N/A'}
                </p>
                <p className="result-distance">
                  <strong>Distance:</strong> {formatDistance(place.distance)} km
                </p>

                <a
                  className="result-link"
                  href={`https://www.google.com/maps/search/?q=${encodeURIComponent(place.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <button className="view-on-map-btn">View on Google Maps</button>
                </a>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="no-results-message">No results found.</p>
      )}
    </div>
  );
};

export default ResultsList;
