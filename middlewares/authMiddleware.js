// Middleware 1: Verifica usuario autenticado (CLIENTE, ADMIN o SUPER_ADMIN)
exports.requireAuth = (req, res, next) => {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({ message: 'Debe iniciar sesión para continuar.' });
  }
  next();
};

// Middleware 2: Verifica rol operativo ADMIN o SUPER_ADMIN
exports.requireAdmin = (req, res, next) => {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({ message: 'No autenticado.' });
  }
  const { rol } = req.session.usuario;
  if (rol !== 'ADMIN' && rol !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Acceso denegado: requiere rol de Administrador.' });
  }
  next();
};

// Middleware 3: Verifica rol exclusivo SUPER_ADMIN (Gerente General)
exports.requireSuperAdmin = (req, res, next) => {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({ message: 'No autenticado.' });
  }
  if (req.session.usuario.rol !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Acceso exclusivo de Gerencia General (SUPER_ADMIN).' });
  }
  next();
};