const db = require('../database/db');

// GET /api/cotizaciones (Obtiene cotizaciones del usuario autenticado con JOIN)
exports.getUserQuotes = async (req, res, next) => {
  try {
    const sql = `
      SELECT 
        c.id,
        c.codigo_cotizacion,
        c.proyecto_nombre,
        c.subtotal,
        c.igv,
        c.total_estimado,
        c.estado,
        c.creado_en,
        COUNT(dc.id) AS total_items
      FROM cotizaciones c
      LEFT JOIN detalle_cotizacion dc ON c.id = dc.cotizacion_id
      WHERE c.usuario_id = $1
      GROUP BY c.id
      ORDER BY c.creado_en DESC
    `;

    const result = await db.query(sql, [req.session.userId]);

    const quotes = result.rows.map((row) => ({
      ...row,
      subtotal: parseFloat(row.subtotal),
      igv: parseFloat(row.igv),
      total_estimado: parseFloat(row.total_estimado)
    }));

    res.status(200).json({
      status: 'success',
      results: quotes.length,
      data: quotes
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/cotizaciones (Transacción SQL ACID: inserta cabecera y detalles)
exports.createQuote = async (req, res, next) => {
  const client = await db.pool.connect();

  try {
    const { proyectoNombre, items } = req.body;

    if (!proyectoNombre || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        status: 'fail',
        message: 'Debe ingresar el nombre del proyecto e incluir al menos un producto o servicio.'
      });
    }

    await client.query('BEGIN');

    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const prodRes = await client.query('SELECT id, precio FROM productos WHERE id = $1', [
        item.id
      ]);

      if (prodRes.rows.length === 0) {
        throw new Error(`El producto con ID ${item.id} no existe en el catálogo.`);
      }

      const precioReal = parseFloat(prodRes.rows[0].precio);
      const cantidad = parseInt(item.cantidad, 10);
      const subtotalLinea = precioReal * cantidad;
      subtotal += subtotalLinea;

      validatedItems.push({
        productoId: item.id,
        cantidad,
        precioUnitario: precioReal,
        subtotalLinea
      });
    }

    const igv = Number((subtotal * 0.18).toFixed(2));
    const totalEstimado = Number((subtotal + igv).toFixed(2));
    const codigoCotizacion = `COT-2026-${Date.now().toString().slice(-6)}`;

    const quoteInsertSql = `
      INSERT INTO cotizaciones (codigo_cotizacion, usuario_id, proyecto_nombre, subtotal, igv, total_estimado)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const quoteRes = await client.query(quoteInsertSql, [
      codigoCotizacion,
      req.session.userId,
      proyectoNombre.trim(),
      subtotal,
      igv,
      totalEstimado
    ]);

    const cotizacion = quoteRes.rows[0];

    const detailInsertSql = `
      INSERT INTO detalle_cotizacion (cotizacion_id, producto_id, cantidad, precio_unitario, subtotal_linea)
      VALUES ($1, $2, $3, $4, $5)
    `;

    for (const line of validatedItems) {
      await client.query(detailInsertSql, [
        cotizacion.id,
        line.productoId,
        line.cantidad,
        line.precioUnitario,
        line.subtotalLinea
      ]);
    }

    await client.query('COMMIT');

    res.status(201).json({
      status: 'success',
      message: 'Cotización registrada en PostgreSQL correctamente.',
      data: {
        ...cotizacion,
        total_estimado: parseFloat(cotizacion.total_estimado)
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};