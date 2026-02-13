import { validationResult } from "express-validator";

/**
 * Runs after express-validator: if there are errors, respond 400 with first message.
 */
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array()[0];
    const message = first?.msg || "Validation failed";
    return res.status(400).json({ success: false, message });
  }
  next();
}
