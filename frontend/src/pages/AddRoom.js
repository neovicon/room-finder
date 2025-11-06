import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './AddRoom.css';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AddRoom = () => {
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useAuth();
  // Fix default Leaflet marker icons in bundlers
  useMemo(() => {
    try {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
        iconUrl: require('leaflet/dist/images/marker-icon.png'),
        shadowUrl: require('leaflet/dist/images/marker-shadow.png')
      });
    } catch (e) {
      // ignore if require not available
    }
  }, []);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: {
      address: '',
      city: '',
      state: '',
      zipCode: '',
      coordinates: {
        latitude: null,
        longitude: null
      }
    },
    bedrooms: '',
    bathrooms: '',
    area: '',
    amenities: '',
    available: true,
    contactInfo: {
      email: '',
      phone: ''
    }
  });

  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedVideos, setSelectedVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/signin');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const parts = name.split('.');
      if (parts.length === 2) {
        const [parent, child] = parts;
        setFormData(prev => ({
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value
          }
        }));
      } else if (parts.length === 3) {
        const [parent, child, grandchild] = parts;
        setFormData(prev => ({
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: {
              ...prev[parent][child],
              [grandchild]: value
            }
          }
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedImages([...selectedImages, ...files]);
  };

  const handleVideoChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedVideos([...selectedVideos, ...files]);
  };

  const removeImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const removeVideo = (index) => {
    setSelectedVideos(selectedVideos.filter((_, i) => i !== index));
  };

  const reverseGeocodeAndSet = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      const data = await response.json();
      if (data.address) {
        setFormData(prev => ({
          ...prev,
          location: {
            ...prev.location,
            address: data.address.road || data.address.house_number || prev.location.address,
            city: data.address.city || data.address.town || data.address.village || prev.location.city,
            state: data.address.state || prev.location.state,
            zipCode: data.address.postcode || prev.location.zipCode,
            coordinates: {
              latitude,
              longitude
            }
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          location: {
            ...prev.location,
            coordinates: { latitude, longitude }
          }
        }));
      }
    } catch (error) {
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          coordinates: { latitude, longitude }
        }
      }));
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await reverseGeocodeAndSet(latitude, longitude);
        setLocationLoading(false);
      },
      (error) => {
        alert('Error getting location: ' + error.message);
        setLocationLoading(false);
      }
    );
  };

  const LocationMapEvents = ({ onSelect }) => {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        onSelect(lat, lng);
      }
    });
    return null;
  };

  const MapPicker = ({ latitude, longitude, onChange }) => {
    const center = useMemo(() => {
      if (latitude && longitude) return [latitude, longitude];
      return [37.7749, -122.4194];
    }, [latitude, longitude]);

    const [markerPos, setMarkerPos] = useState({
      lat: latitude || center[0],
      lng: longitude || center[1]
    });

    const handleSelect = async (lat, lng) => {
      setMarkerPos({ lat, lng });
      await onChange(lat, lng);
    };

    return (
      <div className="map-picker">
        <MapContainer center={center} zoom={13} style={{ height: '350px', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMapEvents onSelect={handleSelect} />
          <Marker
            position={[markerPos.lat, markerPos.lng]}
            draggable={true}
            eventHandlers={{
              dragend: async (e) => {
                const { lat, lng } = e.target.getLatLng();
                await handleSelect(lat, lng);
              }
            }}
          />
        </MapContainer>
        <div className="map-actions">
          <button type="button" className="cancel-btn" onClick={() => setMapOpen(false)}>Done</button>
        </div>
      </div>
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      
      // Add all form fields
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('bedrooms', formData.bedrooms);
      formDataToSend.append('bathrooms', formData.bathrooms);
      formDataToSend.append('area', formData.area);
      formDataToSend.append('amenities', JSON.stringify(
        formData.amenities ? formData.amenities.split(',').map(a => a.trim()).filter(a => a) : []
      ));
      formDataToSend.append('available', formData.available);
      formDataToSend.append('contactInfo[email]', formData.contactInfo.email);
      formDataToSend.append('contactInfo[phone]', formData.contactInfo.phone);
      
      // Add location data
      formDataToSend.append('location[address]', formData.location.address);
      formDataToSend.append('location[city]', formData.location.city);
      formDataToSend.append('location[state]', formData.location.state);
      formDataToSend.append('location[zipCode]', formData.location.zipCode);
      
      if (formData.location.coordinates.latitude && formData.location.coordinates.longitude) {
        formDataToSend.append('location[coordinates][latitude]', formData.location.coordinates.latitude);
        formDataToSend.append('location[coordinates][longitude]', formData.location.coordinates.longitude);
      }
      
      // Add images
      selectedImages.forEach((image) => {
        formDataToSend.append('images', image);
      });
      
      // Add videos
      selectedVideos.forEach((video) => {
        formDataToSend.append('videos', video);
      });

      const response = await axios.post(`${API_URL}/rooms`, formDataToSend, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data'
        }
      });
      
      navigate(`/rooms/${response.data._id}`);
    } catch (error) {
      console.error('Error creating room:', error);
      alert(error.response?.data?.message || 'Failed to create room. Please check all required fields.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null; // Will redirect
  }

  return (
    <div className="add-room-page">
      <div className="container">
        <h1 className="page-title">List a New Room</h1>
        <form onSubmit={handleSubmit} className="room-form" encType="multipart/form-data">
          <div className="form-section">
            <h2>Basic Information</h2>
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="e.g., Cozy 2BR Apartment in Downtown"
              />
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="5"
                placeholder="Describe the room/apartment..."
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price per Month ($) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label>Area (sqft) *</label>
                <input
                  type="number"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  required
                  min="0"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Bedrooms *</label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  required
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Bathrooms *</label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.5"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Location</h2>
            <div className="form-group">
              <button
                type="button"
                onClick={getCurrentLocation}
                className="location-btn"
                disabled={locationLoading}
              >
                {locationLoading ? 'Getting Location...' : '📍 Use Your Current Location'}
              </button>
            </div>
            <div className="form-group">
              <button
                type="button"
                onClick={() => setMapOpen(v => !v)}
                className="location-btn"
              >
                {mapOpen ? 'Hide Map Picker' : '🗺️ Pick Location on Map'}
              </button>
            </div>
            {mapOpen && (
              <div className="form-group">
                <MapPicker
                  latitude={formData.location.coordinates.latitude}
                  longitude={formData.location.coordinates.longitude}
                  onChange={async (lat, lng) => {
                    await reverseGeocodeAndSet(lat, lng);
                  }}
                />
              </div>
            )}
            <div className="form-group">
              <label>Address *</label>
              <input
                type="text"
                name="location.address"
                value={formData.location.address}
                onChange={handleChange}
                required
                placeholder="Street address"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="location.city"
                  value={formData.location.city}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>State *</label>
                <input
                  type="text"
                  name="location.state"
                  value={formData.location.state}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Zip Code *</label>
                <input
                  type="text"
                  name="location.zipCode"
                  value={formData.location.zipCode}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Media</h2>
            <div className="form-group">
              <label>Images *</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
              />
              {selectedImages.length > 0 && (
                <div className="file-preview">
                  {selectedImages.map((img, idx) => (
                    <div key={idx} className="file-item">
                      <span>{img.name}</span>
                      <button type="button" onClick={() => removeImage(idx)} className="remove-btn">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="form-group">
              <label>Videos (optional)</label>
              <input
                type="file"
                accept="video/*"
                multiple
                onChange={handleVideoChange}
              />
              {selectedVideos.length > 0 && (
                <div className="file-preview">
                  {selectedVideos.map((video, idx) => (
                    <div key={idx} className="file-item">
                      <span>{video.name}</span>
                      <button type="button" onClick={() => removeVideo(idx)} className="remove-btn">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-section">
            <h2>Additional Information</h2>
            <div className="form-group">
              <label>Amenities (comma-separated)</label>
              <input
                type="text"
                name="amenities"
                value={formData.amenities}
                onChange={handleChange}
                placeholder="e.g., Parking, Laundry, Gym, Pool"
              />
            </div>
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="available"
                  checked={formData.available}
                  onChange={handleChange}
                />
                Available
              </label>
            </div>
          </div>

          <div className="form-section">
            <h2>Contact Information</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="contactInfo.email"
                  value={formData.contactInfo.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  name="contactInfo.phone"
                  value={formData.contactInfo.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="submit-btn" disabled={loading || selectedImages.length === 0}>
              {loading ? 'Creating...' : 'Create Room'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/rooms')}
              className="cancel-btn"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRoom;
