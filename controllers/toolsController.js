/**
 * controllers/toolsController.js
 * בקר עבור טבלת tools: מסך רשימה (קריאה) ומסך טופס (כתיבה).
 */
const Tool = require('../models/Tool');

const CATEGORY_LABELS = {
  drill: 'מקדחות',
  ladder: 'סולמות',
  garden: 'כלי גינה',
  saw: 'כלי חיתוך',
  general: 'כלים כלליים'
};

async function list(req, res) {
  const tools = await Tool.findAll();
  const toolsWithLabels = tools.map(function (t) {
    return Object.assign({}, t, { categoryLabel: CATEGORY_LABELS[t.category] || t.category });
  });
  res.render('tools/list', { title: 'כלים', active: 'tools', tools: toolsWithLabels });
}

function showForm(req, res) {
  res.render('tools/form', { title: 'פרסום כלי', active: 'tools', errors: null, values: {} });
}

async function create(req, res) {
  const { tool_name, category, description, condition_status, deposit_amount, owner_name, phone, neighborhood, notes } = req.body;
  const errors = [];

  if (!tool_name || tool_name.trim().length < 3) errors.push('שם הכלי חייב לכלול לפחות 3 תווים.');
  if (!CATEGORY_LABELS[category]) errors.push('יש לבחור קטגוריה מהרשימה.');
  if (!description || description.trim().length < 20) errors.push('התיאור חייב לכלול לפחות 20 תווים.');
  if (!owner_name || !owner_name.trim()) errors.push('יש למלא שם מלא.');
  if (!phone || !/^0[2-9]\d{7,8}$/.test(phone.trim())) errors.push('מספר טלפון לא תקין.');
  if (!neighborhood || !neighborhood.trim()) errors.push('יש למלא שכונה.');

  if (errors.length > 0) {
    return res.render('tools/form', { title: 'פרסום כלי', active: 'tools', errors, values: req.body });
  }

  await Tool.create({
    toolName: tool_name.trim(),
    category,
    description: description.trim(),
    conditionStatus: condition_status,
    depositAmount: parseInt(deposit_amount, 10) || 0,
    ownerName: owner_name.trim(),
    phone: phone.trim(),
    neighborhood: neighborhood.trim(),
    notes: notes ? notes.trim() : null
  });

  req.session.flash = { type: 'success', message: 'הכלי פורסם בהצלחה!' };
  res.redirect('/tools');
}

module.exports = { list, showForm, create, CATEGORY_LABELS };
