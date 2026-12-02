const db = require('../database/db');

// POST /api/cotizaciones (Transacción ACID con BEGIN / COMMIT / ROLLBACK)
exports.crearCotizacion = async (req, res) => {
  const client = await db.pool.connect();
  try {
    const usuarioId = req.session.usuario.id;
    const { items, tipo_entrega, tienda_id, distrito_envio, direccion_envio, costo_envio } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'El carrito está vacío.' });
    }

    await client.query('BEGIN');

    let subtotal = 0;
    const lineasProcesadas = [];

    for (const item of items) {
      const prodRes = await client.query(
        'SELECT id, nombre, precio, precio_costo, en_oferta, precio_oferta, stock FROM productos WHERE id = $1 FOR UPDATE',
        [item.producto_id]
      );
      if (prodRes.rows.length === 0) {
        throw new Error(`Producto ID ${item.producto_id} no encontrado.`);
      }
      const prod = prodRes.rows[0];
      if (prod.stock < item.cantidad) {
        throw new Error(`Stock insuficiente para ${prod.nombre} (disponible: ${prod.stock}).`);
      }

      const precioFinal = prod.en_oferta && prod.precio_oferta ? Number(prod.precio_oferta) : Number(prod.precio);
      const subtotalLinea = precioFinal * Number(item.cantidad);
      subtotal += subtotalLinea;

      lineasProcesadas.push({
        producto_id: prod.id,
        cantidad: Number(item.cantidad),
        precio_unitario: precioFinal,
        costo_unitario: Number(prod.precio_costo),
        subtotal_linea: subtotalLinea
      });

      await client.query(
        'UPDATE productos SET stock = stock - $1 WHERE id = $2',
        [Number(item.cantidad), prod.id]
      );
    }

    const envio = tipo_entrega === 'DELIVERY' ? Number(costo_envio || 0) : 0;
    const igv = Number((subtotal * 0.18).toFixed(2));
    const total = Number((subtotal + igv + envio).toFixed(2));

    const cotRes = await client.query(
      `INSERT INTO cotizaciones
       (usuario_id, tipo_entrega, tienda_id, distrito_envio, direccion_envio, costo_envio, subtotal, igv, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        usuarioId,
        tipo_entrega || 'RECOJO',
        tipo_entrega === 'RECOJO' ? (tienda_id || 1) : null,
        distrito_envio || null,
        direccion_envio || null,
        envio,
        subtotal,
        igv,
        total
      ]
    );

    const cotizacion = cotRes.rows[0];

    for (const l of lineasProcesadas) {
      await client.query(
        `INSERT INTO detalle_cotizacion
         (cotizacion_id, producto_id, cantidad, precio_unitario, costo_unitario, subtotal_linea)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [cotizacion.id, l.producto_id, l.cantidad, l.precio_unitario, l.costo_unitario, l.subtotal_linea]
      );
    }

    await client.query('COMMIT');
    return res.status(201).json({ message: 'Pedido confirmado exitosamente.', cotizacion });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(400).json({ message: err.message || 'Error al procesar la compra.' });
  } finally {
    client.release();
  }
};

// GET /api/cotizaciones/mis-pedidos
exports.getMisPedidos = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM cotizaciones WHERE usuario_id = $1 ORDER BY creado_en DESC',
      [req.session.usuario.id]
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error al obtener historial.' });
  }
};

// GET /api/cotizaciones/admin/resumen (KPIs diferenciados para ADMIN vs SUPER_ADMIN)
exports.getResumenAdmin = async (req, res) => {
  try {
    const esSuperAdmin = req.session.usuario.rol === 'SUPER_ADMIN';

    const kpis = await db.query(`
      SELECT
        COUNT(DISTINCT c.id)::int AS total_pedidos,
        COALESCE(SUM(c.total), 0)::numeric(12,2) AS ingresos_totales
      FROM cotizaciones c
    `);

    let costosTotales = 0;
    let gananciaNeta = 0;

    if (esSuperAdmin) {
      const finRes = await db.query(`
        SELECT
          COALESCE(SUM(dc.cantidad * dc.costo_unitario), 0)::numeric(12,2) AS costos_mercaderia,
          COALESCE(SUM(dc.subtotal_linea - (dc.cantidad * dc.costo_unitario)), 0)::numeric(12,2) AS ganancia_neta
        FROM detalle_cotizacion dc
      `);
      costosTotales = finRes.rows[0].costos_mercaderia;
      gananciaNeta = finRes.rows[0].ganancia_neta;
    }

    const rankingProductos = await db.query(`
      SELECT p.codigo, p.nombre, p.stock,
             COALESCE(SUM(dc.cantidad), 0)::int AS unidades_vendidas
      FROM productos p
      LEFT JOIN detalle_cotizacion dc ON p.id = dc.producto_id
      GROUP BY p.id
      ORDER BY unidades_vendidas DESC, p.id ASC
    `);

    const topClientes = await db.query(`
      SELECT u.id, u.nombre, u.email, u.rol,
             COUNT(c.id)::int AS pedidos,
             COALESCE(SUM(c.total), 0)::numeric(12,2) AS total_comprado
      FROM usuarios u
      LEFT JOIN cotizaciones c ON u.id = c.usuario_id
      GROUP BY u.id
      ORDER BY total_comprado DESC, u.id ASC
    `);

    return res.json({
      esSuperAdmin,
      total_pedidos: kpis.rows[0].total_pedidos,
      ingresos_totales: kpis.rows[0].ingresos_totales,
      costos_mercaderia: esSuperAdmin ? costosTotales : null,
      ganancia_neta: esSuperAdmin ? gananciaNeta : null,
      rankingProductos: rankingProductos.rows,
      topClientes: topClientes.rows
    });
  } catch (err) {
    console.error('Error en getResumenAdmin:', err);
    return res.status(500).json({ message: 'Error al cargar analítica gerencial.' });
  }
};