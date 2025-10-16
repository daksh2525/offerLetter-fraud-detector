const express = require("express");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });
const { ai } = require("../controller/ai");

const postRoutes = express.Router();

postRoutes.post("/analyze", upload.single("offerFile"), ai);

module.exports = postRoutes;
