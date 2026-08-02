/**
 * routes/tipsRoutes.js
 */
const express = require('express');
const router = express.Router();
const tipsController = require('../controllers/tipsController');
const { requireLogin } = require('../middleware/auth');

router.get('/', tipsController.list);
router.get('/new', requireLogin, tipsController.showForm);
router.post('/new', requireLogin, tipsController.create);

module.exports = router;
