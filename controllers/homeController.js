/**
 * controllers/homeController.js
 * דף הבית - מסך קישור (link screen). מציג טיזרים קצרים מכל טבלה (לא חובה לפי הדרישות, אך מעשיר את החוויה).
 */
const Tool = require('../models/Tool');
const Review = require('../models/Review');
const MaintenanceTip = require('../models/MaintenanceTip');

async function show(req, res) {
  const [tools, reviews, tips] = await Promise.all([
    Tool.findAll(),
    Review.findAll(),
    MaintenanceTip.findAll()
  ]);

  res.render('home', {
    title: 'דף הבית',
    active: 'home',
    stats: {
      toolsCount: tools.length,
      reviewsCount: reviews.length,
      tipsCount: tips.length
    },
    latestTools: tools.slice(0, 3)
  });
}

module.exports = { show };
