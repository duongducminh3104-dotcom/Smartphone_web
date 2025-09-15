const express = require("express");
const router = express.Router();

// Admin routes placeholder
router.get("/test", (req, res) => {
  res.json({ message: "Admin routes working" });
});

module.exports = router;
