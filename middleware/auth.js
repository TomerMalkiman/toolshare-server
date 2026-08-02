/**
 * middleware/auth.js
 * מגן על מסכי כתיבה (פרסום כלי / ביקורת / טיפ) - דורש התחברות.
 * גם מזין לכל תבנית EJS את משתמש הסשן (currentUser) כדי שה-header ידע להציג "התחבר" או "שלום, X".
 */

function attachUser(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
}

function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.session.flash = { type: 'error', message: 'יש להתחבר כדי לגשת לעמוד זה.' };
    return res.redirect('/login');
  }
  next();
}

module.exports = { attachUser, requireLogin };
