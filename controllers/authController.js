const bcrypt = require('bcryptjs');
const db = require('../database/db');

// POST /api/auth/register (Consultas parametrizadas $1, $2, $3, $4)
exports.register = async (req, res) => {
  try {
    const { nombre, email, password, solicita_admin } = req.body;
    if (!nombre || !email || !password) {
      return res.status(400).json({ message: 'Complete todos los campos obligatorios.' });
    }

    const existe = await db.query('SELECT id FROM usuarios WHERE email = $1', [email.toLowerCase().trim()]);
    if (existe.rows.length > 0) {
      return res.status(409).json({ message: 'El correo electrónico ya está registrado.' });
    }

    // Si es el primer usuario registrado en la BD, se le asigna SUPER_ADMIN automáticamente
    const conteo = await db.query('SELECT COUNT(*)::int AS total FROM usuarios');
    const esPrimerUsuario = conteo.rows[0].total === 0;
    const rolInicial = esPrimerUsuario ? 'SUPER_ADMIN' : 'CLIENTE';

    const hash = await bcrypt.hash(password, 10);
    const result = await db.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol, solicita_admin)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nombre, email, rol, solicita_admin`,
      [nombre.trim(), email.toLowerCase().trim(), hash, rolInicial, Boolean(solicita_admin)]
    );

    req.session.usuario = result.rows[0];
    return res.status(201).json({
      message: esPrimerUsuario
        ? 'Cuenta creada como Gerente General (SUPER_ADMIN).'
        : 'Registro exitoso.',
      usuario: result.rows[0]
    });
  } catch (err) {
    console.error('Error en register:', err);
    return res.status(500).json({ message: 'Error al registrar usuario.' });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await db.query(
      'SELECT id, nombre, email, password_hash, rol FROM usuarios WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    const user = result.rows[0];
    const valido = await bcrypt.compare(password, user.password_hash);
    if (!valido) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    const sessionUser = { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol };
    req.session.usuario = sessionUser;
    return res.json({ message: 'Bienvenido', usuario: sessionUser });
  } catch (err) {
    console.error('Error en login:', err);
    return res.status(500).json({ message: 'Error al iniciar sesión.' });
  }
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Sesión cerrada correctamente.' });
  });
};

// GET /api/auth/me
exports.me = (req, res) => {
  if (!req.session || !req.session.usuario) {
    return res.json({ autenticado: false });
  }
  return res.json({ autenticado: true, usuario: req.session.usuario });
};

// GET /api/auth/usuarios (Solo SUPER_ADMIN)
exports.listarUsuarios = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, nombre, email, rol, solicita_admin, creado_en FROM usuarios ORDER BY id ASC'
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error al listar usuarios.' });
  }
};

// PUT /api/auth/usuarios/:id/rol (Solo SUPER_ADMIN)
exports.cambiarRol = async (req, res) => {
  try {
    const { id } = req.params;
    const { rol } = req.body;

    if (!['CLIENTE', 'ADMIN'].includes(rol)) {
      return res.status(400).json({ message: 'Rol no permitido.' });
    }
    if (Number(id) === req.session.usuario.id) {
      return res.status(400).json({ message: 'No puedes cambiar tu propio rol de Gerente General.' });
    }

    const result = await db.query(
      'UPDATE usuarios SET rol = $1, solicita_admin = FALSE WHERE id = $2 RETURNING id, nombre, email, rol',
      [rol, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    return res.json({ message: `Rol actualizado a ${rol}`, usuario: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ message: 'Error al actualizar el rol.' });
  }
};