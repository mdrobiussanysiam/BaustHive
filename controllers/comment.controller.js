



const commentService = require("../services/comment.service");

exports.createComment = async (req, res) => {
  try {
    const { content, postId, parentComment } = req.body;
    const userId = req.user.id;

    const comment = await commentService.createComment({
      content,
      postId,
      userId,
      parentComment
    });

    res.status(201).json(comment);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.getComments = async (req, res) => {
  try {
    const postId = req.params.postId;
    const limit = parseInt(req.query.limit) || 10;
    const lastId = req.query.lastId;

    const comments = await commentService.getComments(postId, limit, lastId);

    res.status(200).json(comments);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.getReplies = async (req, res) => {
  try {
    const replies = await commentService.getReplies(req.params.commentId);
    res.status(200).json(replies);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.deleteComment = async (req, res) => {
  try {
    const deleted = await commentService.deleteComment(
      req.params.commentId,
      req.user.id
    );

    if (!deleted) {
      return res.status(404).json({ message: "Comment not found" });
    }

    res.status(200).json({ message: "Deleted successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.updateComment = async (req, res) => {
  try {
    const updated = await commentService.updateComment({
      commentId: req.params.commentId,
      userId: req.user.id,
      content: req.body.content
    });

    if (!updated) {
      return res.status(404).json({ message: "Not found or unauthorized" });
    }

    res.status(200).json(updated);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal server error" });
  }
};