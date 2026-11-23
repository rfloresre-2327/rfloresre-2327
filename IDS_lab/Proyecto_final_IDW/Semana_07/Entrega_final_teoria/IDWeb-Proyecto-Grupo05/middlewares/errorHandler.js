const errorHandler = (err, req, res, next) => {
  console.error('Error del Servidor:', err.stack);

  // Manejo de errores comunes de PostgreSQL (ej. clave duplicada)
  if (err.code === '23505') {
    return res.status(409).json({
      status: 'fail',
      message: 'Ya existe un registro con ese identificador o correo único en la base de datos.'
    });
  }

  res.status(err.statusCode || 500).json({
    status: 'error',
    message: err.message || 'Error interno del servidor'
  });
};

module.exports = errorHandler;