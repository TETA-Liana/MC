const express = require('express');
const { sendMessage, getConversation, listConversations } = require('../controllers/messageController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, sendMessage);
router.get('/', requireAuth, listConversations);
router.get('/:userId', requireAuth, getConversation);

module.exports = router;
