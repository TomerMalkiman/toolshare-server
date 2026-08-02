/**
 * routes/reviewsRoutes.js
 */
const express = require('express');
const router = express.Router();
const reviewsController = require('../controllers/reviewsController');
const { requireLogin } = require('../middleware/auth');

router.get('/', reviewsController.list);
router.get('/new', requireLogin, reviewsController.showForm);
router.post('/new', requireLogin, reviewsController.create);

module.exports = router;
