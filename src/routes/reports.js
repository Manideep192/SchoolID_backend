import express from "express";
import { Student, Subscription } from "../models/index.js";
import { verifyAccessToken } from "../middleware/auth.js"; // ✅ named import
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// ✅ Enrollment stats (super_admin, school_admin, staff, viewer)
router.get(
  "/enrollment",
  verifyAccessToken,
  checkRole(["super_admin", "school_admin", "staff", "viewer"]),
  async (req, res) => {
    try {
      const school_id = req.user.school_id;

      const where =
        req.user.role === "super_admin" ? {} : { school_id: school_id };

      const count = await Student.count({ where });

      res.json({ total_students: count });
    } catch (err) {
      console.error("Error fetching enrollment data:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// ✅ Subscriptions list (super_admin, school_admin)
router.get(
  "/subscriptions",
  verifyAccessToken,
  checkRole(["super_admin", "school_admin"]),
  async (req, res) => {
    try {
      const school_id = req.user.school_id;

      const where =
        req.user.role === "super_admin" ? {} : { school_id: school_id };

      const subscriptions = await Subscription.findAll({ where });

      res.json(subscriptions);
    } catch (err) {
      console.error("Error fetching subscriptions:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
