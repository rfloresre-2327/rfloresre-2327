const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireSuperAdmin } = require('../middlewares/authMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authController.me);
router.post('/logout', authController.logout);

// Ruta exclusiva del Gerente General (SUPER_ADMIN) para aprobar/quitar administradores
router.put('/usuarios/:id/rol', requireSuperAdmin, authController.cambiarRolUsuario);

module.exports = router;