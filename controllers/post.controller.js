


const Post = require('../models/post.model');
const Follow = require('../models/follow.model');
const Like = require('../models/like.model');



// ================== CREATE POST ==================

exports.createPost = async (req, res) => {
  try {

    const { content, images } = req.body;

    const newPost = await Post.create({
      content,
      images,
      createdBy: req.user.id
    });

    res.status(201).json(newPost);

  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};






// ================== GLOBAL FEED ==================
exports.getAllPosts = async (req, res)=> {


  try {

    const userId = req.user.id;

    const posts = await Post.find()
      .populate("createdBy", "name profilePicture")
      .sort({ createdAt: -1 });

    const finalPosts = await Promise.all(
      posts.map(async (post) => {
        const liked = await Like.exists({
          user: userId,
          post: post._id
        });

        return {
          ...post.toObject(),
          isLiked: !!liked
        };

      })
    );

    res.status(200).json(finalPosts);

  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};




exports.getAllPostsFast = async (req, res) => {

  
   
  try {
    const userId = req.user.id;
   

    // Query params
    const limit = parseInt(req.query.limit) || 10;
    const lastId = req.query.lastId;

    // Step 1: Build query (cursor-based)
    let query = {};
    if (lastId) {
      query._id = { $lt: lastId};
    }

    // Step 2: Fetch posts
    const posts = await Post.find(query)
      .populate("createdBy", "name profilePicture")
      .sort({ _id: -1 }) // newest first
      .limit(limit);

    // Step 3: Get all liked posts of this user
    const postIds = posts.map(post => post._id);

    const likedPosts = await Like.find({
      user: userId,
      post: { $in: postIds }
    }).select("post");

    // Convert to Set for fast lookup
    const likedPostIds = new Set(
      likedPosts.map(like => like.post.toString())
    );

    // 👉 Step 4: Attach isLiked
    const finalPosts = posts.map(post => ({
      ...post.toObject(),
      isLiked: likedPostIds.has(post._id.toString())
    }));

    // Step 5: Send response
    res.status(200).json({
      posts: finalPosts,
      lastId: posts.length > 0 ? posts[posts.length - 1]._id : null,
      hasMore: posts.length === limit
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Internal server error"
    });
  }
};






// ================== FOLLOW BASED FEED ==================
exports.getFeed = async (req, res) => {
  try {
    const myId = req.user.id;

    const following = await Follow.find({ follower: myId })
      .select("following");

    const followingIds = following.map(f => f.following);

    const posts = await Post.find({
      createdBy: { $in: followingIds }
    })
      .populate("createdBy", "name profilePicture")
      .sort({ createdAt: -1 });

    res.status(200).json(posts);

  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};





// ================== SINGLE POST ==================
exports.getSinglePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
      .populate("createdBy", "name profilePicture");

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.status(200).json(post);

  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};







// ================== USER PROFILE POSTS ) ==================
exports.getUserPosts = async (req, res) => {
  try {
    const userId = req.params.userId;
    const currentUser = req.user.id;

    const posts = await Post.find({ createdBy: userId })
      .populate("createdBy", "name profilePicture")
      .sort({ createdAt: -1 });

    // add isLiked
    const finalPosts = await Promise.all(
      posts.map(async (post) => {
        const liked = await Like.exists({
          user: currentUser,
          post: post._id
        });

        return {
          ...post.toObject(),
          isLiked: !!liked
        };
      })
    );

    res.status(200).json(finalPosts);

  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};







// ================== UPDATE POST ==================
exports.updatePost = async (req, res) => {
  try {
    const { content, images } = req.body;

    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    post.content = content || post.content;
    post.images = images || post.images;

    const updatedPost = await post.save();

    res.status(200).json(updatedPost);

  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};











// ================== DELETE POST ==================
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await post.deleteOne();

    res.status(200).json({ message: "Post deleted" });

  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};














/*
Post.find() → সব post আনে

populate("createdBy") → user info attach করে

.sort({ createdAt: -1 }) → newest first

Like.exists() → current user like করেছে কিনা।
*/