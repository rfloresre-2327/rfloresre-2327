const express = require('express');
const router = express.Router();
const quoteController = require('../controllers/quoteController');
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');

router.post('/', requireAuth, quoteController.crearCompra);
router.get('/mis-compras', requireAuth, quoteController.misCompras);

// Dashboard Gerencial y Operativo
router.get('/admin/dashboard', requireAdmin, quoteController.obtenerDashboardAdmin);

module.exports = router;