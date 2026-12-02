const db = require('../database/db');

// GET /api/productos
exports.getProductos = async (req, res) => {
  try {
    const esSuperAdmin = req.session?.usuario?.rol === 'SUPER_ADMIN';
    const camposCosto = esSuperAdmin ? 'precio_costo,' : '';
    const result = await db.query(
      `SELECT id, codigo, nombre, categoria, unidad, descripcion, ${camposCosto}
              precio, en_oferta, precio_oferta, stock
       FROM productos
       ORDER BY id ASC`
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('Error en getProductos:', err);
    return res.status(500).json({ message: 'Error al obtener productos.' });
  }
};

// GET /api/productos/tiendas
exports.getTiendas = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM tiendas ORDER BY id ASC');
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error al obtener tiendas.' });
  }
};

// POST /api/productos (Solo ADMIN o SUPER_ADMIN - parametrizado $1..$9)
exports.createProducto = async (req, res) => {
  try {
    const { codigo, nombre, categoria, unidad, descripcion, precio_costo, precio, stock } = req.body;
    if (!codigo || !nombre || !categoria || !unidad || precio == null) {
      return res.status(400).json({ message: 'Faltan campos obligatorios del producto.' });
    }

    const result = await db.query(
      `INSERT INTO productos (codigo, nombre, categoria, unidad, descripcion, precio_costo, precio, stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        codigo.trim().toUpperCase(),
        nombre.trim(),
        categoria.trim(),
        unidad.trim(),
        descripcion || '',
        Number(precio_costo || 0),
        Number(precio),
        Number(stock || 0)
      ]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Ya existe un producto con ese código.' });
    }
    return res.status(500).json({ message: 'Error al registrar producto.' });
  }
};

// PUT /api/productos/:id/stock (Reabastecer stock parametrizado)
exports.reabastecerStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { cantidad } = req.body;
    const result = await db.query(
      'UPDATE productos SET stock = stock + $1 WHERE id = $2 RETURNING *',
      [Number(cantidad || 20), id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Producto no encontrado.' });
    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Error al actualizar stock.' });
  }
};

// PUT /api/productos/:id/oferta (Activar/desactivar oferta parametrizado)
exports.actualizarOferta = async (req, res) => {
  try {
    const { id } = req.params;
    const { en_oferta, precio_oferta } = req.body;
    const result = await db.query(
      'UPDATE productos SET en_oferta = $1, precio_oferta = $2 WHERE id = $3 RETURNING *',
      [Boolean(en_oferta), en_oferta ? Number(precio_oferta) : null, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Producto no encontrado.' });
    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Error al actualizar oferta.' });
  }
};

// DELETE /api/productos/:id
exports.deleteProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM productos WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Producto no encontrado.' });
    return res.json({ message: 'Producto eliminado correctamente.' });
  } catch (err) {
    return res.status(500).json({ message: 'No se puede eliminar un producto con ventas asociadas.' });
  }
};