import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "change-me-in-production";
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || "7d";

function signToken(id) {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

/**
 * POST /api/v1/auth/register
 * Body: { name, email, password }
 */
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const user = await User.create({
      name: (name || "").trim(),
      email: (email || "").toLowerCase().trim(),
      password,
    });
    const token = signToken(user._id);
    const u = await User.findById(user._id).select("_id name email role");
    res.status(201).json({
      success: true,
      message: "User registered successfully.",
      token,
      user: u,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/auth/login
 * Body: { email, password }
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase().trim() }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }
    const token = signToken(user._id);
    const u = await User.findById(user._id).select("_id name email role");
    res.json({
      success: true,
      message: "Logged in successfully.",
      token,
      user: u,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/auth/me - current user (protected)
 */
export async function me(req, res, next) {
  try {
    res.json({ success: true, user: req.user });
  } catch (err) {
    next(err);
  }
}
