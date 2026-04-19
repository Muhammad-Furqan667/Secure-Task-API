const Task = require("../models/Task.model");

// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Task title is required.",
      });
    }

    const task = await Task.create({
      title,
      description,
      status,
      userId: req.user._id, // Automatically assigned from JWT
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while creating task.",
      error: error.message,
    });
  }
};

// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    // Only fetch tasks belonging to the logged-in user
    const tasks = await Task.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while fetching tasks.",
      error: error.message,
    });
  }
};

// @route   PATCH /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    // Check if task exists
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    // Ensure the task belongs to the logged-in user (authorization check)
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this task.",
      });
    }

    const { title, description, status } = req.body;

    // Only update provided fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      task: updatedTask,
    });
  } catch (error) {
    // Handle invalid MongoDB ObjectId format
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID format.",
      });
    }
    res.status(500).json({
      success: false,
      message: "Server error while updating task.",
      error: error.message,
    });
  }
};

// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    // Check if task exists
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    // Ensure the task belongs to the logged-in user
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this task.",
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID format.",
      });
    }
    res.status(500).json({
      success: false,
      message: "Server error while deleting task.",
      error: error.message,
    });
  }
};

module.exports = { createTask, getTasks, updateTask, deleteTask };
