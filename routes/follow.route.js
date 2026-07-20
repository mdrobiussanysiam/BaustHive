


const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const {protect} = require('../middlewares/middleware');

const {
    toggleFollow,
    followUser,
    getFollowCounts,
    getFollowStatus,
    unfollowUser,
    getFollowingList,
    getFollowers
    
    } = require('../controllers/follow.controller');

//router.get('/suggested/all', protect, getSuggestedUsers);
router.post('/:userId', protect, followUser);
router.post('/toggle-follow/:userId', protect, toggleFollow);
router.delete('/unfollow/:userId', protect, unfollowUser);
router.get('/status/:userId', protect, getFollowStatus);
router.get('/count/:userId', getFollowCounts);
router.get('/:userId/followers', protect, getFollowers);
router.get('/:userId/following', protect, getFollowingList);




module.exports = router;