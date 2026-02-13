import Task from "../models/Task.js";

/**
 * GET /api/v1/tasks
 * User: own tasks only. Admin: all tasks.
 */
export async function getTasks(req, res, next) {
  try {
    const filter = req.user.role === "admin" ? {} : { createdBy: req.user._id };
    const tasks = await Task.find(filter).sort({ createdAt: -1 }).lean();
    res.json(tasks);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/tasks/:id
 */
export async function getTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }
    if (req.user.role !== "admin" && task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }
    res.json(task);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/tasks
 * Body: { title }
 */
export async function createTask(req, res, next) {
  try {
    const title = (req.body.title || "").trim();
    if (!title) {
      return res.status(400).json({ success: false, message: "Title is required." });
    }
    const task = await Task.create({
      title,
      createdBy: req.user._id,
    });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/v1/tasks/:id
 * Body: { title?, completed? }
 */
export async function updateTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }
    if (req.user.role !== "admin" && task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }
    if (typeof req.body.title !== "undefined") {
      const t = String(req.body.title).trim();
      if (!t) return res.status(400).json({ success: false, message: "Title cannot be empty." });
      task.title = t;
    }
    if (typeof req.body.completed !== "undefined") task.completed = Boolean(req.body.completed);
    await task.save();
    res.json(task);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/v1/tasks/:id
 */
export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }
    if (req.user.role !== "admin" && task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }
    await Task.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Task deleted." });
  } catch (err) {
    next(err);
  }
}
