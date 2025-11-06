const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const path = require('path');

// GET all rooms with optional filters
router.get('/', async (req, res) => {
  try {
    const { 
      city, 
      state, 
      minPrice, 
      maxPrice, 
      bedrooms, 
      bathrooms,
      minArea,
      maxArea,
      available 
    } = req.query;

    const filter = {};

    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (state) filter['location.state'] = new RegExp(state, 'i');
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    if (bedrooms) filter.bedrooms = parseInt(bedrooms);
    if (bathrooms) filter.bathrooms = parseInt(bathrooms);
    if (minArea || maxArea) {
      filter.area = {};
      if (minArea) filter.area.$gte = parseFloat(minArea);
      if (maxArea) filter.area.$lte = parseFloat(maxArea);
    }
    if (available !== undefined) filter.available = available === 'true';

    const rooms = await Room.find(filter).sort({ createdAt: -1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET a single room by ID
router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate('owner', 'name email avatar');
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create a new room (with file upload)
router.post('/', auth, upload.fields([
  { name: 'images', maxCount: 10 },
  { name: 'videos', maxCount: 5 }
]), async (req, res) => {
  try {
    const roomData = { ...req.body };
    
    // Add owner
    roomData.owner = req.user._id;
    
    // Parse location from FormData format
    if (req.body['location[address]']) {
      roomData.location = {
        address: req.body['location[address]'] || '',
        city: req.body['location[city]'] || '',
        state: req.body['location[state]'] || '',
        zipCode: req.body['location[zipCode]'] || '',
        coordinates: {
          latitude: req.body['location[coordinates][latitude]'] ? parseFloat(req.body['location[coordinates][latitude]']) : null,
          longitude: req.body['location[coordinates][longitude]'] ? parseFloat(req.body['location[coordinates][longitude]']) : null
        }
      };
    } else if (roomData.location && typeof roomData.location === 'string') {
      roomData.location = JSON.parse(roomData.location);
    }
    
    // Handle uploaded files
    const imagePaths = [];
    const videoPaths = [];
    
    if (req.files) {
      if (req.files.images) {
        req.files.images.forEach(file => {
          imagePaths.push(`/uploads/images/${file.filename}`);
        });
      }
      if (req.files.videos) {
        req.files.videos.forEach(file => {
          videoPaths.push(`/uploads/videos/${file.filename}`);
        });
      }
    }
    
    // Parse arrays if they're strings
    if (typeof roomData.amenities === 'string') {
      roomData.amenities = roomData.amenities ? JSON.parse(roomData.amenities) : [];
    }
    
    // Add file paths
    roomData.images = imagePaths;
    roomData.videos = videoPaths;
    
    // Parse numbers
    if (roomData.price) roomData.price = parseFloat(roomData.price);
    if (roomData.bedrooms) roomData.bedrooms = parseInt(roomData.bedrooms);
    if (roomData.bathrooms) roomData.bathrooms = parseFloat(roomData.bathrooms);
    if (roomData.area) roomData.area = parseFloat(roomData.area);
    if (roomData.available !== undefined) roomData.available = roomData.available === 'true';
    
    const room = new Room(roomData);
    const savedRoom = await room.save();
    await savedRoom.populate('owner', 'name email avatar');
    
    res.status(201).json(savedRoom);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update a room
router.put('/:id', auth, upload.fields([
  { name: 'images', maxCount: 10 },
  { name: 'videos', maxCount: 5 }
]), async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    // Check ownership
    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this room' });
    }
    
    const roomData = { ...req.body };
    
    // Parse location from FormData format
    if (req.body['location[address]']) {
      roomData.location = {
        address: req.body['location[address]'] || '',
        city: req.body['location[city]'] || '',
        state: req.body['location[state]'] || '',
        zipCode: req.body['location[zipCode]'] || '',
        coordinates: {
          latitude: req.body['location[coordinates][latitude]'] ? parseFloat(req.body['location[coordinates][latitude]']) : null,
          longitude: req.body['location[coordinates][longitude]'] ? parseFloat(req.body['location[coordinates][longitude]']) : null
        }
      };
    }
    
    // Handle existing images/videos
    if (req.body.images && typeof req.body.images === 'string') {
      try {
        roomData.images = JSON.parse(req.body.images);
      } catch (e) {
        roomData.images = [];
      }
    } else if (!roomData.images) {
      roomData.images = [];
    }
    
    if (req.body.videos && typeof req.body.videos === 'string') {
      try {
        roomData.videos = JSON.parse(req.body.videos);
      } catch (e) {
        roomData.videos = [];
      }
    } else if (!roomData.videos) {
      roomData.videos = [];
    }
    
    // Handle uploaded files
    if (req.files) {
      if (req.files.images) {
        req.files.images.forEach(file => {
          roomData.images.push(`/uploads/images/${file.filename}`);
        });
      }
      if (req.files.videos) {
        req.files.videos.forEach(file => {
          roomData.videos.push(`/uploads/videos/${file.filename}`);
        });
      }
    }
    
    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      roomData,
      { new: true, runValidators: true }
    ).populate('owner', 'name email avatar');
    
    res.json(updatedRoom);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE a room
router.delete('/:id', auth, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    // Check ownership
    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this room' });
    }
    
    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET rooms by user
router.get('/user/:userId', async (req, res) => {
  try {
    const rooms = await Room.find({ owner: req.params.userId })
      .populate('owner', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

