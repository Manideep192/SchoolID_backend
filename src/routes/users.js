import express from "express";
import bcrypt from "bcryptjs";
import { User, School } from "../models/index.js";
import { verifyAccessToken } from '../middleware/auth.js'; // ✅ fixed import
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// ✅ Create user (super_admin or school_admin)
router.post(
  "/",
  verifyAccessToken,
  checkRole(["super_admin", "school_admin"]),
  async (req, res) => {
    try {
      const { name, email, password, role, school_id } = req.body;

      // 🔒 Validation
      if (!name || !email) {
        return res.status(400).json({ error: "Name and email are required" });
      }

      // 🚫 School admin restrictions
      if (req.user.role === "school_admin") {
        if (role === "super_admin") {
          return res.status(403).json({ error: "Forbidden role" });
        }

        if (school_id && school_id !== req.user.school_id) {
          return res
            .status(403)
            .json({ error: "Cannot assign to a different school" });
        }
      }

      // 🔍 Check for existing user
      const existing = await User.findOne({ where: { email } });
      if (existing) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // 🔐 Hash password (default fallback)
      const hash = await bcrypt.hash(password || "changeme", 10);

      // 🧑‍🏫 Create user
      const user = await User.create({
        name,
        email,
        password: hash,
        role: role || "viewer",
        school_id: school_id || req.user.school_id,
      });

      // ✅ Return safe user info (omit password)
      res.json({
        message: "User created successfully",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          school_id: user.school_id,
        },
      });
    } catch (err) {
      console.error("Error creating user:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// ✅ List users (super_admin sees all, school_admin sees only own)
router.get(
  "/",
  verifyAccessToken,
  checkRole(["super_admin", "school_admin"]),
  async (req, res) => {
    try {
      const where =
        req.user.role === "super_admin"
          ? {}
          : { school_id: req.user.school_id };

      const users = await User.findAll({
        where,
        attributes: ["id", "name", "email", "role", "school_id"],
        order: [["id", "ASC"]],
      });

      res.json(users);
    } catch (err) {
      console.error("Error fetching users:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
