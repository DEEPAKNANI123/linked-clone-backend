const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Post = require("../models/Post");
const User = require("../models/User");

// Create post
router.post("/", auth, async (req, res) => {
  try {
    const { text, image } = req.body;
    if (!text) return res.status(400).json({ msg: "Text required" });

    const user = await User.findById(req.user.id);
    const post = await new Post({
      author: user._id,
      authorName: user.name,
      text,
      image: image || "",
    }).save();

    res.json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get all posts
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: "Server error" });
  }
});

// Edit post
router.put("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: "Not found" });
    if (post.author.toString() !== req.user.id)
      return res.status(403).json({ msg: "Forbidden" });

    post.text = req.body.text || post.text;
    post.image = req.body.image || post.image;
    await post.save();
    res.json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: "Server error" });
  }
});

// Delete post
router.delete("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: "Not found" });
    if (post.author.toString() !== req.user.id)
      return res.status(403).json({ msg: "Forbidden" });

    await post.deleteOne();
    res.json({ msg: "Deleted" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: "Server error" });
  }
});

// Toggle like
router.post("/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: "Not found" });

    const userId = req.user.id;
    const i = post.likes.indexOf(userId);
    if (i === -1) post.likes.push(userId);
    else post.likes.splice(i, 1);
    await post.save();

    res.json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
