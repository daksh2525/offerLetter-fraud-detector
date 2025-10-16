const { GoogleGenerativeAI } = require("@google/generative-ai");

// ============================================================================
// 1️⃣ Initialize Gemini
// ============================================================================
function initializeGemini(apiKey) {
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    console.warn("⚠️ GEMINI_API_KEY not set - using fallback");
    return null;
  }
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ model: "gemini-pro" });
  } catch (err) {
    console.warn("⚠️ Gemini init failed, fallback will be used:", err.message);
    return null;
  }
}

// ============================================================================
// 2️⃣ Analyze With Gemini (Primary AI)
// ============================================================================
async function analyzeWithGemini(model, extractedText, studentInputs, ruleScore) {
  if (!model) {
    console.log("📊 Gemini not available. Using fallback...");
    return fallbackAnalysis(extractedText, studentInputs, ruleScore);
  }

  try {
    const prompt = `You are an internship offer letter fraud detection expert.
Return ONLY JSON in this format:
{
  "verdict": "Genuine" | "Suspicious" | "Likely Fake",
  "score": <0-100>,
  "topReasons": ["reason1","reason2"],
  "suspiciousKeywords": ["word1","word2"],
  "advice": "guidance"
}

TEXT: "${extractedText.substring(0, 2000)}"
Inputs: ${JSON.stringify(studentInputs)}
Rule Score: ${ruleScore}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found from Gemini");

    return { ...JSON.parse(jsonMatch[0]), aiUsed: true };
  } catch (error) {
    console.error("⚠️ Gemini AI Error:", error.message);
    return fallbackAnalysis(extractedText, studentInputs, ruleScore);
  }
}

// ============================================================================
// 3️⃣ Fallback Analysis (Rule + Heuristics)
// ============================================================================
function fallbackAnalysis(extractedText, studentInputs, ruleScore) {
  let aiScore = ruleScore;
  const reasons = [];
  const keywords = [];

  // --- Payment ---
  if (studentInputs.paymentDemanded === "Yes") {
    aiScore += 25;
    reasons.push("Payment/fee demanded before joining (huge red flag)");
    keywords.push("payment", "fee", "deposit");
  }

  // --- No interview ---
  if (studentInputs.interviewConducted === "No") {
    aiScore += 20;
    reasons.push("No interview conducted");
    keywords.push("no interview");
  }

  // --- Communication ---
  if (["Gmail/Yahoo", "WhatsApp"].includes(studentInputs.communicationChannel)) {
    aiScore += 15;
    reasons.push(`Communication via ${studentInputs.communicationChannel}`);
    keywords.push(studentInputs.communicationChannel);
  }

  // --- Too fast offer ---
  if (studentInputs.offerLetterTimeframeDays < 2) {
    aiScore += 15;
    reasons.push("Offer received extremely quickly");
    keywords.push("urgent");
  }

  // --- Suspicious text scan ---
  const suspiciousPatterns = {
    payment: /(payment|fee|transfer|bank|paypal|upi|gpay)/gi,
    "no interview": /(no interview|direct offer)/gi,
    urgent: /(urgent|immediate|asap)/gi,
    unrealistic: /(₹[0-9]+k|salary.*[0-9]{5,})/gi,
  };

  Object.entries(suspiciousPatterns).forEach(([key, pattern]) => {
    if (pattern.test(extractedText)) {
      keywords.push(key);
      aiScore += 10;
    }
  });

  // --- Legitimate text indicators (reduce score) ---
  const legitimateIndicators = [
    /internship agreement/gi,
    /department|hr|human resources/gi,
    /responsibilities|projects/gi,
  ];
  legitimateIndicators.forEach((p) => {
    if (p.test(extractedText)) aiScore -= 10;
  });

  // --- Final verdict ---
  let verdict = "Likely Genuine";
  if (aiScore >= 70) verdict = "Likely Fake";
  else if (aiScore >= 40) verdict = "Suspicious";

  if (!reasons.length) {
    reasons.push(
      verdict === "Likely Genuine"
        ? "No major fraud indicators"
        : "Multiple red flags detected"
    );
  }

  return {
    verdict,
    score: Math.min(100, Math.max(0, aiScore)),
    topReasons: reasons.slice(0, 5),
    suspiciousKeywords: [...new Set(keywords)].slice(0, 10),
    advice:
      verdict === "Likely Fake"
        ? "⚠️ DO NOT PAY ANY MONEY. Verify through official company channels."
        : "Verify with official HR email or company website.",
    aiUsed: false,
  };
}

module.exports = { initializeGemini, analyzeWithGemini, fallbackAnalysis };
