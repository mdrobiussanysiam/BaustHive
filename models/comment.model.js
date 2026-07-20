



const mongoose = require("mongoose");

const commentSchema = mongoose.Schema({

  content: {
    type: String,
    required: true,
    trim: true
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
    required: true,
    index: true
  },

  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Comment",
    default: null
  },

  commentsCount: {
    type: Number,
    default: 0
  },

  replyCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// index for fast queries
commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ parentComment: 1 });

module.exports = mongoose.model("Comment", commentSchema);