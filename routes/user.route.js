const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const { protect } = require('../middlewares/middleware');
const { updateUser, getUser, getUserPosts, getSuggestedUsers, searchUsers } = require('../controllers/user.controller');

router.get('/search', protect, searchUsers);

router.get('/suggested/all', protect, getSuggestedUsers);

// Get user profile info 
router.get('/:userId', protect, getUser);

router.get('/:userId/posts', protect, getUserPosts); 

// Update user
router.put('/update', protect, updateUser);

module.exports = router;