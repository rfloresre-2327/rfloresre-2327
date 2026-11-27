const db = require('../database/db');

// Tarifario de envío por distrito en Arequipa
const TARIFAS_ENVIO = {
  'Cercado': 20.00,
  'Yanahuara': 20.00,
  'Cayma': 25.00,
  'José Luis Bustamante y Rivero': 25.00,
  'Sachaca': 25.00,
  'Cerro Colorado': 30.00,
  'Paucarpata': 30.00,
  'Miraflores': 25.00,
  'Alto Selva Alegre': 28.00,
  'Socabaya': 32.00,
  'Characato': 40.00,
  'Yura': 45.00,
  'La Joya': 65.00
};

// CLIENTE: Realizar compra / pedido (con recojo en tienda o delivery con costo de envío)
exports.crearCompra = async (req, res) => {
  const client = await db.pool.connect();
  try {
    const { items, tipo_entrega, tienda_id, distrito_envio, direccion_entrega } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ ok: false, mensaje: 'Tu carrito está vacío.' });
    }
    if (!['TIENDA', 'DOMICILIO'].includes(tipo_entrega)) {
      return res.status(400).json({ ok: false, mensaje: 'Selecciona recojo en tienda o entrega a domicilio.' });
    }

    let costoEnvio = 0;
    let tiendaIdFinal = null;
    let distritoFinal = null;
    let direccionFinal = null;

    if (tipo_entrega === 'TIENDA') {
      if (!tienda_id) {
        return res.status(400).json({ ok: false, mensaje: 'Selecciona una tienda física para recoger tu pedido.' });
      }
      tiendaIdFinal = parseInt(tienda_id, 10);
      costoEnvio = 0;
    } else {
      if (!distrito_envio || !direccion_entrega || direccion_entrega.trim().length < 5) {
        return res.status(400).json({ ok: false, mensaje: 'Ingresa tu distrito y dirección exacta de entrega.' });
      }
      distritoFinal = distrito_envio.trim();
      direccionFinal = direccion_entrega.trim();
      costoEnvio = TARIFAS_ENVIO[distritoFinal] !== undefined ? TARIFAS_ENVIO[distritoFinal] : 35.00;
    }

    await client.query('BEGIN');

    let subtotalProductos = 0;
    let costoTotalEmpresa = 0;
    const detallesProcesados = [];

    for (const item of items) {
      const prodId = parseInt(item.producto_id, 10);
      const cantidad = parseInt(item.cantidad, 10);
      if (cantidad <= 0) throw new Error('Cantidad inválida en el carrito.');

      const resProd = await client.query(
        'SELECT id, nombre, precio, en_oferta, precio_oferta, costo_compra, stock FROM productos WHERE id = $1 AND activo = TRUE FOR UPDATE',
        [prodId]
      );

      if (resProd.rows.length === 0) {
        throw new Error(`El producto con ID ${prodId} no existe.`);
      }

      const prod = resProd.rows[0];
      if (prod.stock < cantidad) {
        throw new Error(`Stock insuficiente para "${prod.nombre}". Disponible: ${prod.stock}.`);
      }

      const precioAplicado = prod.en_oferta && prod.precio_oferta ? parseFloat(prod.precio_oferta) : parseFloat(prod.precio);
      const costoUnitario = parseFloat(prod.costo_compra);
      const subtotalItem = precioAplicado * cantidad;

      subtotalProductos += subtotalItem;
      costoTotalEmpresa += costoUnitario * cantidad;

      detallesProcesados.push({
        producto_id: prod.id,
        cantidad,
        precio_unitario: precioAplicado,
        costo_unitario: costoUnitario,
        subtotal_item: subtotalItem
      });

      await client.query('UPDATE productos SET stock = stock - $1 WHERE id = $2', [cantidad, prod.id]);
    }

    const igv = +(subtotalProductos * 0.18).toFixed(2);
    const totalFinal = +(subtotalProductos + igv + costoEnvio).toFixed(2);

    const ordenRes = await client.query(
      `INSERT INTO cotizaciones (
        usuario_id, tipo_entrega, tienda_id, distrito_envio, direccion_entrega,
        costo_envio, subtotal, igv, total, costo_total_empresa
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        req.session.userId,
        tipo_entrega,
        tiendaIdFinal,
        distritoFinal,
        direccionFinal,
        costoEnvio,
        +subtotalProductos.toFixed(2),
        igv,
        totalFinal,
        +costoTotalEmpresa.toFixed(2)
      ]
    );

    const orden = ordenRes.rows[0];

    for (const det of detallesProcesados) {
      await client.query(
        `INSERT INTO detalle_cotizacion (cotizacion_id, producto_id, cantidad, precio_unitario, costo_unitario, subtotal_item)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [orden.id, det.producto_id, det.cantidad, det.precio_unitario, det.costo_unitario, det.subtotal_item]
      );
    }

    await client.query('COMMIT');

    return res.status(201).json({
      ok: true,
      mensaje: `¡Compra #${orden.id} confirmada con éxito!`,
      compra: orden
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en crearCompra:', error.message);
    return res.status(400).json({ ok: false, mensaje: error.message || 'No se pudo procesar la compra.' });
  } finally {
    client.release();
  }
};

