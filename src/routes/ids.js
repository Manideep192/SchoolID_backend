import express from "express";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import bwipjs from "bwip-js";
import { Student } from "../models/index.js";
import { verifyAccessToken } from "../middleware/auth.js"; // ✅ named import
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// ✅ Generate student ID card (school_admin, staff)
router.get(
  "/generate/:studentId",
  verifyAccessToken,
  checkRole(["school_admin", "staff"]),
  async (req, res) => {
    try {
      const student = await Student.findByPk(req.params.studentId);

      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      // Ensure same school or super_admin
      if (
        req.user.role !== "super_admin" &&
        req.user.school_id !== student.school_id
      ) {
        return res.status(403).json({ error: "Forbidden" });
      }

      // Initialize PDF
      const doc = new PDFDocument({ size: [288, 432] });
      const buffers = [];

      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => {
        const pdfData = Buffer.concat(buffers);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${student.student_code}.pdf"`
        );
        res.send(pdfData);
      });

      // Basic details
      doc.fontSize(14).text(student.name || "Name", 20, 20);
      doc.fontSize(12).text(`Class: ${student.class || ""}`, 20, 40);

      // Generate QR Code (links to verification route)
      const qrDataUrl = await QRCode.toDataURL(
        `${process.env.BASE_URL || "http://localhost:4000"}/api/verify/${student.id}`
      );
      doc.image(qrDataUrl, 20, 80, { width: 80, height: 80 });

      // Generate barcode
      const barcodeBuffer = await bwipjs.toBuffer({
        bcid: "code128",
        text: student.student_code || "NA",
        scale: 2,
        height: 10,
        includetext: true,
      });
      doc.image(barcodeBuffer, 120, 80, { width: 140, height: 40 });

      // Finalize the PDF
      doc.end();
    } catch (err) {
      console.error("Error generating ID card:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
