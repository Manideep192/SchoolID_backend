import express from "express";
import multer from "multer";
import { School } from "../models/index.js";
import { verifyAccessToken } from "../middleware/auth.js"; // ✅ named import
import checkRole from "../middleware/checkRole.js";

const router = express.Router();
const upload = multer({ dest: "uploads/logos/" });

// ✅ Create school - only super_admin can do this
router.post(
  "/",
  verifyAccessToken,                  // verifies token
  checkRole(["super_admin"]),         // checks role
  upload.single("logo"),
  async (req, res) => {
    try {
      const { name, email, address, theme_key } = req.body;
      const logo = req.file ? req.file.path : null;

      const school = await School.create({
        name,
        email,
        address,
        logo,
        theme_key,
      });

      return res.json(school);
    } catch (err) {
      console.error("Error creating school:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// ✅ Get school (super_admin or same-school user)
router.get("/:id", verifyAccessToken, async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id);
    if (!school) {
      return res.status(404).json({ error: "School not found" });
    }

    if (
      req.user.role !== "super_admin" &&
      req.user.school_id !== school.id
    ) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.json(school);
  } catch (err) {
    console.error("Error fetching school:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
