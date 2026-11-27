const db = require('../database/db');

// Listar productos activos para clientes (sin exponer costo_compra interno)
exports.listarProductosPublico = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, codigo, nombre, categoria, descripcion, unidad,
              precio, en_oferta, precio_oferta, stock
       FROM productos
       WHERE activo = TRUE
       ORDER BY en_oferta DESC, id ASC`
    );
    return res.json({ ok: true, productos: result.rows });
  } catch (error) {
    console.error('Error listando productos:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error al cargar el catálogo.' });
  }
};

// Listar tiendas físicas para recojo en sede
exports.listarTiendas = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM tiendas ORDER BY id ASC');
    return res.json({ ok: true, tiendas: result.rows });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al cargar las tiendas.' });
  }
};

// ADMIN / SUPER_ADMIN: Listar catálogo completo con costos y stock
exports.listarProductosAdmin = async (req, res) => {
  try {
    const esSuperAdmin = req.session.userRole === 'SUPER_ADMIN';
    const campos = esSuperAdmin
      ? 'id, codigo, nombre, categoria, descripcion, unidad, costo_compra, precio, en_oferta, precio_oferta, stock, activo'
      : 'id, codigo, nombre, categoria, descripcion, unidad, precio, en_oferta, precio_oferta, stock, activo';

    const result = await db.query(`SELECT ${campos} FROM productos ORDER BY stock ASC, id ASC`);
    return res.json({ ok: true, productos: result.rows });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener inventario.' });
  }
};

// ADMIN / SUPER_ADMIN: Crear nuevo producto
exports.crearProducto = async (req, res) => {
  try {
    const {
      codigo,
      nombre,
      categoria,
      descripcion,
      unidad,
      costo_compra,
      precio,
      en_oferta,
      precio_oferta,
      stock
    } = req.body;

    if (!codigo || !nombre || !categoria || !precio) {
      return res.status(400).json({ ok: false, mensaje: 'Código, nombre, categoría y precio son obligatorios.' });
    }

    const costoVal = parseFloat(costo_compra) || parseFloat(precio) * 0.65;
    const ofertaActiva = Boolean(en_oferta) && parseFloat(precio_oferta) > 0;
    const precioOfertaVal = ofertaActiva ? parseFloat(precio_oferta) : null;

    const result = await db.query(
      `INSERT INTO productos (codigo, nombre, categoria, descripcion, unidad, costo_compra, precio, en_oferta, precio_oferta, stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        codigo.trim().toUpperCase(),
        nombre.trim(),
        categoria.trim(),
        (descripcion || 'Material certificado bajo normas técnicas peruanas.').trim(),
        (unidad || 'Unidad').trim(),
        costoVal,
        parseFloat(precio),
        ofertaActiva,
        precioOfertaVal,
        parseInt(stock, 10) || 0
      ]
    );

    return res.status(201).json({ ok: true, mensaje: 'Producto agregado al catálogo.', producto: result.rows[0] });
  } catch (error) {
    console.error('Error creando producto:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error al crear producto (verifica que el código no esté repetido).' });
  }
};

// ADMIN / SUPER_ADMIN: Actualizar stock, precio u oferta de un producto
exports.actualizarProducto = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { stock_agregar, precio, en_oferta, precio_oferta } = req.body;

    const actual = await db.query('SELECT * FROM productos WHERE id = $1', [id]);
    if (actual.rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado.' });
    }

    const prod = actual.rows[0];
    const nuevoStock = prod.stock + (parseInt(stock_agregar, 10) || 0);
    const nuevoPrecio = precio !== undefined && precio !== '' ? parseFloat(precio) : prod.precio;
    const ofertaBool = en_oferta !== undefined ? Boolean(en_oferta) : prod.en_oferta;
    const nuevoPrecioOferta =
      ofertaBool && precio_oferta ? parseFloat(precio_oferta) : ofertaBool ? prod.precio_oferta : null;

    const updated = await db.query(
      `UPDATE productos
       SET stock = $1, precio = $2, en_oferta = $3, precio_oferta = $4
       WHERE id = $5
       RETURNING *`,
      [Math.max(0, nuevoStock), nuevoPrecio, ofertaBool, nuevoPrecioOferta, id]
    );

    return res.json({ ok: true, mensaje: 'Producto actualizado correctamente.', producto: updated.rows[0] });
  } catch (error) {
    console.error('Error actualizando producto:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error al actualizar el producto.' });
  }
};