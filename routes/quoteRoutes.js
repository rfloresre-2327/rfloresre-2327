const express = require('express');
const router = express.Router();
const quoteController = require('../controllers/quoteController');
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');

router.post('/', requireAuth, quoteController.crearCotizacion);
router.get('/mis-pedidos', requireAuth, quoteController.getMisPedidos);
router.get('/admin/resumen', requireAdmin, quoteController.getResumenAdmin);

module.exports = router;