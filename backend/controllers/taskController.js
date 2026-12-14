const mongoose = require("mongoose");
const Task = require("../models/Task");

const ALLOWED_STATUSES = ["pending", "in_progress", "completed"];

async function createTask(req, res) {
  try {
    const { title, description = "", status = "pending", isCompleted } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be pending, in_progress, or completed",
      });
    }

    const finalCompleted =
      typeof isCompleted === "boolean" ? isCompleted : status === "completed";
    const finalStatus = finalCompleted ? "completed" : status;

    const task = await Task.create({
      userId: req.user.id,
      title: title.trim(),
      description: String(description).trim(),
      status: finalStatus,
      isCompleted: finalCompleted,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("Create task error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function getTasks(req, res) {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const status = req.query.status || "";
    const sort = req.query.sort || "desc";

    // Validate pagination, filter, and sort parameters
    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ success: false, message: "Invalid page number" });
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: "Limit must be between 1 and 100" });
    }
    if (status && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid task status" });
    }
    if (sort !== "asc" && sort !== "desc") {
      return res.status(400).json({ success: false, message: "Sort must be asc or desc" });
    }

    const filter = { userId: req.user.id };
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;
    const totalRecords = await Task.countDocuments(filter);
    const tasks = await Task.find(filter)
      .sort({ createdAt: sort === "asc" ? 1 : -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      tasks,
      currentPage: page,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
      pageSize: limit,
    });
  } catch (error) {
    console.error("Get tasks error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function getTaskById(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const task = await Task.findOne({ _id: id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    return res.status(200).json({ success: true, task });
  } catch (error) {
    console.error("Get task error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function updateTask(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const { title, description, status, isCompleted } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ success: false, message: "Task title cannot be empty" });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      updates.description = String(description).trim();
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Status must be pending, in_progress, or completed",
        });
      }
      updates.status = status;
      updates.isCompleted = status === "completed";
    }

    if (isCompleted !== undefined) {
      if (typeof isCompleted !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isCompleted must be true or false",
        });
      }
      updates.isCompleted = isCompleted;
      if (status === undefined) {
        updates.status = isCompleted ? "completed" : "pending";
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide title, description, status, or isCompleted to update",
      });
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Update task error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function deleteTask(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const deletedTask = await Task.findOneAndDelete({
      _id: id,
      userId: req.user.id,
    });

    if (!deletedTask) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
