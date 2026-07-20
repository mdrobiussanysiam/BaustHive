const Comment = require("../models/comment.model");
const Post = require("../models/post.model");


// ================================
// HELPER → Get all nested replies
// ================================

async function getAllNestedCommentIds(commentId) {
  // session রিমুভ করা হয়েছে
  const children = await Comment.find({ parentComment: commentId }).select("_id");

  let ids = [];

  for (const child of children) {
    ids.push(child._id.toString());
    const nested = await getAllNestedCommentIds(child._id);
    ids = ids.concat(nested);
  }

  return ids;
}







// ================================
// CREATE COMMENT / REPLY
// ================================

exports.createComment = async ({ content, postId, userId, parentComment }) => {
  const comment = await Comment.create({
    content,
    post: postId,
    user: userId,
    parentComment: parentComment || null
  });

  if (parentComment) {
    await Comment.findByIdAndUpdate(parentComment, {
      $inc: { replyCount: 1 }
    });
  }

  await Post.findByIdAndUpdate(postId, {
    $inc: { commentsCount: 1 }
  });

  const populatedComment = await Comment.findById(comment._id)
    .populate("user", "name profilePicture");

  return populatedComment;
};


// ================================
// GET COMMENTS (pagination)
// ================================

exports.getComments = async (postId, limit = 10, lastId = null) => {
  let query = {
    post: postId,
    parentComment: null
  };

  if (lastId) {
    query._id = { $lt: lastId };
  }

  return await Comment.find(query)
    .populate("user", "name profilePicture")
    .sort({ _id: -1 })
    .limit(limit);
};


// ================================
// GET REPLIES
// ================================

exports.getReplies = async (commentId) => {
  return await Comment.find({ parentComment: commentId })
    .populate("user", "name profilePicture")
    .sort({ createdAt: 1 });
};


// ================================
// DELETE COMMENT + ALL NESTED
// ================================





exports.deleteComment = async (commentId, userId) => {
  // session.startTransaction() রিমুভ করা হয়েছে
  try {
    const comment = await Comment.findOne({
      _id: commentId,
      user: userId
    });

    if (!comment) {
      return null; // কমেন্ট না পেলে null রিটার্ন করবে
    }

    const nestedIds = await getAllNestedCommentIds(commentId);
    const allIds = [comment._id.toString(), ...nestedIds];

    const totalDeleted = allIds.length;

    // যদি রিপ্লাই হয়, মেইন কমেন্টের কাউন্ট কমবে
    if (comment.parentComment) {
      await Comment.findByIdAndUpdate(
        comment.parentComment,
        { $inc: { replyCount: -1 } }
      );
    }

    // পোস্টের মেইন commentsCount কমবে
    await Post.findByIdAndUpdate(
      comment.post,
      { $inc: { commentsCount: -totalDeleted } } 
    );

    // কমেন্ট এবং তার সব রিপ্লাই ডিলিট হবে
    await Comment.deleteMany(
      { _id: { $in: allIds } }
    );

    return { deletedCount: totalDeleted };

  } catch (err) {
    console.log("Delete Error in Service:", err); // টার্মিনালে এরর দেখার জন্য
    throw err;
  }
};