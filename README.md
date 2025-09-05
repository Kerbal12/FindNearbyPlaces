DEMO VIDEO: https://drive.google.com/file/d/1AzLpW7Iqa_MKdqnQhDga9YVepiT5l8Bg/view?usp=drive_link

Summary:
This report outlines the development of a comprehensive system that integrates user authentication
with location-based searches for nearby places, such as hospitals or educational institutions. The
system uses Node.js, Express, MongoDB, and JWT for secure user authentication, while also
leveraging APIs like TomTom Geocoding, Overpass, and Google Custom Search for performing
geospatial searches. The solution offers an easy-to-use interface for users to search for nearby places
based on their location preferences and quality ratings.

1. Introduction
This system combines two core functionalities:
1. User Authentication: Allows users to register and log in securely, ensuring safe access to
personalized services.
2. Location-Based Search: Enables users to search for nearby hospitals or educational
institutions, filtered by rating and distance from their location.

It integrates MongoDB for secure user data storage, and multiple APIs to provide a robust location-
based search experience. The application offers flexibility in terms of search preferences and can be

easily extended for additional location-based services.

2. Technology Stack
The following technologies were utilized to implement the system:
• Node.js: JavaScript runtime environment for server-side execution.
• Express: A framework for building the web server and handling HTTP requests.
• MongoDB: A NoSQL database used to store user credentials securely.
• Mongoose: ODM library to interact with MongoDB and define user data schema.
• bcryptjs: Used for password hashing to enhance security.
• jsonwebtoken (JWT): For issuing and validating JWT tokens, managing user sessions.
• dotenv: For securely loading environment variables, such as API keys and database
connection strings.
• TomTom Geocoding & Reverse Geocoding APIs: For converting location names to
geographical coordinates and vice versa.
• Overpass API: To find nearby hospitals or educational institutions within a specified radius.
• Google Custom Search API: To fetch ratings and reviews for the identified places.

3. System Design and Architecture
User Authentication
1. Sign-Up Process:
o Users provide their username, email, and password.
o The system checks for existing users by email and username.
o Passwords are securely hashed using bcryptjs.
o Upon successful registration, the system stores the user data in MongoDB and
returns a success message.

2. Login Process:
o Users provide their email and password.
o The system validates credentials by comparing the entered password with the stored
hashed password.
o If credentials are valid, a JWT token is generated and returned to the user, ensuring
secure access to the system.
Location-Based Search for Nearby Places
1. User Location Input:
o The user provides their location either by:
▪ Coordinates (latitude and longitude).
▪ Location Name (e.g., "New York").
o If the input is a location name, the system uses the TomTom Geocoding API to
convert it to geographical coordinates.

2. Search for Nearby Places:
o The system queries the Overpass API to find places categorized as "hospital" or
"school" within a specific radius around the user’s location.
o The system increases the search radius from 5 km to 50 km in increments of 5 km
until at least 10 places are found.

3. Rating and Reviews:
o For each identified place, the system uses the Google Custom Search API to fetch
ratings and reviews.
o If no reviews are found, it returns "N/A" for both the rating and the number of
reviews.
4. Distance Calculation:

o The distance between the user’s location and each of the found places is calculated
using the Haversine formula, which computes the great-circle distance based on
latitude and longitude.
o The results are sorted by proximity, with the closest places appearing first.
5. Address Information:
o If the address is not provided by the Overpass API, the TomTom Reverse Geocoding
API is used to fetch the address based on the coordinates of each place.

6. Filtering by Rating:
o Users can specify a minimum rating. Only places with ratings above or equal to this
threshold are included in the results.

7. Response Format:
o The server responds with a list of places that meet the user’s criteria, including:
▪ Place Name
▪ Address
▪ Rating (if available)
▪ Number of Reviews
▪ Distance from the user's location

8. API Keys and Environment Variables:
o API keys for TomTom, Google, and Overpass are securely stored in the .env file,
preventing them from being exposed in the source code.

9. Flexibility and Practical Application:
o The application is highly flexible, allowing users to adjust search criteria such as type
of place (hospital or school) and minimum rating.
o It is ideal for individuals looking for hospitals or educational institutions nearby,
providing them with valuable information based on proximity, rating, and reviews.

4. Security Considerations
• Password Security:
o Passwords are hashed using bcryptjs before being stored in MongoDB, ensuring that
sensitive information is never stored in plain text.

• JWT Authentication:
o Upon successful login, the system generates a JWT token containing the user's ID.
This token is used for authentication in subsequent requests, providing secure access
to the system.

• Environment Variables:
o API keys and sensitive credentials are stored in the .env file and loaded using the
dotenv package. This helps to keep credentials secure and prevents hardcoding them
in the codebase.

5. Challenges and Solutions
• Duplicate User Validation:
o Ensuring unique emails and usernames was achieved by querying the database
before registration. Appropriate error messages are returned when duplicates are
detected.

• Geocoding and Reverse Geocoding:
o Converting user-provided location names into coordinates and back into addresses
required integrating reliable geocoding APIs (TomTom). Handling geocoding errors
was a challenge, but fallback mechanisms were put in place.

• Rating and Review Fetching:
o Fetching accurate ratings and reviews involved integrating with Google Custom
Search API. The challenge of parsing relevant data from search results was resolved
through structured queries.

6. Conclusion
This system successfully combines secure user authentication with powerful location-based search
capabilities, offering users a seamless experience in finding nearby hospitals and educational
institutions. The integration of various APIs (TomTom, Overpass, and Google Custom Search) provides
enriched data such as ratings, reviews, and accurate locations, while ensuring the security of user
credentials with JWT and bcrypt. The solution is flexible, secure, and scalable, making it an ideal
platform for location-based services in various domains.
