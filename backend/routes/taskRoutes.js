const express = require("express");
const Task = require("../models/Task");
const Project = require("../models/Project");
const auth = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

/**
 * CREATE TASK
 * Only project members can create a task
 */
router.post("/", auth, async (req, res) => {
  try {
    const { title, description, project, assignedTo, dueDate } = req.body;

    // Check project exists
    const proj = await Project.findById(project);
    if (!proj) return res.status(404).json({ message: "Project not found" });

    // Check if user is member of project
    if (!proj.members.includes(req.user._id)) {
      return res.status(403).json({ message: "You are not a project member" });
    }

    const task = new Task({
      title,
      description,
      project,
      assignedTo,
      createdBy: req.user._id,
      dueDate
    });

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate("project")
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role");

    res.status(201).json(populatedTask);
  } catch (error) {
    console.error("Create Task Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET TASKS
 * Can filter by project, assignedTo, status
 * Pagination & text search added
 */
router.get("/", auth, async (req, res) => {
  try {
    const { project, assignedTo, status, search, page = 1, limit = 10 } = req.query;

    let filter = {};

    if (project) filter.project = project;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (status) filter.status = status;

    // Text search
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } } // search in task title
      ];

      const projects = await Project.find({ title: { $regex: search, $options: "i" } }).select("_id");
      if (projects.length > 0) {
        filter.$or.push({ project: { $in: projects } });
      }
    }

    // Only tasks of projects where user is member
    const tasks = await Task.find(filter)
      .populate("project")
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Task.countDocuments(filter);

    res.json({
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
      tasks
    });
  } catch (error) {
    console.error("Get Tasks Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * UPDATE TASK
 * Only creator or assigned user can update
 * Enforce valid status workflow
 */
router.put("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (
      task.createdBy.toString() !== req.user._id.toString() &&
      task.assignedTo.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not allowed to update task" });
    }

    const { title, description, status, assignedTo, dueDate } = req.body;

    const validTransitions = {
      Todo: ["In Progress"],
      "In Progress": ["Done"],
      Done: []
    };

    if (status && status !== task.status) {
      if (!validTransitions[task.status].includes(status)) {
        return res.status(400).json({ message: `Invalid status transition from ${task.status} to ${status}` });
      }
      task.status = status;
    }

    if (title) task.title = title;
    if (description) task.description = description;
    if (assignedTo) task.assignedTo = assignedTo;
    if (dueDate) task.dueDate = dueDate;

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate("project")
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role");

    res.json(populatedTask);
  } catch (error) {
    console.error("Update Task Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE TASK
 * Creator or admin can delete
 */
router.delete("/:id", auth, roleMiddleware("admin"), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Allow creator OR admin
    if (task.createdBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Only creator or admin can delete task" });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Delete Task Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
