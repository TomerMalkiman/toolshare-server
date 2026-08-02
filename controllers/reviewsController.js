/**
 * controllers/reviewsController.js
 * בקר עבור טבלת reviews (עצמאית - tool_name הוא טקסט חופשי, לא foreign key).
 */
const Review = require('../models/Review');

async function list(req, res) {
  const reviews = await Review.findAll();
  res.render('reviews/list', { title: 'ביקורות', active: 'reviews', reviews });
}

function showForm(req, res) {
  res.render('reviews/form', { title: 'כתיבת ביקורת', active: 'reviews', errors: null, values: {} });
}

async function create(req, res) {
  const { tool_name, reviewer_name, rating, comment, neighborhood, would_recommend } = req.body;
  const errors = [];

  if (!tool_name || !tool_name.trim()) errors.push('יש למלא את שם הכלי עליו כתובה הביקורת.');
  if (!reviewer_name || !reviewer_name.trim()) errors.push('יש למלא שם.');
  const ratingNum = parseInt(rating, 10);
  if (!ratingNum || ratingNum < 1 || ratingNum > 5) errors.push('יש לבחור דירוג בין 1 ל-5.');
  if (!comment || comment.trim().length < 10) errors.push('הביקורת חייבת לכלול לפחות 10 תווים.');
  if (!neighborhood || !neighborhood.trim()) errors.push('יש למלא שכונה.');

  if (errors.length > 0) {
    return res.render('reviews/form', { title: 'כתיבת ביקורת', active: 'reviews', errors, values: req.body });
  }

  await Review.create({
    toolName: tool_name.trim(),
    reviewerName: reviewer_name.trim(),
    rating: ratingNum,
    comment: comment.trim(),
    neighborhood: neighborhood.trim(),
    wouldRecommend: would_recommend === 'on' || would_recommend === 'true'
  });

  req.session.flash = { type: 'success', message: 'תודה על הביקורת!' };
  res.redirect('/reviews');
}

module.exports = { list, showForm, create };
