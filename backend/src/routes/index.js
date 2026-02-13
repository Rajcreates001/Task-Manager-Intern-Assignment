import express from "express";
import authRoutes from "./auth.js";
import taskRoutes from "./tasks.js";

const router = express.Router();
const API_VERSION = "v1";

router.use(`/api/${API_VERSION}/auth`, authRoutes);
router.use(`/api/${API_VERSION}/tasks`, taskRoutes);

router.get(`/api/${API_VERSION}/health`, (req, res) => {
  res.json({ success: true, message: "API is running", version: API_VERSION });
});

export default router;