// CLIENTE: Ver su propio historial de compras
exports.misCompras = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.*, t.nombre AS tienda_nombre, t.direccion AS tienda_direccion
       FROM cotizaciones c
       LEFT JOIN tiendas t ON c.tienda_id = t.id
       WHERE c.usuario_id = $1
       ORDER BY c.creado_en DESC`,
      [req.session.userId]
    );
    return res.json({ ok: true, compras: result.rows });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener tu historial.' });
  }
};

// ADMIN & SUPER_ADMIN: Dashboard Gerencial y Operativo
exports.obtenerDashboardAdmin = async (req, res) => {
  try {
    const esSuperAdmin = req.session.userRole === 'SUPER_ADMIN';

    // 1. Resumen de ventas (los costos y ganancias netas solo se envían al SUPER_ADMIN)
    const resumenVentas = await db.query(`
      SELECT
        COUNT(*)::int AS total_pedidos,
        COALESCE(SUM(total), 0)::numeric(12,2) AS ingresos_totales,
        COALESCE(SUM(subtotal), 0)::numeric(12,2) AS ventas_netas_sin_igv,
        COALESCE(SUM(costo_total_empresa), 0)::numeric(12,2) AS costos_totales,
        COALESCE(SUM(subtotal - costo_total_empresa), 0)::numeric(12,2) AS ganancia_neta
      FROM cotizaciones
    `);

    // 2. Productos más vendidos y menos vendidos (incluye productos con 0 ventas)
    const rankingProductos = await db.query(`
      SELECT
        p.id, p.codigo, p.nombre, p.categoria, p.stock, p.precio, p.en_oferta, p.precio_oferta,
        COALESCE(SUM(dc.cantidad), 0)::int AS unidades_vendidas,
        COALESCE(SUM(dc.subtotal_item), 0)::numeric(12,2) AS monto_generado
      FROM productos p
      LEFT JOIN detalle_cotizacion dc ON p.id = dc.producto_id
      WHERE p.activo = TRUE
      GROUP BY p.id
      ORDER BY unidades_vendidas DESC, p.id ASC
    `);

    // 3. Productos con stock bajo (<= 10 unidades) para reabastecer
    const stockBajo = await db.query(`
      SELECT id, codigo, nombre, categoria, stock, unidad
      FROM productos
      WHERE activo = TRUE AND stock <= 10
      ORDER BY stock ASC
    `);

    // 4. Clientes que más consumen y qué producto suelen comprar más
    const topClientes = await db.query(`
      SELECT
        u.id, u.nombre, u.email, u.creado_en,
        COUNT(DISTINCT c.id)::int AS cantidad_compras,
        COALESCE(SUM(c.total), 0)::numeric(12,2) AS total_consumido,
        (
          SELECT p2.nombre
          FROM detalle_cotizacion dc2
          JOIN cotizaciones c2 ON dc2.cotizacion_id = c2.id
          JOIN productos p2 ON dc2.producto_id = p2.id
          WHERE c2.usuario_id = u.id
          GROUP BY p2.id, p2.nombre
          ORDER BY SUM(dc2.cantidad) DESC
          LIMIT 1
        ) AS producto_favorito
      FROM usuarios u
      LEFT JOIN cotizaciones c ON u.id = c.usuario_id
      WHERE u.rol = 'CLIENTE'
      GROUP BY u.id
      ORDER BY total_consumido DESC, u.creado_en DESC
    `);

    // 5. Usuarios recientes (nuevos registros)
    const usuariosNuevos = await db.query(`
      SELECT id, nombre, email, rol, solicita_admin, creado_en
      FROM usuarios
      ORDER BY creado_en DESC
      LIMIT 15
    `);

    // 6. Últimas ventas registradas
    const ventasRecientes = await db.query(`
      SELECT c.id, u.nombre AS cliente, u.email, c.tipo_entrega, c.distrito_envio,
             c.costo_envio, c.total, c.creado_en
      FROM cotizaciones c
      JOIN usuarios u ON c.usuario_id = u.id
      ORDER BY c.creado_en DESC
      LIMIT 15
    `);

    // 7. Datos EXCLUSIVOS del SUPER_ADMIN (Lista de administradores y solicitudes pendientes)
    let gestionRoles = null;
    if (esSuperAdmin) {
      const equipoRes = await db.query(`
        SELECT id, nombre, email, rol, solicita_admin, creado_en
        FROM usuarios
        ORDER BY
          CASE rol WHEN 'SUPER_ADMIN' THEN 1 WHEN 'ADMIN' THEN 2 ELSE 3 END,
          solicita_admin DESC,
          creado_en DESC
      `);
      gestionRoles = equipoRes.rows;
    }

    const kpis = resumenVentas.rows[0];
    if (!esSuperAdmin) {
      // Ocultar costos y ganancia neta confidencial a administradores operativos
      delete kpis.costos_totales;
      delete kpis.ganancia_neta;
    }

    const todosProductos = rankingProductos.rows;
    const masVendidos = todosProductos.slice(0, 5);
    const menosVendidos = [...todosProductos].reverse().slice(0, 5);

    return res.json({
      ok: true,
      rolActual: req.session.userRole,
      kpis,
      masVendidos,
      menosVendidos,
      stockBajo: stockBajo.rows,
      topClientes: topClientes.rows,
      usuariosNuevos: usuariosNuevos.rows,
      ventasRecientes: ventasRecientes.rows,
      gestionRoles
    });
  } catch (error) {
    console.error('Error en obtenerDashboardAdmin:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error cargando analítica del administrador.' });
  }
};