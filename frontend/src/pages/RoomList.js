import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './RoomList.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const RoomList = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    return `${API_URL.replace('/api', '')}${imagePath}`;
  };
  const [filters, setFilters] = useState({
    city: '',
    state: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    bathrooms: '',
    minArea: '',
    maxArea: '',
    available: ''
  });

  useEffect(() => {
    fetchRooms();
  }, [filters]);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          params.append(key, filters[key]);
        }
      });

      const response = await axios.get(`${API_URL}/rooms?${params}`);
      setRooms(response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const clearFilters = () => {
    setFilters({
      city: '',
      state: '',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: '',
      minArea: '',
      maxArea: '',
      available: ''
    });
  };

  return (
    <div className="room-list-page">
      <div className="container">
        <h1 className="page-title">Browse Rooms</h1>

        <div className="filters-section">
          <h2>Filter Rooms</h2>
          <div className="filters-grid">
            <div className="filter-group">
              <label>City</label>
              <input
                type="text"
                name="city"
                value={filters.city}
                onChange={handleFilterChange}
                placeholder="Enter city"
              />
            </div>
            <div className="filter-group">
              <label>State</label>
              <input
                type="text"
                name="state"
                value={filters.state}
                onChange={handleFilterChange}
                placeholder="Enter state"
              />
            </div>
            <div className="filter-group">
              <label>Min Price</label>
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handleFilterChange}
                placeholder="$0"
              />
            </div>
            <div className="filter-group">
              <label>Max Price</label>
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                placeholder="$10000"
              />
            </div>
            <div className="filter-group">
              <label>Bedrooms</label>
              <input
                type="number"
                name="bedrooms"
                value={filters.bedrooms}
                onChange={handleFilterChange}
                placeholder="Any"
                min="0"
              />
            </div>
            <div className="filter-group">
              <label>Bathrooms</label>
              <input
                type="number"
                name="bathrooms"
                value={filters.bathrooms}
                onChange={handleFilterChange}
                placeholder="Any"
                min="0"
                step="0.5"
              />
            </div>
            <div className="filter-group">
              <label>Min Area (sqft)</label>
              <input
                type="number"
                name="minArea"
                value={filters.minArea}
                onChange={handleFilterChange}
                placeholder="0"
              />
            </div>
            <div className="filter-group">
              <label>Max Area (sqft)</label>
              <input
                type="number"
                name="maxArea"
                value={filters.maxArea}
                onChange={handleFilterChange}
                placeholder="10000"
              />
            </div>
            <div className="filter-group">
              <label>Availability</label>
              <select
                name="available"
                value={filters.available}
                onChange={handleFilterChange}
              >
                <option value="">All</option>
                <option value="true">Available</option>
                <option value="false">Not Available</option>
              </select>
            </div>
          </div>
          <button onClick={clearFilters} className="clear-filters-btn">
            Clear Filters
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading rooms...</div>
        ) : rooms.length === 0 ? (
          <div className="no-rooms">
            <p>No rooms found. Try adjusting your filters.</p>
            <Link to="/add-room" className="add-room-link">
              List a Room
            </Link>
          </div>
        ) : (
          <div className="rooms-grid">
            {rooms.map((room) => (
              <Link to={`/rooms/${room._id}`} key={room._id} className="room-card">
                <div className="room-image">
                  {room.images && room.images.length > 0 ? (
                    <img src={getImageUrl(room.images[0])} alt={room.title} />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                  {!room.available && (
                    <div className="unavailable-badge">Not Available</div>
                  )}
                </div>
                <div className="room-info">
                  <h3 className="room-title">{room.title}</h3>
                  <p className="room-location">
                    {room.location.city}, {room.location.state}
                  </p>
                  <div className="room-details">
                    <span>🛏️ {room.bedrooms} bed</span>
                    <span>🚿 {room.bathrooms} bath</span>
                    <span>📐 {room.area} sqft</span>
                  </div>
                  <div className="room-price">
                    ${room.price.toLocaleString()}/month
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomList;

