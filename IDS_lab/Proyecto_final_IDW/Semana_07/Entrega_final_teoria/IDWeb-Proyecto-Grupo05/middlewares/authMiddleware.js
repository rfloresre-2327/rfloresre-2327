/**
 * Middlewares de Autorización Jerárquica (RBAC 3 Niveles)
 * CLIENTE < ADMIN < SUPER_ADMIN (Gerente General)
 */

const requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({
    ok: false,
    mensaje: 'Debes iniciar sesión para realizar esta acción.'
  });
};

// Permite acceso tanto a ADMIN operativo como a SUPER_ADMIN
const requireAdmin = (req, res, next) => {
  if (
    req.session &&
    req.session.userId &&
    (req.session.userRole === 'ADMIN' || req.session.userRole === 'SUPER_ADMIN')
  ) {
    return next();
  }
  return res.status(403).json({
    ok: false,
    mensaje: 'Acceso restringido: se requiere perfil de Administrador.'
  });
};

// Permite acceso EXCLUSIVO al Gerente General / Super Administrador
const requireSuperAdmin = (req, res, next) => {
  if (req.session && req.session.userId && req.session.userRole === 'SUPER_ADMIN') {
    return next();
  }
  return res.status(403).json({
    ok: false,
    mensaje: 'Acción exclusiva del Gerente General (SUPER_ADMIN).'
  });
};

module.exports = {
  requireAuth,
  requireAdmin,
  requireSuperAdmin
};