const mongoose = require('mongoose')
const offerSchema = new mongoose.Schema({
  fileName: String,
  extractedText: String,
  offerLetterTimeframeDays: Number,
  interviewConducted: String,
  paymentDemanded: String,
  communicationChannel: String,
  ruleScore: Number,
  aiVerdict: String,
  aiScore: Number,
  finalScore: Number,
  topReasons: [String],
  suspiciousKeywords: [String],
  advice: String,
  userEmail: String,
  companyName: String,
  ipAddress: String,
  createdAt: { type: Date, default: Date.now },
  flagged: { type: Boolean, default: false },
});
const Offer = mongoose.model('Offer', offerSchema);
module.exports = Offer