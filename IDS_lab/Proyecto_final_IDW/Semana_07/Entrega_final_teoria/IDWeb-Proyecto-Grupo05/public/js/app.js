let usuarioActual = null;
let catalogoProductos = [];
let tiendasDisponibles = [];
let carrito = JSON.parse(localStorage.getItem('construtech_carrito')) || [];

const TARIFAS_ENVIO = {
  'Cercado': 20, 'Yanahuara': 20, 'Cayma': 25,
  'José Luis Bustamante y Rivero': 25, 'Sachaca': 25, 'Miraflores': 25,
  'Alto Selva Alegre': 28, 'Cerro Colorado': 30, 'Paucarpata': 30,
  'Socabaya': 32, 'Characato': 40, 'Yura': 45, 'La Joya': 65
};

document.addEventListener('DOMContentLoaded', async () => {
  actualizarContadorCarrito();
  await verificarSesion();
  await cargarCatalogo();
  await cargarTiendas();
});

function mostrarToast(mensaje) {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3800);
}

// Ojito para mostrar / ocultar contraseña
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁️';
  }
}

// ============================================================================
// AUTENTICACIÓN Y CAMBIO AUTOMÁTICO DE INTERFAZ (CLIENTE VS ADMIN/GERENCIA)
// ============================================================================

async function verificarSesion() {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data.autenticado && data.usuario) {
      usuarioActual = data.usuario;
    } else {
      usuarioActual = null;
    }
    aplicarInterfazPorRol();
  } catch (e) {
    console.error(e);
  }
}

function aplicarInterfazPorRol() {
  const authButtons = document.getElementById('auth-buttons');
  const userZone = document.getElementById('user-logged-zone');
  const vistaCliente = document.getElementById('vista-cliente');
  const vistaAdmin = document.getElementById('vista-admin');
  const navCliente = document.getElementById('nav-cliente');
  const navAdmin = document.getElementById('nav-admin');
  const linkMisCompras = document.getElementById('link-mis-compras');

  if (!usuarioActual) {
    authButtons.classList.remove('hidden');
    userZone.classList.add('hidden');
    vistaCliente.classList.remove('hidden');
    vistaAdmin.classList.add('hidden');
    navCliente.classList.remove('hidden');
    navAdmin.classList.add('hidden');
    linkMisCompras.classList.add('hidden');
    return;
  }

  authButtons.classList.add('hidden');
  userZone.classList.remove('hidden');
  document.getElementById('user-greeting').textContent = `${usuarioActual.nombre} (${usuarioActual.rol})`;

  if (usuarioActual.rol === 'ADMIN' || usuarioActual.rol === 'SUPER_ADMIN') {
    // Interfaz exclusiva de Administración / Gerencia
    vistaCliente.classList.add('hidden');
    navCliente.classList.add('hidden');
    vistaAdmin.classList.remove('hidden');
    navAdmin.classList.remove('hidden');

    const esSuper = usuarioActual.rol === 'SUPER_ADMIN';
    document.getElementById('badge-rol-admin').textContent = esSuper
      ? '👑 GERENTE GENERAL (SUPER ADMIN)'
      : '🛠️ ADMINISTRADOR OPERATIVO';
    document.getElementById('admin-titulo-panel').textContent = esSuper
      ? 'Panel Supremo de Gerencia General — CONSTRUTECH G05'
      : 'Panel Operativo de Administración — CONSTRUTECH G05';

    const btnSuperTab = document.getElementById('btn-tab-superadmin');
    if (esSuper) {
      btnSuperTab.classList.remove('hidden');
    } else {
      btnSuperTab.classList.add('hidden');
    }

    cargarDashboardAdmin();
  } else {
    // Interfaz exclusiva de Cliente
    vistaAdmin.classList.add('hidden');
    navAdmin.classList.add('hidden');
    vistaCliente.classList.remove('hidden');
    navCliente.classList.remove('hidden');
    linkMisCompras.classList.remove('hidden');
    document.getElementById('mis-compras-section').classList.remove('hidden');
    cargarMisCompras();
  }
}

