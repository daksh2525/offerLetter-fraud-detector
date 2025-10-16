const express = require('express')
const dashboardRoutes = express.Router()
dashboardRoutes.get('/dashboard', async (req, res) => {
  const recentOffers = await Offer.find().sort({ createdAt: -1 }).limit(20);
  const totalAnalyzed = await Offer.countDocuments();
  const likely_fake = await Offer.countDocuments({ aiVerdict: 'Likely Fake' });
  res.render('dashboard', { recentOffers, totalAnalyzed, likely_fake });
});
module.exports = dashboardRoutes;