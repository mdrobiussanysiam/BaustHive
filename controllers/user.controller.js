


const User = require('../models/user.model');
const Post = require('../models/post.model');
const Like = require('../models/like.model');
const Follow = require('../models/follow.model');




// ================== SEARCH USERS ==================
exports.searchUsers = async (req, res) => {
  try {
    const searchQuery = req.query.q || "";
    

    if (searchQuery.trim() === "") {
      return res.status(200).json({ users: [] });
    }


    const users = await User.find({
      name: { $regex: searchQuery, $options: "i" } 
    })
    .select('name profilePicture') 
    .limit(15);

    res.status(200).json({ users });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};


// ================== GET SUGGESTED USERS (PAGINATED) ==================
exports.getSuggestedUsers = async (req, res) => {
  try {
    const myId = req.user.id;
    
    // Pagination params
    const limit = parseInt(req.query.limit) || 10;
    const lastId = req.query.lastId;

    let query = { _id: { $ne: myId } };
    
    if (lastId) {
      query._id = { $ne: myId, $lt: lastId };
    }

    const users = await User.find(query)
      .select('name profilePicture')
      .sort({ _id: -1 }) 
      .limit(limit);

    const myFollowings = await Follow.find({ follower: myId }).select('following');
    const followingIds = myFollowings.map(f => f.following.toString());

    const suggestedUsers = users.map(user => ({
      _id: user._id,
      name: user.name,
      profilePicture: user.profilePicture,
      isFollowing: followingIds.includes(user._id.toString())
    }));

    res.status(200).json({
      users: suggestedUsers,
      lastId: users.length > 0 ? users[users.length - 1]._id : null,
      hasMore: users.length === limit 
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.updateUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      name,
      varsityId,
      profilePicture,
      department,
      designation,
      bio,
      email,
      dateOfBirth,
      gender,
      phoneNumber
    } = req.body;

    const user= await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (phoneNumber && phoneNumber !== user.phoneNumber) {
       const phoneExist = await User.findOne({ phoneNumber });
       if (phoneExist) return res.status(400).json({ message: "Phone number already in use" });
    }

    user.name = name || user.name;
    user.profilePicture = profilePicture || user.profilePicture;
    user.bio = bio || user.bio;
    user.department = department || user.department;
    user.dateOfBirth = dateOfBirth || user.dateOfBirth;
    user.gender = gender || user.gender;
    user.phoneNumber = phoneNumber || user.phoneNumber;

    const updatedUser = await user.save();

    res.status(200).json(updatedUser);

  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.getUser = async (req, res) => {

  try {
    const { userId } = req.params;
    const myId = req.user.id;

    const person = await User.findById(userId);
    if (!person) {
      return res.status(404).json({ message: "User not found" });
    }

    const followersCount = await Follow.countDocuments({ following: userId });
    const followingCount = await Follow.countDocuments({ follower: userId });
    const postsCount = await Post.countDocuments({ createdBy: userId });


    const isFollowing = await Follow.exists({ follower: myId, following: userId });

    const personData = person.toObject();
    personData.followersCount = followersCount;
    personData.followingCount = followingCount;
    personData.postsCount = postsCount;
    personData.isFollowing = !!isFollowing;

    res.status(200).json({
      person: personData
    });

  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal server error" });
  }
}



// ================== USER PROFILE POSTS (PAGINATED) ==================
exports.getUserPosts = async (req, res) => {
  try {
    const userId = req.params.userId;
    const currentUser = req.user.id;

    // Query params for pagination
    const limit = parseInt(req.query.limit) || 10;
    const lastId = req.query.lastId;

    let query = { createdBy: userId };
    if (lastId) {
      query._id = { $lt: lastId };
    }

    const posts = await Post.find(query)
      .populate("createdBy", "name profilePicture")
      .sort({ _id: -1 })
      .limit(limit);

    const postIds = posts.map(post => post._id);
    const likedPosts = await Like.find({
      user: currentUser,
      post: { $in: postIds }
    }).select("post");

    const likedPostIds = new Set(likedPosts.map(like => like.post.toString()));

    const finalPosts = posts.map(post => ({
      ...post.toObject(),
      isLiked: likedPostIds.has(post._id.toString())
    }));

    res.status(200).json({
      posts: finalPosts,
      lastId: posts.length > 0 ? posts[posts.length - 1]._id : null,
      hasMore: posts.length === limit
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};
