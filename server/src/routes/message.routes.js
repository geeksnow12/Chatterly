const router = require('express').Router();
const { getMessages, sendMessage } = require('../controllers/message.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/:conversationId', getMessages);
router.post('/', sendMessage);

module.exports = router;
