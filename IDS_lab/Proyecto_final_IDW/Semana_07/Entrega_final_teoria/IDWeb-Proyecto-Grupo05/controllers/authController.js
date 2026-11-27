const bcrypt = require('bcryptjs');
const db = require('../database/db');

// Registro seguro: SIEMPRE crea el usuario como 'CLIENTE'
exports.register = async (req, res) => {
  try {
    const { nombre, email, password, solicita_admin } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Completa nombre, correo y contraseña.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, mensaje: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    const emailLimpio = email.toLowerCase().trim();
    const existe = await db.query('SELECT id FROM usuarios WHERE email = $1', [emailLimpio]);
    if (existe.rows.length > 0) {
      return res.status(409).json({ ok: false, mensaje: 'Ese correo electrónico ya está registrado.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const pideAdmin = Boolean(solicita_admin);

    const result = await db.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol, solicita_admin)
       VALUES ($1, $2, $3, 'CLIENTE', $4)
       RETURNING id, nombre, email, rol, solicita_admin`,
      [nombre.trim(), emailLimpio, passwordHash, pideAdmin]
    );

    const usuario = result.rows[0];
    req.session.userId = usuario.id;
    req.session.userRole = usuario.rol;
    req.session.userName = usuario.nombre;

    return res.status(201).json({
      ok: true,
      mensaje: pideAdmin
        ? 'Cuenta creada como Cliente. Tu solicitud de Administrador queda pendiente de aprobación por Gerencia.'
        : 'Cuenta creada exitosamente.',
      usuario
    });
  } catch (error) {
    console.error('Error en register:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al registrar usuario.' });
  }
};

// Inicio de sesión
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Ingresa correo y contraseña.' });
    }

    const result = await db.query('SELECT * FROM usuarios WHERE email = $1', [email.toLowerCase().trim()]);
    if (result.rows.length === 0) {
      return res.status(401).json({ ok: false, mensaje: 'Correo o contraseña incorrectos.' });
    }

    const usuario = result.rows[0];
    const valido = await bcrypt.compare(password, usuario.password_hash);
    if (!valido) {
      return res.status(401).json({ ok: false, mensaje: 'Correo o contraseña incorrectos.' });
    }

    req.session.userId = usuario.id;
    req.session.userRole = usuario.rol;
    req.session.userName = usuario.nombre;

    return res.json({
      ok: true,
      mensaje: `Bienvenido, ${usuario.nombre}`,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        solicita_admin: usuario.solicita_admin
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno al iniciar sesión.' });
  }
};

// Verificar sesión activa
exports.me = async (req, res) => {
  if (!req.session || !req.session.userId) {
    return res.json({ ok: false, autenticado: false });
  }
  try {
    const result = await db.query(
      'SELECT id, nombre, email, rol, solicita_admin FROM usuarios WHERE id = $1',
      [req.session.userId]
    );
    if (result.rows.length === 0) {
      return res.json({ ok: false, autenticado: false });
    }
    req.session.userRole = result.rows[0].rol;
    return res.json({ ok: true, autenticado: true, usuario: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error verificando sesión.' });
  }
};

// Cerrar sesión
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true, mensaje: 'Sesión cerrada correctamente.' });
  });
};

// EXCLUSIVO SUPER_ADMIN: Cambiar rol entre CLIENTE y ADMIN (o rechazar solicitud)
exports.cambiarRolUsuario = async (req, res) => {
  try {
    const targetId = parseInt(req.params.id, 10);
    const { nuevoRol } = req.body; // 'ADMIN' o 'CLIENTE'

    if (!['ADMIN', 'CLIENTE'].includes(nuevoRol)) {
      return res.status(400).json({ ok: false, mensaje: 'Rol inválido. Solo se permite ADMIN o CLIENTE.' });
    }

    if (targetId === req.session.userId) {
      return res.status(400).json({ ok: false, mensaje: 'El Gerente General no puede degradar su propia cuenta.' });
    }

    // Verificar que no se intente modificar a otro SUPER_ADMIN
    const check = await db.query('SELECT rol, nombre FROM usuarios WHERE id = $1', [targetId]);
    if (check.rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado.' });
    }
    if (check.rows[0].rol === 'SUPER_ADMIN') {
      return res.status(403).json({ ok: false, mensaje: 'No se puede modificar el rol de un Gerente General.' });
    }

    const updated = await db.query(
      `UPDATE usuarios
       SET rol = $1, solicita_admin = FALSE
       WHERE id = $2
       RETURNING id, nombre, email, rol, solicita_admin`,
      [nuevoRol, targetId]
    );

    return res.json({
      ok: true,
      mensaje:
        nuevoRol === 'ADMIN'
          ? `${updated.rows[0].nombre} ahora es Administrador.`
          : `${updated.rows[0].nombre} fue pasado a perfil Cliente.`,
      usuario: updated.rows[0]
    });
  } catch (error) {
    console.error('Error cambiando rol:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error al actualizar el rol del usuario.' });
  }
};