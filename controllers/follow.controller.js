



const Follow = require('../models/follow.model');
const User = require('../models/user.model');





exports.toggleFollow = async (req, res) => {

  try {

    const myId = req.user.id;
    const targetId = req.params.userId;

    if (myId === targetId) {
      return res.status(400).json({
        message: "You cannot follow yourself"
      });
    }

    // 🔍 user exists check
    const user = await User.findById(targetId);
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // 🔍 already follow করে কিনা check
    const existingFollow = await Follow.findOne({
      follower: myId,
      following: targetId
    });

    // 🔁 Case 1: already following → UNFOLLOW
    if (existingFollow) {
      await Follow.deleteOne({
        follower: myId,
        following: targetId
      });

      return res.status(200).json({
        message: "Unfollowed",
        isFollowing: false
      });
    }

    // 🔁 Case 2: not following → FOLLOW
    await Follow.create({
      follower: myId,
      following: targetId
    });

    return res.status(200).json({
      message: "Followed",
      isFollowing: true
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Internal server error"
    });
  }
};









//Follow API

exports.followUser = async (req, res) => {
  try {
    const followerId = req.user.id;
    const followingId = req.params.userId;

   
    
    if (followerId === followingId) {
      return res.status(400).json({
        message: "You cannot follow yourself"
      });
    }


    const user = await User.findById(followingId);
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }


    await Follow.create({
      follower: followerId,
      following: followingId
    });

    res.status(200).json({
      message: "Followed successfully"
    });

  } catch (err) {

    if (err.code === 11000) {
      return res.status(400).json({
        message: "Already following"
      });
    }

    console.log(err);
    res.status(500).json({
      message: "Internal server error"
    });
  }
};











//unfollow api

exports.unfollowUser = async (req, res) => {
  try {
    const followerId = req.user.id;
    const followingId = req.params.userId;

    const result = await Follow.findOneAndDelete({
      follower: followerId,
      following: followingId
    });

    if (!result) {
      return res.status(400).json({
        message: "You are not following this user"
      });
    }

    res.status(200).json({
      message: "Unfollowed successfully"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Internal server error"
    });
  }
};













// check mutual or not 
exports.getFollowStatus = async (req, res) => {
  try {
    const myId = req.user.id;
    const targetId = req.params.userId;

    const isFollowing = await Follow.exists({
      follower: myId,
      following: targetId
    });

    const isFollowedBy = await Follow.exists({
      follower: targetId,
      following: myId
    });

    res.status(200).json({
      isFollowing: !!isFollowing,
      isFollowedBy: !!isFollowedBy,
      isMutual: !!(isFollowing && isFollowedBy)
    });

  } catch (err) {
    res.status(500).json({
      message: "Internal server error"
    });
  }
};





// count follower , following
exports.getFollowCounts = async (req, res) => {
  try {
    const userId = req.params.userId;

    const followersCount = await Follow.countDocuments({
      following: userId
    });

    const followingCount = await Follow.countDocuments({
      follower: userId
    });

    res.status(200).json({
      followersCount,
      followingCount
    });

  } catch (err) {
    res.status(500).json({
      message: "Internal server error"
    });
  }
};







// ================== GET FOLLOWERS LIST (PAGINATED) ==================
exports.getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const myId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const lastId = req.query.lastId;

    let query = { following: userId };
    if (lastId) {
      query._id = { $lt: lastId }; // Follow ডকুমেন্টের _id দিয়ে পেজিনেশন
    }

    const follows = await Follow.find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .populate('follower', 'name profilePicture'); // যে ফলো করেছে তার ডাটা নিচ্ছি

    // আমি এদের কাউকে ফলো করি কি না চেক করা
    const myFollowings = await Follow.find({ follower: myId }).select('following');
    const myFollowingIds = myFollowings.map(f => f.following.toString());

    const users = follows.map(f => {
      const user = f.follower;
      return {
        _id: user._id,
        name: user.name,
        profilePicture: user.profilePicture,
        isFollowing: myFollowingIds.includes(user._id.toString())
      };
    });

    res.status(200).json({
      users: users,
      lastId: follows.length > 0 ? follows[follows.length - 1]._id : null,
      hasMore: follows.length === limit
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ================== GET FOLLOWING LIST (PAGINATED) ==================
exports.getFollowingList = async (req, res) => {
  try {
    const { userId } = req.params;
    const myId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const lastId = req.query.lastId;

    let query = { follower: userId };
    if (lastId) {
      query._id = { $lt: lastId };
    }

    const follows = await Follow.find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .populate('following', 'name profilePicture'); // যাকে ফলো করেছে তার ডাটা নিচ্ছি

    const myFollowings = await Follow.find({ follower: myId }).select('following');
    const myFollowingIds = myFollowings.map(f => f.following.toString());

    const users = follows.map(f => {
      const user = f.following;
      return {
        _id: user._id,
        name: user.name,
        profilePicture: user.profilePicture,
        isFollowing: myFollowingIds.includes(user._id.toString())
      };
    });

    res.status(200).json({
      users: users,
      lastId: follows.length > 0 ? follows[follows.length - 1]._id : null,
      hasMore: follows.length === limit
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};