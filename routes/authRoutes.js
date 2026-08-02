/**
 * routes/authRoutes.js
 * שכבת ה-Router: מגדירה אילו כתובות (URL + מתודת HTTP) מפעילות אילו פונקציות ב-controller.
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/register', authController.showRegisterForm);
router.post('/register', authController.register);

router.get('/login', authController.showLoginForm);
router.post('/login', authController.login);

router.post('/logout', authController.logout);

module.exports = router;
