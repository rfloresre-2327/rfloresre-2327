const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { requireAdmin } = require('../middlewares/authMiddleware');

router.get('/', productController.getProductos);
router.get('/tiendas', productController.getTiendas);

// Rutas protegidas para ADMIN y SUPER_ADMIN
router.post('/', requireAdmin, productController.createProducto);
router.put('/:id/stock', requireAdmin, productController.reabastecerStock);
router.put('/:id/oferta', requireAdmin, productController.actualizarOferta);
router.delete('/:id', requireAdmin, productController.deleteProducto);

module.exports = router;