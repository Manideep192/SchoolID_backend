import express from "express";
import multer from "multer";
import xlsx from "xlsx";
import { Student } from "../models/index.js";
import { verifyAccessToken } from "../middleware/auth.js"; // ✅ named import
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// Configure multer for photo and excel uploads
const upload = multer({ dest: "uploads/photos/" });
const excelUpload = multer({ dest: "uploads/excels/" });

// Helper: Generate student code YEAR-CLASS-ROLL
function genStudentCode(data) {
  const year = new Date().getFullYear();
  const cls = data.class || "NA";
  const roll = String(data.roll || Math.floor(Math.random() * 9999)).padStart(
    3,
    "0"
  );
  return `${year}-${cls}-${roll}`;
}

// ✅ Create single student (allowed: school_admin, staff)
router.post(
  "/",
  verifyAccessToken,
  checkRole(["school_admin", "staff"]),
  upload.single("photo"),
  async (req, res) => {
    try {
      const { name, class: cls, roll, dob, blood_group } = req.body;
      const school_id = req.user.school_id;
      const photo_path = req.file ? req.file.path : null;
      const student_code = genStudentCode({ class: cls, roll });

      const student = await Student.create({
        school_id,
        name,
        class: cls,
        roll,
        dob,
        blood_group,
        photo_path,
        student_code,
      });

      res.json(student);
    } catch (err) {
      console.error("Error creating student:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// ✅ Upload Excel (allowed: school_admin, staff)
router.post(
  "/upload",
  verifyAccessToken,
  checkRole(["school_admin", "staff"]),
  excelUpload.single("file"),
  async (req, res) => {
    try {
      const school_id = req.user.school_id;
      const workbook = xlsx.readFile(req.file.path);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = xlsx.utils.sheet_to_json(sheet);

      const created = [];

      for (const row of rows) {
        const student_code = genStudentCode(row);
        const student = await Student.create({
          school_id,
          name: row.name,
          class: row.class,
          roll: row.roll,
          dob: row.dob,
          blood_group: row.blood_group,
          student_code,
        });
        created.push(student);
      }

      res.json({ created: created.length, students: created });
    } catch (err) {
      console.error("Excel upload error:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// ✅ List students (roles: super_admin, school_admin, staff, viewer)
router.get(
  "/",
  verifyAccessToken,
  checkRole(["super_admin", "school_admin", "staff", "viewer"]),
  async (req, res) => {
    try {
      const where = {};
      if (req.user.role !== "super_admin") {
        where.school_id = req.user.school_id;
      }

      const students = await Student.findAll({ where, limit: 1000 });
      res.json(students);
    } catch (err) {
      console.error("Error fetching students:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
