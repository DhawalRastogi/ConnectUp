const express = require('express');
const router = express.Router();
const {
  signupUser,
  loginUser,
  getMe,
} = require('../controllers/authController.js');
const { authMiddleware } = require('../middleware/auth.js');

router.post('/signup', signupUser);
router.post('/login', loginUser);
router.get('/me', authMiddleware, getMe);

module.exports = router;