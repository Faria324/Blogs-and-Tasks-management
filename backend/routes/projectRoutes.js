const express = require("express");
const Project = require("../models/Project");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * =========================
 * GET ALL PROJECTS
 * Returns all projects where user is a member
 * =========================
 */
router.get("/", auth, async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate("members", "name email role")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    console.error("Get Projects Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * =========================
 * CREATE PROJECT
 * Creator is automatically a member
 * =========================
 */
router.post("/", auth, async (req, res) => {
  try {
    const { title, description, dueDate, members } = req.body;

    if (!title) return res.status(400).json({ message: "Title is required" });

    const project = new Project({
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : null,
      members: members && members.length > 0 ? [...members, req.user._id] : [req.user._id],
      createdBy: req.user._id
    });

    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate("members", "name email role")
      .populate("createdBy", "name email role");

    res.status(201).json(populatedProject);
  } catch (err) {
    console.error("Create Project Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * =========================
 * UPDATE PROJECT
 * Only creator can update title, description, dueDate
 * =========================
 */
router.put("/:id", auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (project.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Only creator can update project" });

    project.title = req.body.title || project.title;
    project.description = req.body.description || project.description;
    project.dueDate = req.body.dueDate ? new Date(req.body.dueDate) : project.dueDate;

    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate("members", "name email role")
      .populate("createdBy", "name email role");

    res.json(populatedProject);
  } catch (err) {
    console.error("Update Project Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * =========================
 * DELETE PROJECT
 * Only creator can delete
 * =========================
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (project.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Only creator can delete project" });

    await project.deleteOne();
    res.json({ message: "Project deleted successfully" });
  } catch (err) {
    console.error("Delete Project Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * =========================
 * UPDATE PROJECT PROGRESS
 * =========================
 */
router.put("/:id/progress", auth, async (req, res) => {
  try {
    const { progress } = req.body;

    if (!["No Progress", "In Progress", "Completed"].includes(progress))
      return res.status(400).json({ message: "Invalid progress value" });

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    project.progress = progress;
    await project.save();

    res.json({ message: "Progress updated", progress: project.progress });
  } catch (err) {
    console.error("Update Progress Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * =========================
 * ADD MEMBER TO PROJECT
 * Only creator can add
 * =========================
 */
router.post("/:id/add-member", auth, async (req, res) => {
  try {
    const { userId } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (project.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Only creator can add members" });

    if (project.members.includes(userId))
      return res.status(400).json({ message: "User already a member" });

    project.members.push(userId);
    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate("members", "name email role")
      .populate("createdBy", "name email role");

    res.json({ message: "Member added successfully", project: populatedProject });
  } catch (err) {
    console.error("Add Member Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
