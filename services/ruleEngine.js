const scamIndicators = [
  // Financial red flags
  /\b(upfront|deposit|refundable|processing fee)\b/gi,
  /\b(stipend|salary).*(\d{5,}|\d{2,}000)/gi,   // suspiciously high pay

  // Guarantee / overpromise
  /\b(guaranteed|secured|assured|permanent|PPI|direct job|100% placement)\b/gi,

  // Vague buzzwords
  /\b(latest technologies|real[- ]world projects|unique opportunity)\b/gi,

  // Fake legitimacy
  /\b(ISO 9001|certified company|confidential offer)\b/gi,

  // Missing process
  /\b(no interview|required immediately|direct selection)\b/gi,
];

const legitimateIndicators = [
  /\b(duration|start date|end date|stipend|tasks|responsibilities)\b/gi,
  /\b(hr|human resources|manager|mentor|supervisor)\b/gi,
  /\b(agreement|nda|bond)\b/gi,
];

function analyzeText(text) {
  if (!text) return 0;

  let suspiciousCount = 0;
  let legitimateCount = 0;

  scamIndicators.forEach((pattern) => {
    const matches = text.match(pattern);
    if (matches) suspiciousCount += matches.length;
  });

  legitimateIndicators.forEach((pattern) => {
    const matches = text.match(pattern);
    if (matches) legitimateCount += matches.length;
  });

  // Weight scam signals more heavily
  const score = suspiciousCount * 20 - legitimateCount * 5;

  console.log("Suspicious Count:", suspiciousCount);
  console.log("Legitimate Count:", legitimateCount);

  return Math.max(0, Math.min(100, score));
}

function extractSuspiciousKeywords(text) {
  const keywords = [];
  scamIndicators.forEach((pattern) => {
    const matches = text.match(pattern);
    if (matches) keywords.push(...matches);
  });
  return [...new Set(keywords)].slice(0, 10);
}
module.exports = {analyzeText , extractSuspiciousKeywords}