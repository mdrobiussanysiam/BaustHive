

const mongoose = require('mongoose');

const postSchema = mongoose.Schema({
  
  content: {
    type: String,
    trim: true
  },

  images: [
    {
      type: String
    }
  ],

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  likesCount: {
    type: Number,
    default: 0
  },

  commentsCount: {
    type: Number,
    default: 0
  }

}, { timestamps: true });


//index for fast query
postSchema.index({ createdBy: 1 });
postSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Post", postSchema);