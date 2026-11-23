const bcrypt = require('bcryptjs');
const db = require('../database/db');

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { nombre, email, password, empresa, role } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'Nombre, correo electrónico y contraseña son obligatorios.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        status: 'fail',
        message: 'La contraseña debe tener al menos 8 caracteres.'
      });
    }

    // Verificar si el correo ya existe usando consulta parametrizada ($1)
    const userExists = await db.query('SELECT id FROM usuarios WHERE email = $1', [
      email.trim().toLowerCase()
    ]);

    if (userExists.rows.length > 0) {
      return res.status(409).json({
        status: 'fail',
        message: 'El correo electrónico ya está registrado.'
      });
    }

    // Hashing unidireccional con salado (10 salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10);
    const validRole = role === 'admin' ? 'admin' : 'cliente';

    const insertQuery = `
      INSERT INTO usuarios (nombre, email, empresa, role, password_hash)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, nombre, email, empresa, role, creado_en
    `;

    const values = [
      nombre.trim(),
      email.trim().toLowerCase(),
      empresa && empresa.trim() !== '' ? empresa.trim() : 'Cliente Particular',
      validRole,
      hashedPassword
    ];

    const result = await db.query(insertQuery, values);

    res.status(201).json({
      status: 'success',
      message: 'Usuario registrado exitosamente en PostgreSQL.',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'Debe ingresar correo electrónico y contraseña.'
      });
    }

    const result = await db.query(
      'SELECT id, nombre, email, empresa, role, password_hash FROM usuarios WHERE email = $1',
      [email.trim().toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        status: 'fail',
        message: 'Credenciales inválidas.'
      });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        status: 'fail',
        message: 'Credenciales inválidas.'
      });
    }

    // Guardar estado de sesión en el servidor
    req.session.userId = user.id;
    req.session.userName = user.nombre;
    req.session.userEmail = user.email;
    req.session.role = user.role;

    const { password_hash, ...safeUser } = user;

    res.status(200).json({
      status: 'success',
      message: 'Inicio de sesión exitoso.',
      data: safeUser
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/perfil (Ruta protegida)
exports.getProfile = async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, nombre, email, empresa, role, creado_en FROM usuarios WHERE id = $1',
      [req.session.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'fail',
        message: 'Usuario no encontrado.'
      });
    }

    res.status(200).json({
      status: 'success',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout (Ruta protegida)
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        status: 'error',
        message: 'Error al cerrar la sesión.'
      });
    }
    res.clearCookie('connect.sid');
    return res.status(200).json({
      status: 'success',
      message: 'Sesión cerrada correctamente.'
    });
  });
};