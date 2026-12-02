const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireSuperAdmin } = require('../middlewares/authMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', authController.me);

// Rutas exclusivas de Gerencia General (SUPER_ADMIN)
router.get('/usuarios', requireSuperAdmin, authController.listarUsuarios);
router.put('/usuarios/:id/rol', requireSuperAdmin, authController.cambiarRol);

module.exports = router;