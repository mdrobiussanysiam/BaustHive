



const mongoose = require("mongoose");

const storySchema = mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },

  type: {
    type: String,
    enum: ["text", "image", "video"],
    required: true
  },

  content: {
    type: String // text or media URL
  },

  backgroundColor: {
    type: String // for text story
  },

  viewers: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  ],

  expiresAt: {
    type: Date,
    required: true
  }

}, { timestamps: true });


//  Auto delete after 24 hours
storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Story", storySchema);