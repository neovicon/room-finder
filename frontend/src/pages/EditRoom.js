import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './AddRoom.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const EditRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useAuth();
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

  const [existingImages, setExistingImages] = useState([]);
  const [existingVideos, setExistingVideos] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedVideos, setSelectedVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }
    fetchRoom();
  }, [id, user]);

  const getImageUrl = (imagePath) => {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    return `${API_URL.replace('/api', '')}${imagePath}`;
  };

  const fetchRoom = async () => {
    try {
      const response = await axios.get(`${API_URL}/rooms/${id}`, {
        headers: getAuthHeaders()
      });
      const room = response.data;
      
      // Check if user is owner
      const isOwner = room.owner && (room.owner._id === user.id || room.owner === user.id);
      if (!isOwner) {
        alert('You are not authorized to edit this room');
        navigate(`/rooms/${id}`);
        return;
      }

      setFormData({
        title: room.title || '',
        description: room.description || '',
        price: room.price || '',
        location: {
          address: room.location?.address || '',
          city: room.location?.city || '',
          state: room.location?.state || '',
          zipCode: room.location?.zipCode || '',
          coordinates: room.location?.coordinates || { latitude: null, longitude: null }
        },
        bedrooms: room.bedrooms || '',
        bathrooms: room.bathrooms || '',
        area: room.area || '',
        amenities: room.amenities ? room.amenities.join(', ') : '',
        available: room.available !== undefined ? room.available : true,
        contactInfo: {
          email: room.contactInfo?.email || '',
          phone: room.contactInfo?.phone || ''
        }
      });
      setExistingImages(room.images || []);
      setExistingVideos(room.videos || []);
    } catch (error) {
      console.error('Error fetching room:', error);
      alert('Failed to load room data');
      navigate('/rooms');
    } finally {
      setFetching(false);
    }
  };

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

  const removeExistingImage = (index) => {
    setExistingImages(existingImages.filter((_, i) => i !== index));
  };

  const removeExistingVideo = (index) => {
    setExistingVideos(existingVideos.filter((_, i) => i !== index));
  };

  const removeImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const removeVideo = (index) => {
    setSelectedVideos(selectedVideos.filter((_, i) => i !== index));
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
      
      if (formData.location.coordinates?.latitude && formData.location.coordinates?.longitude) {
        formDataToSend.append('location[coordinates][latitude]', formData.location.coordinates.latitude);
        formDataToSend.append('location[coordinates][longitude]', formData.location.coordinates.longitude);
      }
      
      // Add existing images
      formDataToSend.append('images', JSON.stringify(existingImages));
      
      // Add existing videos
      formDataToSend.append('videos', JSON.stringify(existingVideos));
      
      // Add new images
      selectedImages.forEach((image) => {
        formDataToSend.append('images', image);
      });
      
      // Add new videos
      selectedVideos.forEach((video) => {
        formDataToSend.append('videos', video);
      });

      await axios.put(`${API_URL}/rooms/${id}`, formDataToSend, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data'
        }
      });
      
      navigate(`/rooms/${id}`);
    } catch (error) {
      console.error('Error updating room:', error);
      alert(error.response?.data?.message || 'Failed to update room');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  if (fetching) {
    return <div className="loading">Loading room data...</div>;
  }

  return (
    <div className="add-room-page">
      <div className="container">
        <h1 className="page-title">Edit Room</h1>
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
            {existingImages.length > 0 && (
              <div className="form-group">
                <label>Existing Images</label>
                <div className="file-preview">
                  {existingImages.map((img, idx) => (
                    <div key={idx} className="file-item">
                      <span>{img}</span>
                      <button type="button" onClick={() => removeExistingImage(idx)} className="remove-btn">×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="form-group">
              <label>Add New Images</label>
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
            {existingVideos.length > 0 && (
              <div className="form-group">
                <label>Existing Videos</label>
                <div className="file-preview">
                  {existingVideos.map((video, idx) => (
                    <div key={idx} className="file-item">
                      <span>{video}</span>
                      <button type="button" onClick={() => removeExistingVideo(idx)} className="remove-btn">×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="form-group">
              <label>Add New Videos</label>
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
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Updating...' : 'Update Room'}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/rooms/${id}`)}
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

export default EditRoom;
