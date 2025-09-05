require('dotenv').config(); // Load .env file for environment variables

const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// Enable CORS for all routes
app.use(cors()); 

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Use environment variables for sensitive data
const apiKey = process.env.API_KEY; // For TomTom API
const googleApiKey = process.env.GOOGLE_API_KEY; // For Google Custom Search API
const overpassUrl = 'http://overpass-api.de/api/interpreter';

// Helper functions

// Convert location to latitude and longitude
async function convertLocationToCoordinates(location) {
    const baseUrl = "https://api.tomtom.com";
    const version = "2";
    const ext = "json";
    const endpoint = `${baseUrl}/search/${version}/geocode/${location}.${ext}`;

    try {
        const response = await axios.get(endpoint, { params: { key: apiKey, limit: 1 } });
        const data = response.data;

        if (data.results && data.results.length > 0) {
            const { lat, lon } = data.results[0].position;
            return { lat, lon };
        } else {
            console.log("Coordinates not found.");
            return null;
        }
    } catch (error) {
        console.log('Error fetching coordinates:', error);
        return null;
    }
}

// Calculate the distance between two geographical points in meters using the Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in meters
}

// Find nearest places based on coordinates
async function findNearestPlaces(lat, lon, placeType) {
    const placeTypes = {
        "hospital": "hospital",
        "educational institution": "school"
    };
    const radius = 5000;
    const maxRadius = 50000;
    let allPlaces = [];

    for (let r = radius; r <= maxRadius; r += 5000) {
        const overpassQuery = `[out:json]; node["amenity"="${placeTypes[placeType]}"](around:${r},${lat},${lon}); out body;`;

        try {
            const response = await axios.get(overpassUrl, { params: { data: overpassQuery } });
            const data = response.data;
            const places = data.elements.map(element => ({
                name: element.tags.name || 'N/A',
                address: element.tags['addr:full'] || 'N/A',
                latitude: element.lat,
                longitude: element.lon
            }));

            allPlaces = allPlaces.concat(places);

            if (allPlaces.length >= 10) {
                return allPlaces.slice(0, 10);
            }
        } catch (error) {
            console.log('Error fetching places:', error);
            return null;
        }
    }

    return allPlaces;
}

// Fetch rating and reviews from Justdial using Google Custom Search API
async function ratingScrapper(placeName) {
    const cseId = process.env.CSE_ID; // Google Custom Search Engine ID
    const query = `${placeName} justdial ratings`;
    const url = `https://www.googleapis.com/customsearch/v1?q=${query}&key=${googleApiKey}&cx=${cseId}`;

    try {
        const response = await axios.get(url);
        const data = response.data;
        const searchResults = (data.items || []).slice(0, 3);
        const ratingPattern = /Rated\s+(\d+(\.\d+)?)/;
        const numberPattern = /(\d+)\s+Customer Reviews/;

        for (const result of searchResults) {
            const snippet = result.snippet;

            const ratingMatch = snippet.match(ratingPattern);
            const numberMatch = snippet.match(numberPattern);

            if (ratingMatch && numberMatch) {
                return { rating: parseFloat(ratingMatch[1]), reviews: parseInt(numberMatch[1]) };
            }
        }

        console.log("No valid ratings found.");
        return { rating: 'N/A', reviews: 'N/A' }; // Return 'N/A' if no rating is found
    } catch (error) {
        console.log('Error fetching ratings:', error);
        return { rating: 'N/A', reviews: 'N/A' }; // Return 'N/A' if error occurs
    }
}

// Convert coordinates to address using TomTom API
async function convertCoordsToAddress(lat, lon) {
    const baseUrl = "https://api.tomtom.com";
    const version = "2";
    const position = `${lat},${lon}`;
    const ext = "json";
    const endpoint = `${baseUrl}/search/${version}/reverseGeocode/${position}.${ext}`;

    try {
        const response = await axios.get(endpoint, { params: { key: apiKey, language: 'en-US', radius: 1000 } });
        const data = response.data;

        if (data.addresses && data.addresses.length > 0) {
            const address = data.addresses[0].address.freeformAddress;
            return address || 'Address not found';
        } else {
            return 'Address not found';
        }
    } catch (error) {
        console.log('Error fetching address:', error);
        return 'Address not found';
    }
}

// Routes
app.post('/', async (req, res) => {
    const userLocation = req.body.location;
    const placeType = req.body.choice === '1' ? 'hospital' : 'educational institution';
    const placeTypePlural = req.body.choice === '1' ? 'Hospitals' : 'Educational Institutions';
    const minRating = parseFloat(req.body.minRating); // Get min rating from the request
  
    if (!userLocation) {
      return res.send("No location provided.");
    }

    let lat, lon;
    
    // Check if the location is a set of coordinates (e.g. "8.5458944, 76.9654784")
    const coordsPattern = /^([-+]?\d{1,2}\.\d+),\s*([-+]?\d{1,3}\.\d+)$/;
    const match = userLocation.match(coordsPattern);

    if (match) {
        lat = parseFloat(match[1]);
        lon = parseFloat(match[2]);
    } else {
        // If it's not coordinates, perform geocoding
        const locationData = await convertLocationToCoordinates(userLocation);
        if (!locationData) {
            return res.send("Failed to fetch coordinates.");
        }
        lat = locationData.lat;
        lon = locationData.lon;
    }

    const places = await findNearestPlaces(lat, lon, placeType);
    if (!places) {
        return res.send(`No ${placeTypePlural} found.`);
    }
  
    const results = [];
    for (const place of places) {
        const { name, latitude, longitude, address } = place;
        const { rating, reviews } = await ratingScrapper(name);
        const placeAddress = address === 'N/A' ? await convertCoordsToAddress(latitude, longitude) : address;

        // Include place even if rating is 'N/A' or lower than the min rating
        if (rating === 'N/A' || rating >= minRating) {
            results.push({
                name,
                address: placeAddress,
                rating,
                reviews,
                distance: calculateDistance(lat, lon, latitude, longitude) // Add distance to results
            });
        }
    }

    // Sort results by distance (nearest first)
    results.sort((a, b) => a.distance - b.distance);

    res.json({ location: userLocation, results, placeType: placeTypePlural });
});

// Start server on port 3000
app.listen(3000, () => {
    console.log('Server running on port 3000');
});
