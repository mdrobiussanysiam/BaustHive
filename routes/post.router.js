
const express = require('express');
const router = express.Router();
const {protect} = require('../middlewares/middleware');

const postController = require('../controllers/post.controller');



router.post('/', protect, postController.createPost);

router.get('/all', protect, postController.getAllPosts);

router.get('/feed', protect, postController.getAllPostsFast);

router.get('/feed/following', protect, postController.getFeed);

router.get('/user/:userId', protect, postController.getUserPosts);

router.get('/:postId', protect, postController.getSinglePost);

router.put('/:postId', protect, postController.updatePost);

router.delete('/:postId', protect, postController.deletePost);


module.exports = router;

