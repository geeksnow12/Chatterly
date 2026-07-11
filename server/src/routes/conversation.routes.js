const router = require('express').Router();
const { getConversations, getOrCreateConversation } = require('../controllers/conversation.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/', getConversations);
router.post('/', getOrCreateConversation);

module.exports = router;