function abrirModalAuth(modo) {
  document.getElementById('modal-auth').classList.remove('hidden');
  cambiarModoAuth(modo);
}
function cerrarModalAuth() {
  document.getElementById('modal-auth').classList.add('hidden');
}
function cambiarModoAuth(modo) {
  const isLogin = modo === 'login';
  document.getElementById('form-login').classList.toggle('hidden', !isLogin);
  document.getElementById('form-register').classList.toggle('hidden', isLogin);
  document.getElementById('tab-login-btn').classList.toggle('active', isLogin);
  document.getElementById('tab-register-btn').classList.toggle('active', !isLogin);
}

async function enviarLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!data.ok) return mostrarToast(data.mensaje);

  usuarioActual = data.usuario;
  cerrarModalAuth();
  mostrarToast(data.mensaje);
  aplicarInterfazPorRol();
}

async function enviarRegistro(e) {
  e.preventDefault();
  const nombre = document.getElementById('reg-nombre').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  const solicita_admin = document.getElementById('reg-solicita-admin').checked;

  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, email, password, solicita_admin })
  });
  const data = await res.json();
  if (!data.ok) return mostrarToast(data.mensaje);

  usuarioActual = data.usuario;
  cerrarModalAuth();
  mostrarToast(data.mensaje);
  aplicarInterfazPorRol();
}

async function cerrarSesion() {
  await fetch('/api/auth/logout', { method: 'POST' });
  usuarioActual = null;
  mostrarToast('Sesión cerrada.');
  aplicarInterfazPorRol();
  cargarCatalogo();
}

// ============================================================================
// CATÁLOGO DE PRODUCTOS, TIENDAS Y CARRITO DEL CLIENTE
// ============================================================================

async function cargarCatalogo() {
  const res = await fetch('/api/productos');
  const data = await res.json();
  if (data.ok) {
    catalogoProductos = data.productos;
    renderizarProductos(catalogoProductos);
  }
}

function filtrarCatalogo(filtro, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  if (filtro === 'TODOS') return renderizarProductos(catalogoProductos);
  if (filtro === 'OFERTAS') return renderizarProductos(catalogoProductos.filter(p => p.en_oferta));
  renderizarProductos(catalogoProductos.filter(p => p.categoria === filtro));
}

