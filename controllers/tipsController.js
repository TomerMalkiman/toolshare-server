/**
 * controllers/tipsController.js
 * בקר עבור טבלת maintenance_tips (עצמאית).
 */
const MaintenanceTip = require('../models/MaintenanceTip');

const CATEGORY_LABELS = {
  drill: 'מקדחות',
  ladder: 'סולמות',
  garden: 'כלי גינה',
  saw: 'כלי חיתוך',
  general: 'כלים כלליים'
};

async function list(req, res) {
  const tips = await MaintenanceTip.findAll();
  const tipsWithLabels = tips.map(function (t) {
    return Object.assign({}, t, { categoryLabel: CATEGORY_LABELS[t.tool_category] || t.tool_category });
  });
  res.render('tips/list', { title: 'טיפים לתחזוקה', active: 'tips', tips: tipsWithLabels });
}

function showForm(req, res) {
  res.render('tips/form', { title: 'שיתוף טיפ', active: 'tips', errors: null, values: {} });
}

async function create(req, res) {
  const { tool_category, title, tip_text, difficulty_level, author_name, estimated_time_minutes } = req.body;
  const errors = [];

  if (!CATEGORY_LABELS[tool_category]) errors.push('יש לבחור קטגוריית כלים.');
  if (!title || title.trim().length < 5) errors.push('כותרת הטיפ חייבת לכלול לפחות 5 תווים.');
  if (!tip_text || tip_text.trim().length < 15) errors.push('תוכן הטיפ חייב לכלול לפחות 15 תווים.');
  if (!difficulty_level) errors.push('יש לבחור רמת קושי.');
  if (!author_name || !author_name.trim()) errors.push('יש למלא שם.');
  const minutes = parseInt(estimated_time_minutes, 10);
  if (!minutes || minutes < 1 || minutes > 600) errors.push('יש להזין זמן משוער תקין (בדקות).');

  if (errors.length > 0) {
    return res.render('tips/form', { title: 'שיתוף טיפ', active: 'tips', errors, values: req.body });
  }

  await MaintenanceTip.create({
    toolCategory: tool_category,
    title: title.trim(),
    tipText: tip_text.trim(),
    difficultyLevel: difficulty_level,
    authorName: author_name.trim(),
    estimatedTimeMinutes: minutes
  });

  req.session.flash = { type: 'success', message: 'הטיפ פורסם בהצלחה, תודה שחלקת!' };
  res.redirect('/tips');
}

module.exports = { list, showForm, create };
