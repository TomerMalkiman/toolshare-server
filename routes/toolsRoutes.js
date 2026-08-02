/**
 * routes/toolsRoutes.js
 */
const express = require('express');
const router = express.Router();
const toolsController = require('../controllers/toolsController');
const { requireLogin } = require('../middleware/auth');

router.get('/', toolsController.list);
router.get('/new', requireLogin, toolsController.showForm);
router.post('/new', requireLogin, toolsController.create);

module.exports = router;