function renderizarProductos(lista) {
  const grid = document.getElementById('grid-productos');
  if (!lista.length) {
    grid.innerHTML = '<p>No hay productos disponibles en esta categoría.</p>';
    return;
  }

  grid.innerHTML = lista.map(p => {
    const tieneOferta = p.en_oferta && p.precio_oferta;
    const precioFinal = tieneOferta ? parseFloat(p.precio_oferta) : parseFloat(p.precio);
    const descuento = tieneOferta ? Math.round((1 - precioFinal / parseFloat(p.precio)) * 100) : 0;

    return `
      <article class="product-card">
        ${tieneOferta ? `<span class="offer-ribbon">🔥 OFERTA -${descuento}%</span>` : ''}
        <div>
          <span class="cat-tag">${p.categoria} • ${p.codigo}</span>
          <h3>${p.nombre}</h3>
          <p class="product-desc">${p.descripcion}</p>
        </div>
        <div>
          <div class="price-box">
            ${tieneOferta ? `<span class="old-price">S/ ${parseFloat(p.precio).toFixed(2)}</span>` : ''}
            <span class="current-price ${tieneOferta ? 'offer-price' : ''}">S/ ${precioFinal.toFixed(2)}</span>
            <small>/ ${p.unidad}</small>
          </div>
          <p class="stock-label">${p.stock > 0 ? `✔ Stock disponible: ${p.stock} unid.` : '❌ Agotado'}</p>
          <button class="btn-primary full-width" ${p.stock <= 0 ? 'disabled' : ''} onclick="agregarAlCarrito(${p.id})">
            ${p.stock > 0 ? '+ Agregar al Carrito' : 'Sin Stock'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

async function cargarTiendas() {
  const res = await fetch('/api/productos/tiendas');
  const data = await res.json();
  if (data.ok) {
    tiendasDisponibles = data.tiendas;
    document.getElementById('grid-tiendas').innerHTML = tiendasDisponibles.map(t => `
      <div class="store-card">
        <h3>🏪 ${t.nombre}</h3>
        <p><strong>Distrito:</strong> ${t.distrito}</p>
        <p><strong>Dirección:</strong> ${t.direccion}</p>
        <p><strong>Horario:</strong> ${t.horario}</p>
        <a href="${t.maps_url}" target="_blank" class="btn-outline mt-1">📍 Ver Ubicación en Google Maps</a>
      </div>
    `).join('');

    document.getElementById('select-tienda').innerHTML = tiendasDisponibles.map(t => `
      <option value="${t.id}">${t.nombre} — ${t.direccion}</option>
    `).join('');
  }
}

function agregarAlCarrito(prodId) {
  const prod = catalogoProductos.find(p => p.id === prodId);
  if (!prod) return;

  const precioUnit = prod.en_oferta && prod.precio_oferta ? parseFloat(prod.precio_oferta) : parseFloat(prod.precio);
  const existente = carrito.find(i => i.producto_id === prodId);

  if (existente) {
    if (existente.cantidad + 1 > prod.stock) {
      return mostrarToast(`Solo hay ${prod.stock} unidades en stock.`);
    }
    existente.cantidad += 1;
    existente.precio = precioUnit;
  } else {
    carrito.push({
      producto_id: prod.id,
      nombre: prod.nombre,
      unidad: prod.unidad,
      precio: precioUnit,
      cantidad: 1
    });
  }

  guardarCarrito();
  mostrarToast(`Agregado: ${prod.nombre}`);
}

function guardarCarrito() {
  localStorage.setItem('construtech_carrito', JSON.stringify(carrito));
  actualizarContadorCarrito();
}

function actualizarContadorCarrito() {
  const totalUnid = carrito.reduce((acc, i) => acc + i.cantidad, 0);
  document.getElementById('cart-count').textContent = totalUnid;
}

function abrirModalCarrito() {
  document.getElementById('modal-carrito').classList.remove('hidden');
  renderizarCarrito();
}
function cerrarModalCarrito() {
  document.getElementById('modal-carrito').classList.add('hidden');
}

function actualizarVistaEntrega() {
  const tipo = document.querySelector('input[name="tipo_entrega"]:checked').value;
  document.getElementById('bloque-recojo-tienda').classList.toggle('hidden', tipo !== 'TIENDA');
  document.getElementById('bloque-envio-domicilio').classList.toggle('hidden', tipo !== 'DOMICILIO');
  renderizarCarrito();
}

function renderizarCarrito() {
  const cont = document.getElementById('carrito-items-container');
  const resumen = document.getElementById('carrito-resumen');

  if (!carrito.length) {
    cont.innerHTML = '<p>Tu carrito está vacío. Agrega productos desde el catálogo.</p>';
    resumen.innerHTML = '';
    return;
  }

  cont.innerHTML = carrito.map((item, idx) => `
    <div class="cart-row">
      <div>
        <strong>${item.nombre}</strong><br/>
        <small>S/ ${item.precio.toFixed(2)} x ${item.cantidad} (${item.unidad})</small>
      </div>
      <div>
        <strong>S/ ${(item.precio * item.cantidad).toFixed(2)}</strong>
        <button class="btn-danger-sm" onclick="eliminarDelCarrito(${idx})">✕</button>
      </div>
    </div>
  `).join('');

  const subtotal = carrito.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const igv = subtotal * 0.18;
  const tipoEntrega = document.querySelector('input[name="tipo_entrega"]:checked').value;
  const distrito = document.getElementById('select-distrito').value;
  const envio = tipoEntrega === 'DOMICILIO' ? (TARIFAS_ENVIO[distrito] || 35) : 0;
  const total = subtotal + igv + envio;

  resumen.innerHTML = `
    <p>Subtotal Materiales: <strong>S/ ${subtotal.toFixed(2)}</strong></p>
    <p>IGV (18%): <strong>S/ ${igv.toFixed(2)}</strong></p>
    <p>Costo de Envío (${tipoEntrega === 'TIENDA' ? 'Recojo en Tienda' : distrito}): <strong>S/ ${envio.toFixed(2)}</strong></p>
    <h3>Total a Pagar: S/ ${total.toFixed(2)}</h3>
  `;
}

function eliminarDelCarrito(idx) {
  carrito.splice(idx, 1);
  guardarCarrito();
  renderizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
  renderizarCarrito();
}

async function confirmarCompra() {
  if (!usuarioActual) {
    cerrarModalCarrito();
    abrirModalAuth('login');
    return mostrarToast('Inicia sesión como Cliente para confirmar tu compra.');
  }
  if (!carrito.length) return mostrarToast('El carrito está vacío.');

  const tipo_entrega = document.querySelector('input[name="tipo_entrega"]:checked').value;
  const tienda_id = document.getElementById('select-tienda').value;
  const distrito_envio = document.getElementById('select-distrito').value;
  const direccion_entrega = document.getElementById('input-direccion').value;

  const res = await fetch('/api/cotizaciones', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: carrito.map(i => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
      tipo_entrega,
      tienda_id,
      distrito_envio,
      direccion_entrega
    })
  });

  const data = await res.json();
  if (!data.ok) return mostrarToast(data.mensaje);

  vaciarCarrito();
  cerrarModalCarrito();
  mostrarToast(data.mensaje);
  cargarCatalogo();
  cargarMisCompras();
}

async function cargarMisCompras() {
  const res = await fetch('/api/cotizaciones/mis-compras');
  const data = await res.json();
  if (!data.ok) return;

  const cont = document.getElementById('lista-mis-compras');
  if (!data.compras.length) {
    cont.innerHTML = '<p>Aún no has realizado compras.</p>';
    return;
  }

  cont.innerHTML = data.compras.map(c => `
    <div class="store-card mt-1">
      <strong>Orden #${c.id}</strong> — Total: <strong>S/ ${parseFloat(c.total).toFixed(2)}</strong> (Envío: S/ ${parseFloat(c.costo_envio).toFixed(2)})<br/>
      <small>Entrega: ${c.tipo_entrega === 'TIENDA' ? `Recojo en ${c.tienda_nombre}` : `Delivery a ${c.distrito_envio} (${c.direccion_entrega})`}</small>
    </div>
  `).join('');
}

// ============================================================================
// PANEL ADMINISTRADOR Y GERENTE GENERAL (SUPER_ADMIN)
// ============================================================================

function cambiarTabAdmin(tabId, btn) {
  document.querySelectorAll('.admin-tab-content').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tabId).classList.remove('hidden');
  btn.classList.add('active');
}

async function cargarDashboardAdmin() {
  const [resDash, resInv] = await Promise.all([
    fetch('/api/cotizaciones/admin/dashboard'),
    fetch('/api/productos/admin')
  ]);
  const dash = await resDash.json();
  const inv = await resInv.json();

  if (!dash.ok) return mostrarToast(dash.mensaje);

  // 1. Renderizar KPIs (Ganancia neta y costos solo aparecen para SUPER_ADMIN)
  const k = dash.kpis;
  let kpiHtml = `
    <div class="kpi-card"><div class="kpi-title">Ventas Realizadas</div><div class="kpi-value">${k.total_pedidos} pedidos</div></div>
    <div class="kpi-card"><div class="kpi-title">Ingresos Totales</div><div class="kpi-value">S/ ${parseFloat(k.ingresos_totales).toFixed(2)}</div></div>
  `;
  if (k.ganancia_neta !== undefined) {
    kpiHtml += `
      <div class="kpi-card cost"><div class="kpi-title">Costos de Mercadería (Gerencia)</div><div class="kpi-value">S/ ${parseFloat(k.costos_totales).toFixed(2)}</div></div>
      <div class="kpi-card profit"><div class="kpi-title">Ganancia Neta Real (Gerencia)</div><div class="kpi-value">S/ ${parseFloat(k.ganancia_neta).toFixed(2)}</div></div>
    `;
  }
  document.getElementById('admin-kpis').innerHTML = kpiHtml;

  // 2. Alertas de stock bajo
  document.getElementById('lista-stock-bajo').innerHTML = dash.stockBajo.length
    ? dash.stockBajo.map(p => `
        <div class="cart-row">
          <span>⚠️ <strong>${p.nombre}</strong> (${p.codigo}) — Quedan <strong>${p.stock}</strong> ${p.unidad}</span>
          <button class="btn-primary btn-sm" onclick="reabastecerRapido(${p.id}, 20)">+20 Stock</button>
        </div>
      `).join('')
    : '<p>✔ Todo el inventario tiene stock saludable (> 10 unidades).</p>';

  // 3. Tabla de Inventario y Ofertas
  if (inv.ok) {
    document.getElementById('tabla-inventario-admin').innerHTML = inv.productos.map(p => `
      <tr>
        <td>${p.codigo}</td>
        <td><strong>${p.nombre}</strong></td>
        <td>${p.categoria}</td>
        <td>S/ ${parseFloat(p.precio).toFixed(2)}</td>
        <td>${p.en_oferta ? `🔥 S/ ${parseFloat(p.precio_oferta).toFixed(2)}` : 'Sin oferta'}</td>
        <td><strong>${p.stock}</strong></td>
        <td>
          <button class="btn-sm btn-primary" onclick="reabastecerRapido(${p.id}, 10)">+10 Stock</button>
          <button class="btn-sm btn-outline" onclick="configurarOferta(${p.id}, ${p.precio}, ${p.en_oferta})">
            ${p.en_oferta ? 'Quitar Oferta' : 'Poner Oferta'}
          </button>
        </td>
      </tr>
    `).join('');
  }

  // 4. Más vendidos y menos vendidos
  document.getElementById('lista-mas-vendidos').innerHTML = dash.masVendidos.map(p => `
    <div class="cart-row">
      <span><strong>${p.nombre}</strong> (${p.codigo})</span>
      <span><strong>${p.unidades_vendidas}</strong> vendidos (S/ ${parseFloat(p.monto_generado).toFixed(2)})</span>
    </div>
  `).join('');

  document.getElementById('lista-menos-vendidos').innerHTML = dash.menosVendidos.map(p => `
    <div class="cart-row">
      <span>${p.nombre} (Stock: ${p.stock})</span>
      <span><strong>${p.unidades_vendidas}</strong> vendidos</span>
    </div>
  `).join('');

  // 5. Ventas recientes
  document.getElementById('tabla-ventas-admin').innerHTML = dash.ventasRecientes.map(v => `
    <tr>
      <td>#${v.id}</td>
      <td>${v.cliente} (${v.email})</td>
      <td>${v.tipo_entrega}</td>
      <td>${v.distrito_envio || 'Recojo en Sede'}</td>
      <td>S/ ${parseFloat(v.costo_envio).toFixed(2)}</td>
      <td><strong>S/ ${parseFloat(v.total).toFixed(2)}</strong></td>
      <td>${new Date(v.creado_en).toLocaleDateString()}</td>
    </tr>
  `).join('');

  // 6. Clientes que más consumen y nuevos usuarios
  document.getElementById('lista-top-clientes').innerHTML = dash.topClientes.map(c => `
    <div class="cart-row">
      <div>
        <strong>${c.nombre}</strong> (${c.email})<br/>
        <small>Suele consumir: <strong>${c.producto_favorito || 'Sin compras aún'}</strong></small>
      </div>
      <div><strong>S/ ${parseFloat(c.total_consumido).toFixed(2)}</strong> (${c.cantidad_compras} compras)</div>
    </div>
  `).join('');

  document.getElementById('lista-usuarios-nuevos').innerHTML = dash.usuariosNuevos.map(u => `
    <div class="cart-row">
      <span>${u.nombre} (${u.email})</span>
      <span><strong>${u.rol}</strong> ${u.solicita_admin ? '⏳ Solicita Admin' : ''}</span>
    </div>
  `).join('');

  // 7. EXCLUSIVO SUPER_ADMIN: Tabla de gestión de administradores
  if (dash.gestionRoles) {
    document.getElementById('tabla-gerencia-roles').innerHTML = dash.gestionRoles.map(u => `
      <tr>
        <td><strong>${u.nombre}</strong></td>
        <td>${u.email}</td>
        <td><span class="role-badge">${u.rol}</span></td>
        <td>${u.solicita_admin ? '🔔 Pidió ser Admin' : '—'}</td>
        <td>
          ${
            u.rol === 'SUPER_ADMIN'
              ? '<em>Gerente General (Inamovible)</em>'
              : u.rol === 'CLIENTE'
              ? `<button class="btn-sm btn-primary" onclick="cambiarRolUsuario(${u.id}, 'ADMIN')">✔ Hacer Administrador</button>`
              : `<button class="btn-sm btn-danger-sm" onclick="cambiarRolUsuario(${u.id}, 'CLIENTE')">✖ Quitar Admin</button>`
          }
        </td>
      </tr>
    `).join('');
  }
}

async function reabastecerRapido(prodId, cantidad) {
  const res = await fetch(`/api/productos/${prodId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stock_agregar: cantidad })
  });
  const data = await res.json();
  mostrarToast(data.mensaje);
  cargarDashboardAdmin();
}

