const express = require("express");
const multer = require("multer");
const pdf = require("pdf-parse/lib/pdf-parse.js");
const auth = require("../middleware/auth");
const { analyze } = require("../utils/matcher");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post("/", auth, upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a PDF resume" });
    }
    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({ message: "Only PDF files are allowed" });
    }
    const jd = (req.body.jd || "").trim();
    if (jd.length < 80) {
      return res.status(400).json({ message: "Please paste the full job description" });
    }

    const data = await pdf(req.file.buffer);
    const text = data.text.replace(/\s+/g, " ").trim();
    if (text.length < 50) {
      return res.status(400).json({
        message: "Could not read text from this PDF. Is it a scanned image?",
      });
    }

    const result = analyze(text, jd, data.numpages);
    if (result.error) return res.status(400).json({ message: result.error });

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;