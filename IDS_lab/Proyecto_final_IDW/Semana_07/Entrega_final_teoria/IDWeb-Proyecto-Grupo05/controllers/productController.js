const db = require('../database/db');

// GET /api/productos (Filtrado dinámico con consultas parametrizadas $1, $2)
exports.getAllProducts = async (req, res, next) => {
  try {
    const { categoria, search } = req.query;
    const conditions = [];
    const values = [];

    if (categoria && categoria !== 'Todas') {
      values.push(categoria);
      conditions.push(`categoria = $${values.length}`);
    }

    if (search && search.trim() !== '') {
      values.push(`%${search.trim()}%`);
      conditions.push(
        `(nombre ILIKE $${values.length} OR codigo ILIKE $${values.length} OR descripcion ILIKE $${values.length})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM productos ${whereClause} ORDER BY id ASC`;

    const result = await db.query(sql, values);

    // Convertir precio NUMERIC de PostgreSQL a número flotante JS
    const products = result.rows.map((row) => ({
      ...row,
      precio: parseFloat(row.precio)
    }));

    res.status(200).json({
      status: 'success',
      results: products.length,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/productos/:id
exports.getProductById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ status: 'fail', message: 'ID inválido.' });
    }

    const result = await db.query('SELECT * FROM productos WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'fail',
        message: `No se encontró el producto o servicio con ID ${id}`
      });
    }

    const product = {
      ...result.rows[0],
      precio: parseFloat(result.rows[0].precio)
    };

    res.status(200).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/productos (Protegido)
exports.createProduct = async (req, res, next) => {
  try {
    const { codigo, nombre, categoria, tipo, precio, unidad, stock, descripcion } = req.body;

    if (!codigo || !nombre || !categoria || !precio || !unidad || !descripcion) {
      return res.status(400).json({
        status: 'fail',
        message: 'Todos los campos técnicos del producto/servicio son obligatorios.'
      });
    }

    const sql = `
      INSERT INTO productos (codigo, nombre, categoria, tipo, precio, unidad, stock, descripcion)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      codigo.trim().toUpperCase(),
      nombre.trim(),
      categoria,
      tipo || 'Producto',
      parseFloat(precio),
      unidad.trim(),
      parseInt(stock, 10) || 10,
      descripcion.trim()
    ];

    const result = await db.query(sql, values);
    const created = { ...result.rows[0], precio: parseFloat(result.rows[0].precio) };

    res.status(201).json({
      status: 'success',
      message: 'Producto o servicio registrado en PostgreSQL.',
      data: created
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/productos/:id (Protegido)
exports.updateProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { nombre, categoria, tipo, precio, unidad, stock, descripcion } = req.body;

    const sql = `
      UPDATE productos
      SET nombre = COALESCE($1, nombre),
          categoria = COALESCE($2, categoria),
          tipo = COALESCE($3, tipo),
          precio = COALESCE($4, precio),
          unidad = COALESCE($5, unidad),
          stock = COALESCE($6, stock),
          descripcion = COALESCE($7, descripcion)
      WHERE id = $8
      RETURNING *
    `;

    const values = [
      nombre || null,
      categoria || null,
      tipo || null,
      precio !== undefined ? parseFloat(precio) : null,
      unidad || null,
      stock !== undefined ? parseInt(stock, 10) : null,
      descripcion || null,
      id
    ];

    const result = await db.query(sql, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'fail',
        message: `Producto con ID ${id} no encontrado.`
      });
    }

    const updated = { ...result.rows[0], precio: parseFloat(result.rows[0].precio) };

    res.status(200).json({
      status: 'success',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/productos/:id (Protegido)
exports.deleteProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await db.query('DELETE FROM productos WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'fail',
        message: `Producto con ID ${id} no encontrado.`
      });
    }

    res.status(200).json({
      status: 'success',
      message: `Producto con ID ${id} eliminado de la base de datos.`
    });
  } catch (error) {
    next(error);
  }
};