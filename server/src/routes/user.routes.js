const router = require('express').Router();
const { searchUsers, getMe, getUserById } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/me', getMe);
router.get('/search', searchUsers);
router.get('/:id', getUserById);

module.exports = router;
