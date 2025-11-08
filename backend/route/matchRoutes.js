const express = require('express');
const router = express.Router();
const { explore, like, skip, getMatches } = require('../controllers/matchController');
const { protect } = require('../middleware/auth');

router.get('/explore', protect, explore);
router.post('/like', protect, like);
router.post('/skip', protect, skip);
router.get('/matches', protect, getMatches);

module.exports = router;
