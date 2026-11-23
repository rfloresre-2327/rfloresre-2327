const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');

// Endpoints públicos de lectura
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Endpoints protegidos de administración
router.post('/', requireAuth, requireAdmin, productController.createProduct);
router.put('/:id', requireAuth, requireAdmin, productController.updateProduct);
router.delete('/:id', requireAuth, requireAdmin, productController.deleteProduct);

module.exports = router;