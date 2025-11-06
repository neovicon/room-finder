const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { auth } = require('../middleware/auth');

// Get messages between current user and another user for a specific room
router.get('/room/:roomId/user/:userId', auth, async (req, res) => {
  try {
    const { roomId, userId } = req.params;
    
    const messages = await Message.find({
      room: roomId,
      $or: [
        { sender: req.user._id, recipient: userId },
        { sender: userId, recipient: req.user._id }
      ]
    })
    .populate('sender', 'name email avatar')
    .populate('recipient', 'name email avatar')
    .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all conversations for current user
router.get('/conversations', auth, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id },
        { recipient: req.user._id }
      ]
    })
    .populate('sender', 'name email avatar')
    .populate('recipient', 'name email avatar')
    .populate('room', 'title')
    .sort({ createdAt: -1 });

    // Group by conversation partner
    const conversations = {};
    messages.forEach(msg => {
      const partnerId = msg.sender._id.toString() === req.user._id.toString() 
        ? msg.recipient._id.toString() 
        : msg.sender._id.toString();
      
      if (!conversations[partnerId]) {
        conversations[partnerId] = {
          partner: msg.sender._id.toString() === req.user._id.toString() 
            ? msg.recipient 
            : msg.sender,
          lastMessage: msg,
          unreadCount: 0
        };
      }
      
      if (!msg.read && msg.recipient._id.toString() === req.user._id.toString()) {
        conversations[partnerId].unreadCount++;
      }
    });

    res.json(Object.values(conversations));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Send a message
router.post('/', auth, async (req, res) => {
  try {
    const { recipient, room, content } = req.body;

    const message = new Message({
      sender: req.user._id,
      recipient,
      room,
      content
    });

    await message.save();
    await message.populate('sender', 'name email avatar');
    await message.populate('recipient', 'name email avatar');

    res.status(201).json(message);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Mark messages as read
router.put('/read', auth, async (req, res) => {
  try {
    const { roomId, senderId } = req.body;

    await Message.updateMany(
      {
        room: roomId,
        sender: senderId,
        recipient: req.user._id,
        read: false
      },
      { read: true }
    );

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

