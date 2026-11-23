const express = require('express');
const router = express.Router();
const quoteController = require('../controllers/quoteController');
const { requireAuth } = require('../middlewares/authMiddleware');

router.use(requireAuth);

router.get('/', quoteController.getUserQuotes);
router.post('/', quoteController.createQuote);

module.exports = router;