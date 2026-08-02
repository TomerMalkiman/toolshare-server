/**
 * controllers/authController.js
 * שכבת הבקר (Controller) לתהליכי הרשמה/התחברות/יציאה.
 * מקבל בקשות מה-router, קורא לפונקציית ה-model המתאימה, ומחליט אילו נתונים להעביר ל-view.
 */
const bcrypt = require('bcrypt');
const User = require('../models/User');

const SALT_ROUNDS = 10;

function showRegisterForm(req, res) {
  res.render('auth/register', { title: 'הרשמה', errors: null, values: {} });
}

async function register(req, res) {
  const { username, password, city, neighborhood, birth_year, occupation } = req.body;
  const errors = [];

  if (!username || username.trim().length < 3) {
    errors.push('שם משתמש חייב לכלול לפחות 3 תווים.');
  }
  if (!password || password.length < 6) {
    errors.push('הסיסמה חייבת לכלול לפחות 6 תווים.');
  }
  if (!city || !neighborhood || !occupation) {
    errors.push('יש למלא עיר, שכונה ועיסוק.');
  }
  const birthYearNum = parseInt(birth_year, 10);
  const currentYear = new Date().getFullYear();
  if (!birthYearNum || birthYearNum < currentYear - 100 || birthYearNum > currentYear - 16) {
    errors.push('יש להזין שנת לידה תקינה.');
  }

  if (errors.length === 0) {
    const existing = await User.findByUsername(username.trim());
    if (existing) {
      errors.push('שם המשתמש הזה כבר תפוס, בחר שם אחר.');
    }
  }

  if (errors.length > 0) {
    return res.render('auth/register', { title: 'הרשמה', errors, values: req.body });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const userId = await User.create({
    username: username.trim(),
    passwordHash,
    city: city.trim(),
    neighborhood: neighborhood.trim(),
    birthYear: birthYearNum,
    occupation: occupation.trim()
  });

  req.session.user = { id: userId, username: username.trim() };
  req.session.flash = { type: 'success', message: 'ההרשמה הושלמה בהצלחה! ברוך הבא ל-ToolShare.' };
  res.redirect('/');
}

function showLoginForm(req, res) {
  res.render('auth/login', { title: 'התחברות', error: null, values: {} });
}

async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.render('auth/login', { title: 'התחברות', error: 'יש למלא שם משתמש וסיסמה.', values: req.body });
  }

  const user = await User.findByUsername(username.trim());
  if (!user) {
    return res.render('auth/login', { title: 'התחברות', error: 'שם משתמש או סיסמה שגויים.', values: req.body });
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    return res.render('auth/login', { title: 'התחברות', error: 'שם משתמש או סיסמה שגויים.', values: req.body });
  }

  req.session.user = { id: user.id, username: user.username };
  req.session.flash = { type: 'success', message: `שלום ${user.username}, התחברת בהצלחה.` };
  res.redirect('/');
}

function logout(req, res) {
  req.session.destroy(function () {
    res.redirect('/');
  });
}

module.exports = { showRegisterForm, register, showLoginForm, login, logout };
