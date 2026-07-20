

const express = require('express');
const router = express.Router();
const {protect} = require('../middlewares/middleware');
const {isLiked, toggleLike}= require('../controllers/like.controller');


router.post("/:postId", protect, toggleLike);
router.get("/:postId/status", protect, isLiked);



module.exports = router;