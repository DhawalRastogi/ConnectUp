const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  deleteAccount,
} = require('../controllers/profileController');
const { profileUpdateValidation, validate } = require('../middleware/validation');

router.get('/:userId', protect, getProfile);
router.put('/:userId', protect, profileUpdateValidation, validate, updateProfile);
router.post('/upload', protect, upload, uploadProfilePicture);
router.delete('/:userId', protect, deleteAccount);

module.exports = router;