async function configurarOferta(prodId, precioActual, yaEnOferta) {
  if (yaEnOferta) {
    const res = await fetch(`/api/productos/${prodId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ en_oferta: false, precio_oferta: null })
    });
    const data = await res.json();
    mostrarToast('Oferta desactivada.');
    return cargarDashboardAdmin();
  }

  const nuevoPrecio = prompt(`Precio normal: S/ ${precioActual}. Ingresa el nuevo precio de OFERTA (S/):`);
  if (!nuevoPrecio || isNaN(nuevoPrecio) || parseFloat(nuevoPrecio) <= 0) return;

  const res = await fetch(`/api/productos/${prodId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ en_oferta: true, precio_oferta: parseFloat(nuevoPrecio) })
  });
  const data = await res.json();
  mostrarToast(data.mensaje);
  cargarDashboardAdmin();
}

async function crearProductoAdmin(e) {
  e.preventDefault();
  const payload = {
    codigo: document.getElementById('prod-codigo').value,
    categoria: document.getElementById('prod-categoria').value,
    nombre: document.getElementById('prod-nombre').value,
    unidad: document.getElementById('prod-unidad').value,
    descripcion: document.getElementById('prod-descripcion').value,
    costo_compra: document.getElementById('prod-costo').value,
    precio: document.getElementById('prod-precio').value,
    stock: document.getElementById('prod-stock').value,
    en_oferta: document.getElementById('prod-en-oferta').checked,
    precio_oferta: document.getElementById('prod-precio-oferta').value
  };

  const res = await fetch('/api/productos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!data.ok) return mostrarToast(data.mensaje);

  e.target.reset();
  mostrarToast(data.mensaje);
  cargarDashboardAdmin();
}

async function cambiarRolUsuario(userId, nuevoRol) {
  const res = await fetch(`/api/auth/usuarios/${userId}/rol`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nuevoRol })
  });
  const data = await res.json();
  mostrarToast(data.mensaje);
  cargarDashboardAdmin();
}