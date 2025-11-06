import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './RoomDetail.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const RoomDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useAuth();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchRoom();
  }, [id]);

  const fetchRoom = async () => {
    try {
      const response = await axios.get(`${API_URL}/rooms/${id}`);
      setRoom(response.data);
      if (response.data.images && response.data.images.length > 0) {
        setSelectedImage(0);
      }
    } catch (error) {
      console.error('Error fetching room:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      try {
        await axios.delete(`${API_URL}/rooms/${id}`, {
          headers: getAuthHeaders()
        });
        navigate('/rooms');
      } catch (error) {
        console.error('Error deleting room:', error);
        alert(error.response?.data?.message || 'Failed to delete room');
      }
    }
  };

  const getImageUrl = (imagePath) => {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    return `${API_URL.replace('/api', '')}${imagePath}`;
  };

  const getMapUrl = () => {
    if (room?.location?.coordinates?.latitude && room?.location?.coordinates?.longitude) {
      const { latitude, longitude } = room.location.coordinates;
      return `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.01},${latitude - 0.01},${longitude + 0.01},${latitude + 0.01}&layer=mapnik&marker=${latitude},${longitude}`;
    }
    // Fallback to address-based search
    const address = encodeURIComponent(
      `${room?.location?.address}, ${room?.location?.city}, ${room?.location?.state}`
    );
    return `https://www.openstreetmap.org/export/embed.html?q=${address}`;
  };

  if (loading) {
    return <div className="loading">Loading room details...</div>;
  }

  if (!room) {
    return (
      <div className="container">
        <div className="error">Room not found</div>
        <Link to="/rooms" className="back-link">Back to Rooms</Link>
      </div>
    );
  }

  const isOwner = user && room.owner && (room.owner._id === user.id || room.owner === user.id);

  return (
    <div className="room-detail-page">
      <div className="container">
        <Link to="/rooms" className="back-link">← Back to Rooms</Link>

        <div className="room-detail">
          <div className="room-images">
            {room.images && room.images.length > 0 ? (
              <>
                <div className="main-image">
                  <img src={getImageUrl(room.images[selectedImage])} alt={room.title} />
                </div>
                {room.images.length > 1 && (
                  <div className="thumbnail-images">
                    {room.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={getImageUrl(img)}
                        alt={`${room.title} ${idx + 1}`}
                        className={idx === selectedImage ? 'active' : ''}
                        onClick={() => setSelectedImage(idx)}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="no-image-large">No Image Available</div>
            )}
            
            {room.videos && room.videos.length > 0 && (
              <div className="room-videos">
                <h3>Videos</h3>
                {room.videos.map((video, idx) => (
                  <video key={idx} controls className="room-video">
                    <source src={getImageUrl(video)} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ))}
              </div>
            )}
          </div>

          <div className="room-content">
            <div className="room-header">
              <h1 className="room-detail-title">{room.title}</h1>
              <div className="room-status">
                {room.available ? (
                  <span className="status-badge available">Available</span>
                ) : (
                  <span className="status-badge unavailable">Not Available</span>
                )}
              </div>
            </div>

            <div className="room-location-detail">
              <p>📍 {room.location.address}</p>
              <p>{room.location.city}, {room.location.state} {room.location.zipCode}</p>
            </div>

            {room.location.coordinates && (
              <div className="room-map">
                <h2>Location Map</h2>
                <iframe
                  width="100%"
                  height="300"
                  frameBorder="0"
                  scrolling="no"
                  marginHeight="0"
                  marginWidth="0"
                  src={getMapUrl()}
                  style={{ border: '1px solid #ccc', borderRadius: '8px' }}
                />
              </div>
            )}

            <div className="room-specs">
              <div className="spec-item">
                <span className="spec-label">Price</span>
                <span className="spec-value">${room.price.toLocaleString()}/month</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Bedrooms</span>
                <span className="spec-value">{room.bedrooms}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Bathrooms</span>
                <span className="spec-value">{room.bathrooms}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Area</span>
                <span className="spec-value">{room.area} sqft</span>
              </div>
            </div>

            <div className="room-description">
              <h2>Description</h2>
              <p>{room.description}</p>
            </div>

            {room.amenities && room.amenities.length > 0 && (
              <div className="room-amenities">
                <h2>Amenities</h2>
                <div className="amenities-list">
                  {room.amenities.map((amenity, idx) => (
                    <span key={idx} className="amenity-tag">{amenity}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="room-contact">
              <h2>Contact Information</h2>
              <div className="contact-info">
                <p><strong>Email:</strong> {room.contactInfo.email}</p>
                <p><strong>Phone:</strong> {room.contactInfo.phone}</p>
              </div>
              {room.owner && (
                <div className="room-owner">
                  <p><strong>Listed by:</strong> {typeof room.owner === 'object' ? room.owner.name : 'Unknown'}</p>
                  {user && !isOwner && (
                    <Link
                      to={`/messenger?room=${id}&user=${typeof room.owner === 'object' ? room.owner._id : room.owner}`}
                      className="contact-btn"
                    >
                      Message Owner
                    </Link>
                  )}
                </div>
              )}
            </div>

            {isOwner && (
              <div className="room-actions">
                <Link to={`/rooms/${id}/edit`} className="action-btn edit-btn">
                  Edit Room
                </Link>
                <button onClick={handleDelete} className="action-btn delete-btn">
                  Delete Room
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetail;
