const express = require("express");
const multer = require("multer");
const pdf = require("pdf-parse/lib/pdf-parse.js");
const auth = require("../middleware/auth");
const Analysis = require("../models/Analysis");
const { analyze } = require("../utils/matcher");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Analyze a resume against a job description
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

    const saved = await Analysis.create({
      user: req.user.id,
      title: (req.body.title || "Untitled job").trim().slice(0, 80),
      fileName: req.file.originalname,
      score: result.score,
      result,
    });

    res.json({ ...result, id: saved._id, title: saved.title });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// List my past analyses
router.get("/history", auth, async (req, res) => {
  try {
    const list = await Analysis.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select("title fileName score createdAt");
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Open one analysis
router.get("/:id", auth, async (req, res) => {
  try {
    const item = await Analysis.findOne({ _id: req.params.id, user: req.user.id });
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ ...item.result, id: item._id, title: item.title, fileName: item.fileName, createdAt: item.createdAt });
  } catch {
    res.status(404).json({ message: "Not found" });
  }
});

// Delete one analysis
router.delete("/:id", auth, async (req, res) => {
  try {
    const item = await Analysis.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch {
    res.status(404).json({ message: "Not found" });
  }
});

module.exports = router;