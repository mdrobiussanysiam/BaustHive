

const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/middleware");
const storyController = require("../controllers/story.controller");

router.post("/", protect, storyController.createStory);
router.get("/", protect, storyController.getStories);
router.post("/view/:storyId", protect, storyController.viewStory);
router.delete("/:storyId", protect, storyController.deleteStory);

module.exports = router;