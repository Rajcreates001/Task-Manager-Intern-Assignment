import { body, param } from "express-validator";
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import express from "express";

const router = express.Router();

router.use(protect);

const mongoId = param("id").isMongoId().withMessage("Invalid task ID");

router.get("/", getTasks);
router.get("/:id", mongoId, validate, getTask);
router.post(
  "/",
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 500 }).withMessage("Title too long"),
  validate,
  createTask
);
router.put(
  "/:id",
  mongoId,
  body("title").optional().trim().isLength({ max: 500 }).withMessage("Title too long"),
  body("completed").optional().isBoolean().withMessage("completed must be boolean"),
  validate,
  updateTask
);
router.delete("/:id", mongoId, validate, deleteTask);

export default router;
