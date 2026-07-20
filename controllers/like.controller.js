

const Like = require('../models/like.model');
const Post = require("../models/post.model");




exports.toggleLike = async (req, res) => {
  
  try {
    const userId = req.user.id;
    const postId = req.params.postId;

    // check existing like
    const existingLike = await Like.findOne({
      user: userId,
      post: postId
    });

    // 👉 UNLIKE
    if (existingLike) {
      await Like.deleteOne({ _id: existingLike._id });

      await Post.findByIdAndUpdate(postId, {
        $inc: { likesCount: -1 }
      });

      return res.status(200).json({
        message: "Post unliked"
      });
    }

    // 👉 LIKE
    await Like.create({
      user: userId,
      post: postId
    });

    await Post.findByIdAndUpdate(postId, {
      $inc: { likesCount: 1 }
    });

    res.status(200).json({
      message: "Post liked"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};





//flutter heart fill korar jonno

exports.isLiked = async (req, res) => {
  const userId = req.user.id;
  const postId = req.params.postId;

  const liked = await Like.exists({
    user: userId,
    post: postId
  });

  res.json({
    isLiked: !!liked
  });
};