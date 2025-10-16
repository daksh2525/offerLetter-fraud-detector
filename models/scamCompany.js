const mongoose = require('mongoose');

const scamCompanySchema = new mongoose.Schema({
  email: { type: String, required: true },
  domain: String,
  companyName: String,
  riskLevel: String,
  reportedAt: { type: Date, default: Date.now },
  reportsCount: { type: Number, default: 1 },
});

module.exports = mongoose.model('ScamCompany', scamCompanySchema);
