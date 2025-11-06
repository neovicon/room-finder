import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Profile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/rooms/user/${userId}`);
      setRooms(response.data);
      if (response.data.length > 0) {
        setProfileUser(response.data[0].owner);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading profile...</div>;
  }

  const isOwnProfile = user && userId === user.id;

  return (
    <div className="profile-page">
      <div className="container">
        <Link to="/rooms" className="back-link">← Back to Rooms</Link>
        
        <div className="profile-header">
          <h1>{isOwnProfile ? 'My Profile' : `${profileUser?.name || 'User'}'s Profile`}</h1>
          {profileUser && (
            <div className="profile-info">
              <p><strong>Email:</strong> {profileUser.email}</p>
              {profileUser.phone && <p><strong>Phone:</strong> {profileUser.phone}</p>}
            </div>
          )}
        </div>

        <div className="profile-rooms">
          <h2>{isOwnProfile ? 'My Listings' : 'Listings'}</h2>
          {rooms.length === 0 ? (
            <div className="no-rooms">
              <p>No rooms listed yet.</p>
              {isOwnProfile && (
                <Link to="/add-room" className="add-room-link">
                  List Your First Room
                </Link>
              )}
            </div>
          ) : (
            <div className="rooms-grid">
              {rooms.map((room) => (
                <div key={room._id} className="room-card">
                  <Link to={`/rooms/${room._id}`} className="room-card-link">
                    {room.images && room.images.length > 0 ? (
                      <img
                        src={room.images[0].startsWith('http') 
                          ? room.images[0] 
                          : `${API_URL.replace('/api', '')}${room.images[0]}`
                        }
                        alt={room.title}
                        className="room-card-image"
                      />
                    ) : (
                      <div className="room-card-no-image">No Image</div>
                    )}
                    <div className="room-card-content">
                      <h3>{room.title}</h3>
                      <p className="room-card-price">${room.price.toLocaleString()}/month</p>
                      <p className="room-card-location">
                        {room.location.city}, {room.location.state}
                      </p>
                      <div className="room-card-specs">
                        <span>{room.bedrooms} BR</span>
                        <span>{room.bathrooms} BA</span>
                        <span>{room.area} sqft</span>
                      </div>
                      {isOwnProfile && (
                        <div className="room-card-actions">
                          <Link
                            to={`/rooms/${room._id}/edit`}
                            className="room-card-edit"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Edit
                          </Link>
                        </div>
                      )}
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;

