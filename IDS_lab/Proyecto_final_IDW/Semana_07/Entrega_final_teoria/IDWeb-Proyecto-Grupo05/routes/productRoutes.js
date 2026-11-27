const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { requireAdmin } = require('../middlewares/authMiddleware');

router.get('/', productController.listarProductosPublico);
router.get('/tiendas', productController.listarTiendas);

// Rutas protegidas para ADMIN y SUPER_ADMIN
router.get('/admin', requireAdmin, productController.listarProductosAdmin);
router.post('/', requireAdmin, productController.crearProducto);
router.put('/:id', requireAdmin, productController.actualizarProducto);

module.exports = router;