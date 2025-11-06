# Room Finder App

A full-stack MERN (MongoDB, Express, React, Node.js) application for finding and listing rooms/apartments.

## Features

- 🏠 Browse and search for rooms with advanced filters
- 📸 View detailed room information with images
- ➕ List new rooms with comprehensive details
- ✏️ Edit and manage existing listings
- 🔍 Filter by location, price, bedrooms, bathrooms, area, and availability
- 📱 Responsive design for mobile and desktop

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- CORS for cross-origin requests

### Frontend
- React 18
- React Router DOM
- Axios for API calls
- Modern CSS with responsive design

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas connection string)
- npm or yarn

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/room-finder
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the frontend development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Usage

1. Start MongoDB (if using local installation)
2. Start the backend server
3. Start the frontend server
4. Open your browser and navigate to `http://localhost:3000`

## API Endpoints

- `GET /api/rooms` - Get all rooms (supports query filters)
- `GET /api/rooms/:id` - Get a single room by ID
- `POST /api/rooms` - Create a new room
- `PUT /api/rooms/:id` - Update a room
- `DELETE /api/rooms/:id` - Delete a room

## Room Model

The Room model includes:
- Title and description
- Price (monthly)
- Location (address, city, state, zip code)
- Bedrooms and bathrooms count
- Area (square feet)
- Amenities array
- Images array (URLs)
- Availability status
- Contact information (email, phone)
- Timestamps (createdAt, updatedAt)

## Project Structure

```
room-finder-app/
├── backend/
│   ├── models/
│   │   └── Room.js
│   ├── routes/
│   │   └── rooms.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## License

ISC

