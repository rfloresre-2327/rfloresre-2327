const requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({
    status: 'fail',
    message: 'Acceso no autorizado. Debe iniciar sesión para realizar esta operación.'
  });
};

const requireAdmin = (req, res, next) => {
  if (req.session && req.session.userId && req.session.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    status: 'fail',
    message: 'Acceso denegado. Se requieren privilegios de administrador de catálogo.'
  });
};

module.exports = { requireAuth, requireAdmin };