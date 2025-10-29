import express from "express";
import { Template } from "../models/index.js";
import { verifyAccessToken } from "../middleware/auth.js"; // ✅ named import
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// ✅ Create template (only school_admin can do this)
router.post(
  "/",
  verifyAccessToken,
  checkRole(["school_admin"]),
  async (req, res) => {
    try {
      const { key, name, side, content_json } = req.body;
      const template = await Template.create({
        key,
        name,
        side,
        content_json,
      });
      res.json(template);
    } catch (err) {
      console.error("Error creating template:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// ✅ Get template by key (multiple roles allowed)
router.get(
  "/:key",
  verifyAccessToken,
  checkRole(["super_admin", "school_admin", "staff", "viewer"]),
  async (req, res) => {
    try {
      const template = await Template.findByPk(req.params.key);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      res.json(template);
    } catch (err) {
      console.error("Error fetching template:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
