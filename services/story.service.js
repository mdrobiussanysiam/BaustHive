


const Story = require("../models/story.model");

exports.createStory = async ({ userId, type, content, backgroundColor }) => {

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const story = await Story.create({
    user: userId,
    type,
    content,
    backgroundColor,
    expiresAt
  });

  return story;
};


exports.getStories = async (userIds) => {
  // friends + self stories
  const stories = await Story.find({
    user: { $in: userIds }
  })
    .populate("user", "name profilePicture")
    .sort({ createdAt: -1 });

  return stories;
};


exports.viewStory = async (storyId, userId) => {
  await Story.findByIdAndUpdate(
    storyId,
    { $addToSet: { viewers: userId } } // prevent duplicate
  );
};


exports.deleteStory = async (storyId, userId) => {
  const story = await Story.findOne({
    _id: storyId,
    user: userId
  });

  if (!story) return null;

  await story.deleteOne();
  return story;
};