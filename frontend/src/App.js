import React, { useState, useEffect } from 'react';
import './App.css'; // Styling applied from App.css
import LoginSignupPage from './components/LoginSignupPage';
import SearchForm from './components/SearchForm';
import ResultsList from './components/ResultsList';

const App = () => {
  const [results, setResults] = useState([]);
  const [placeType, setPlaceType] = useState('');
  const [location, setLocation] = useState(''); // Store location here
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Tracks login state
  const [minRating, setMinRating] = useState(0); // Add state for minimum rating if needed

  // Check for JWT token in localStorage to determine if user is logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);

  // Handle login action
  const handleLogin = () => {
    setIsLoggedIn(true); // Set logged-in state to true
  };

  // Fetch results from API based on location and choice
  const fetchResults = async (location, choice, minRating) => {
    try {
      const response = await fetch('http://localhost:3000/', {  // Ensure this port matches your server
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ location, choice, minRating }), // Send minRating, location, and choice to the backend
      });
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        setResults(data.results);
        setPlaceType(data.placeType);
        setLocation(data.location);
      } else {
        setResults([]);
        alert('No results found.');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('An error occurred. Please try again.');
    }
  };

  // Logout function to clear the JWT token and set isLoggedIn to false
  const handleLogout = () => {
    localStorage.removeItem('token'); // Remove the JWT token from localStorage
    setIsLoggedIn(false); // Set logged-in state to false
  };

  return (
    <div className="app">
      {isLoggedIn && (
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      )}

      {!isLoggedIn ? (
        // Show login/signup page if not logged in
        <LoginSignupPage onLogin={handleLogin} />
      ) : (
        <>
          <h1>Find Nearest Places</h1>
          <SearchForm onSearch={fetchResults} />
          <ResultsList results={results} placeType={placeType} location={location} />
        </>
      )}
    </div>
  );
};

export default App;
