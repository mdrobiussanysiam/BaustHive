

const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/middleware");
const commentController = require("../controllers/comment.controller");


router.get("/replies/:commentId", protect, commentController.getReplies);

// post comments
router.get("/:postId", protect, commentController.getComments);

// create comment or reply
router.post("/", protect, commentController.createComment);

// delete comment
router.delete("/:commentId", protect, commentController.deleteComment);

// update comment
router.put("/:commentId", protect, commentController.updateComment);

module.exports = router;

