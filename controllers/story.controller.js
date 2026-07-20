


const storyService = require("../services/story.service");

exports.createStory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, content, backgroundColor } = req.body;

    const story = await storyService.createStory({
      userId,
      type,
      content,
      backgroundColor
    });

    res.status(201).json(story);

  } catch (err) {
    res.status(500).json({ message: "Internal error" });
  }
};


exports.getStories = async (req, res) => {
  try {
    const userId = req.user.id;

    // 🔥 include self + following users
    const followingUsers = await Follow.find({ follower: userId })
      .distinct("following");

    const userIds = [userId, ...followingUsers];

    const stories = await storyService.getStories(userIds);

    res.status(200).json(stories);

  } catch (err) {
    res.status(500).json({ message: "Internal error" });
  }
};


exports.viewStory = async (req, res) => {
  try {
    const storyId = req.params.storyId;
    const userId = req.user.id;

    await storyService.viewStory(storyId, userId);

    res.status(200).json({ message: "Viewed" });

  } catch (err) {
    res.status(500).json({ message: "Internal error" });
  }
};


exports.deleteStory = async (req, res) => {
  try {
    const storyId = req.params.storyId;
    const userId = req.user.id;

    const deleted = await storyService.deleteStory(storyId, userId);

    if (!deleted) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(200).json({ message: "Deleted" });

  } catch (err) {
    res.status(500).json({ message: "Internal error" });
  }
};