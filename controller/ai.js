const path = require("path");
const fs = require("fs");
const Offer = require("../models/Offer");
const ScamCompany = require("../models/scamCompany"); // Capitalize to match file
const initializeGemini = require("../middleware/initializeGemini");
const {
  analyzeText,
  extractSuspiciousKeywords,
} = require("../services/ruleEngine");
const {
  extractTextFromPDF,
  extractTextFromImage,
} = require("../services/textExtractor");
const { analyzeWithGemini } = require("../services/aiAnalyzer"); // <-- FIXED

require("dotenv").config();
const geminiModel = initializeGemini(process.env.GEMINI_API_KEY);

// ✅ ai controller function
async function ai(req, res) {
  try {
    const {
      offerLetterTimeframeDays,
      interviewConducted,
      paymentDemanded,
      communicationChannel,
      companyName,
    } = req.body;

    // --- Extract text ---
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    const extractedText =
      fileExt === ".pdf"
        ? await extractTextFromPDF(req.file.path)
        : await extractTextFromImage(req.file.path);

    // --- Rule Engine ---
    const ruleScore = analyzeText(extractedText);
    const suspiciousKeywords = extractSuspiciousKeywords(extractedText);

    // --- AI Analysis ---
    const aiAnalysis = await analyzeWithGemini(
      geminiModel,
      extractedText,
      {
        offerLetterTimeframeDays,
        interviewConducted,
        paymentDemanded,
        communicationChannel,
      },
      ruleScore
    );

    let finalScore = Math.round((ruleScore + aiAnalysis.score) / 2);

    // --- Scam DB Check ---
    const scamCompany = await ScamCompany.findOne({
      email: new RegExp(
        extractedText.match(/[\w\.-]+@[\w\.-]+\.\w+/gi)?.[0] || "",
        "i"
      ),
    });

    if (scamCompany) {
      aiAnalysis.verdict = "Likely Fake";
      finalScore = 95;
    }

    // --- Save Offer ---
    const offer = new Offer({
      fileName: req.file.originalname,
      extractedText,
      offerLetterTimeframeDays: parseInt(offerLetterTimeframeDays),
      interviewConducted,
      paymentDemanded,
      communicationChannel,
      ruleScore,
      aiVerdict: aiAnalysis.verdict,
      aiScore: aiAnalysis.score,
      finalScore,
      topReasons: aiAnalysis.topReasons,
      suspiciousKeywords,
      advice: aiAnalysis.advice,
      companyName,
      ipAddress: req.ip,
    });

    await offer.save();
    fs.unlinkSync(req.file.path);

    // --- Render Result ---
    res.render("result", {
      verdict: aiAnalysis.verdict,
      finalScore,
      ruleScore,
      aiScore: aiAnalysis.score,
      topReasons: aiAnalysis.topReasons,
      suspiciousKeywords,
      advice: aiAnalysis.advice,
      companyName,
    });
  } catch (err) {
    console.error("Error:", err);
    res.render("error", { message: "Analysis failed. Please try again." });
  }
}

module.exports = { ai };
