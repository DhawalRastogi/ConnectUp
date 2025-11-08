const express = require('express');
const router = express.Router();
const { getMessages, getConversations, markAsRead } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.get('/messages/:matchId', protect, getMessages);
router.get('/conversations', protect, getConversations);
router.put('/messages/read/:matchId', protect, markAsRead);

module.exports = router;
