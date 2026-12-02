let productosCache = [];
let tiendasCache = [];
let usuarioActual = null;
let carrito = JSON.parse(localStorage.getItem('construtech_cart') || '[]');
let categoriaActiva = 'TODOS';

document.addEventListener('DOMContentLoaded', async () => {
  await verificarSesion();
  await cargarTiendas();
  await cargarProductos();
  actualizarContadorCarrito();

  // Filtros de categoría
  document.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      categoriaActiva = btn.dataset.cat;
      renderizarCatalogo();
    });
  });

  document.getElementById('form-login').addEventListener('submit', manejarLogin);
  document.getElementById('form-register').addEventListener('submit', manejarRegistro);
  document.getElementById('btn-logout').addEventListener('click', manejarLogout);
  document.getElementById('btn-abrir-carrito').addEventListener('click', abrirCarrito);
  document.getElementById('btn-confirmar-compra').addEventListener('click', confirmarPedido);
  document.getElementById('form-nuevo-producto').addEventListener('submit', crearProductoAdmin);
});

// ============================================================================
// 1. GESTIÓN DE SESIÓN Y VISTAS POR ROL (FETCH API GET / POST)
// ============================================================================
async function verificarSesion() {
  const res = await fetch('/api/auth/me');
  const data = await res.json();

  const vistaCliente = document.getElementById('vista-cliente');
  const vistaAdmin = document.getElementById('vista-admin');
  const badgeRol = document.getElementById('badge-rol');

  if (data.autenticado) {
    usuarioActual = data.usuario;
    document.getElementById('auth-guest').classList.add('hidden');
    document.getElementById('auth-user').classList.remove('hidden');
    document.getElementById('nombre-usuario-nav').textContent = `${usuarioActual.nombre} (${usuarioActual.rol})`;

    if (usuarioActual.rol === 'ADMIN' || usuarioActual.rol === 'SUPER_ADMIN') {
      vistaCliente.classList.add('hidden');
      vistaAdmin.classList.remove('hidden');
      document.getElementById('btn-abrir-carrito').classList.add('hidden');
      badgeRol.classList.remove('hidden');

      if (usuarioActual.rol === 'SUPER_ADMIN') {
        badgeRol.textContent = '👑 GERENTE GENERAL (SUPER ADMIN)';
        document.getElementById('titulo-panel-admin').textContent = 'Panel Supremo de Gerencia General — CONSTRUTECH G05';
        document.getElementById('card-kpi-costos').classList.remove('hidden');
        document.getElementById('card-kpi-ganancia').classList.remove('hidden');
        document.getElementById('btn-tab-gerencia').classList.remove('hidden');
        await cargarUsuariosGerencia();
      } else {
        badgeRol.textContent = '🛠️ ADMINISTRADOR OPERATIVO';
      }
      await cargarDashboardAdmin();
      return;
    }
  } else {
    usuarioActual = null;
    document.getElementById('auth-guest').classList.remove('hidden');
    document.getElementById('auth-user').classList.add('hidden');
    badgeRol.classList.add('hidden');
  }

  vistaAdmin.classList.add('hidden');
  vistaCliente.classList.remove('hidden');
  document.getElementById('btn-abrir-carrito').classList.remove('hidden');
}

async function manejarLogin(e) {
  e.preventDefault();
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: document.getElementById('login-email').value,
      password: document.getElementById('login-password').value
    })
  });
  const data = await res.json();
  if (!res.ok) return alert(data.message);
  cerrarModal('modal-login');
  await verificarSesion();
  await cargarProductos();
}

async function manejarRegistro(e) {
  e.preventDefault();
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: document.getElementById('reg-nombre').value,
      email: document.getElementById('reg-email').value,
      password: document.getElementById('reg-password').value,
      solicita_admin: document.getElementById('reg-solicita-admin').checked
    })
  });
  const data = await res.json();
  if (!res.ok) return alert(data.message);
  alert(data.message);
  cerrarModal('modal-register');
  await verificarSesion();
  await cargarProductos();
}

async function manejarLogout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  location.reload();
}

// ============================================================================
// 2. CATÁLOGO Y SEDES (FETCH API GET)
// ============================================================================
async function cargarProductos() {
  const res = await fetch('/api/productos');
  productosCache = await res.json();
  renderizarCatalogo();
  renderizarStockAdmin();
}

async function cargarTiendas() {
  const res = await fetch('/api/productos/tiendas');
  tiendasCache = await res.json();

  document.getElementById('grid-tiendas').innerHTML = tiendasCache.map(t => `
    <div class="sede-card">
      <h4>${t.nombre}</h4>
      <p>${t.direccion} — <strong>${t.distrito}</strong></p>
      <small>🕒 ${t.horario}</small>
    </div>
  `).join('');

  document.getElementById('select-tienda').innerHTML = tiendasCache.map(t =>
    `<option value="${t.id}">${t.nombre} (${t.distrito})</option>`
  ).join('');
}

function renderizarCatalogo() {
  let filtrados = productosCache;
  if (categoriaActiva === 'OFERTAS') {
    filtrados = productosCache.filter(p => p.en_oferta);
  } else if (categoriaActiva !== 'TODOS') {
    filtrados = productosCache.filter(p => p.categoria === categoriaActiva);
  }

  document.getElementById('grid-productos').innerHTML = filtrados.map(p => {
    const precioMostrar = p.en_oferta && p.precio_oferta ? Number(p.precio_oferta) : Number(p.precio);
    return `
      <article class="product-card">
        ${p.en_oferta ? '<span class="badge-oferta">🔥 OFERTA</span>' : ''}
        <div>
          <span class="prod-cat">${p.categoria} (${p.codigo})</span>
          <h3>${p.nombre}</h3>
          <p class="prod-desc">${p.descripcion || ''}</p>
        </div>
        <div>
          <div>
            ${p.en_oferta ? `<span class="price-old">S/ ${Number(p.precio).toFixed(2)}</span>` : ''}
            <span class="price-now">S/ ${precioMostrar.toFixed(2)}</span>
            <small>/ ${p.unidad}</small>
          </div>
          <p class="stock-tag">Stock disponible: ${p.stock} unid.</p>
          <button class="btn btn-primary full-width" ${p.stock <= 0 ? 'disabled' : ''}
            onclick="agregarAlCarrito(${p.id})">
            ${p.stock > 0 ? '+ Agregar al Carrito' : 'Agotado'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

// ============================================================================
// 3. CARRITO DE COMPRAS Y PEDIDOS (FETCH API POST)
// ============================================================================
function agregarAlCarrito(productoId) {
  const prod = productosCache.find(p => p.id === productoId);
  if (!prod) return;

  const existente = carrito.find(i => i.producto_id === productoId);
  if (existente) {
    if (existente.cantidad < prod.stock) existente.cantidad++;
    else return alert('No hay más stock disponible.');
  } else {
    carrito.push({ producto_id: productoId, cantidad: 1 });
  }
  guardarCarrito();
}

function guardarCarrito() {
  localStorage.setItem('construtech_cart', JSON.stringify(carrito));
  actualizarContadorCarrito();
}

function actualizarContadorCarrito() {
  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  document.getElementById('contador-carrito').textContent = totalItems;
}

function abrirCarrito() {
  renderizarListaCarrito();
  abrirModal('modal-carrito');
}

function renderizarListaCarrito() {
  const cont = document.getElementById('lista-carrito');
  if (carrito.length === 0) {
    cont.innerHTML = '<p>Tu carrito está vacío.</p>';
    actualizarTotalesCarrito();
    return;
  }

  cont.innerHTML = carrito.map((item, idx) => {
    const prod = productosCache.find(p => p.id === item.producto_id);
    if (!prod) return '';
    const unit = prod.en_oferta && prod.precio_oferta ? Number(prod.precio_oferta) : Number(prod.precio);
    return `
      <div class="stock-item">
        <div>
          <strong>${prod.nombre}</strong><br>
          <small>S/ ${unit.toFixed(2)} x ${item.cantidad} = <strong>S/ ${(unit * item.cantidad).toFixed(2)}</strong></small>
        </div>
        <button class="btn btn-danger btn-sm" onclick="quitarDelCarrito(${idx})">Quitar</button>
      </div>
    `;
  }).join('');
  actualizarTotalesCarrito();
}

function quitarDelCarrito(index) {
  carrito.splice(index, 1);
  guardarCarrito();
  renderizarListaCarrito();
}

function actualizarTotalesCarrito() {
  const tipo = document.getElementById('tipo-entrega').value;
  document.getElementById('box-tienda').classList.toggle('hidden', tipo !== 'RECOJO');
  document.getElementById('box-delivery').classList.toggle('hidden', tipo !== 'DELIVERY');

  let subtotal = 0;
  carrito.forEach(item => {
    const prod = productosCache.find(p => p.id === item.producto_id);
    if (prod) {
      const unit = prod.en_oferta && prod.precio_oferta ? Number(prod.precio_oferta) : Number(prod.precio);
      subtotal += unit * item.cantidad;
    }
  });

  let envio = 0;
  if (tipo === 'DELIVERY' && subtotal > 0) {
    const parts = document.getElementById('select-distrito').value.split('|');
    envio = Number(parts[1]);
  }
  const igv = subtotal * 0.18;
  const total = subtotal + igv + envio;

  document.getElementById('cart-subtotal').textContent = `S/ ${subtotal.toFixed(2)}`;
  document.getElementById('cart-igv').textContent = `S/ ${igv.toFixed(2)}`;
  document.getElementById('cart-envio').textContent = `S/ ${envio.toFixed(2)}`;
  document.getElementById('cart-total').textContent = `S/ ${total.toFixed(2)}`;
}

async function confirmarPedido() {
  if (!usuarioActual) {
    cerrarModal('modal-carrito');
    alert('Por favor, inicia sesión o regístrate para confirmar tu pedido.');
    return abrirModal('modal-login');
  }
  if (carrito.length === 0) return alert('El carrito está vacío.');

  const tipo = document.getElementById('tipo-entrega').value;
  const [distrito, costoEnvio] = document.getElementById('select-distrito').value.split('|');

  const res = await fetch('/api/cotizaciones', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: carrito,
      tipo_entrega: tipo,
      tienda_id: document.getElementById('select-tienda').value,
      distrito_envio: distrito,
      direccion_envio: document.getElementById('direccion-envio').value,
      costo_envio: Number(costoEnvio)
    })
  });
  const data = await res.json();
  if (!res.ok) return alert(data.message);

  alert(`✅ Pedido #${data.cotizacion.id} confirmado por S/ ${data.cotizacion.total}`);
  carrito = [];
  guardarCarrito();
  cerrarModal('modal-carrito');
  await cargarProductos();
}

// ============================================================================
// 4. PANEL ADMINISTRATIVO Y GERENCIA GENERAL (FETCH API CRUD)
// ============================================================================
async function cargarDashboardAdmin() {
  const res = await fetch('/api/cotizaciones/admin/resumen');
  if (!res.ok) return;
  const data = await res.json();

  document.getElementById('kpi-pedidos').textContent = `${data.total_pedidos} pedidos`;
  document.getElementById('kpi-ingresos').textContent = `S/ ${Number(data.ingresos_totales).toFixed(2)}`;

  if (data.esSuperAdmin) {
    document.getElementById('kpi-costos').textContent = `S/ ${Number(data.costos_mercaderia).toFixed(2)}`;
    document.getElementById('kpi-ganancia').textContent = `S/ ${Number(data.ganancia_neta).toFixed(2)}`;
  }

  document.getElementById('tbody-ranking-productos').innerHTML = data.rankingProductos.map(p => `
    <tr>
      <td><strong>${p.codigo}</strong></td>
      <td>${p.nombre}</td>
      <td>${p.unidades_vendidas} unid.</td>
      <td>${p.stock} unid.</td>
    </tr>
  `).join('');

  document.getElementById('tbody-clientes').innerHTML = data.topClientes.map(c => `
    <tr>
      <td>${c.id}</td>
      <td>${c.nombre}</td>
      <td>${c.email}</td>
      <td>${c.pedidos}</td>
      <td><strong>S/ ${Number(c.total_comprado).toFixed(2)}</strong></td>
    </tr>
  `).join('');
}

function renderizarStockAdmin() {
  const cont = document.getElementById('lista-stock-admin');
  if (!cont) return;

  cont.innerHTML = productosCache.map(p => `
    <div class="stock-item">
      <div>
        <strong>${p.nombre}</strong> (${p.codigo})<br>
        <small>Stock: <strong>${p.stock}</strong> | Precio: S/ ${Number(p.precio).toFixed(2)}
        ${p.en_oferta ? `| 🔥 Oferta: S/ ${Number(p.precio_oferta).toFixed(2)}` : ''}</small>
      </div>
      <div style="display:flex; gap:0.4rem;">
        <button class="btn btn-warning btn-sm" onclick="reabastecer(${p.id})">+20 Stock</button>
        <button class="btn btn-primary btn-sm" onclick="toggleOferta(${p.id}, ${p.en_oferta}, ${p.precio})">
          ${p.en_oferta ? 'Quitar Oferta' : 'Poner Oferta'}
        </button>
      </div>
    </div>
  `).join('');
}

async function crearProductoAdmin(e) {
  e.preventDefault();
  const res = await fetch('/api/productos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      codigo: document.getElementById('prod-codigo').value,
      categoria: document.getElementById('prod-categoria').value,
      nombre: document.getElementById('prod-nombre').value,
      unidad: document.getElementById('prod-unidad').value,
      descripcion: document.getElementById('prod-descripcion').value,
      precio_costo: document.getElementById('prod-costo').value,
      precio: document.getElementById('prod-precio').value,
      stock: document.getElementById('prod-stock').value
    })
  });
  const data = await res.json();
  if (!res.ok) return alert(data.message);
  alert('Producto guardado en PostgreSQL.');
  e.target.reset();
  await cargarProductos();
  await cargarDashboardAdmin();
}

async function reabastecer(id) {
  await fetch(`/api/productos/${id}/stock`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cantidad: 20 })
  });
  await cargarProductos();
  await cargarDashboardAdmin();
}

async function toggleOferta(id, estadoActual, precioNormal) {
  if (estadoActual) {
    await fetch(`/api/productos/${id}/oferta`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ en_oferta: false, precio_oferta: null })
    });
  } else {
    const sugerido = (Number(precioNormal) * 0.85).toFixed(2);
    const nuevoPrecio = prompt(`Ingrese el precio de oferta (Precio normal: S/ ${precioNormal}):`, sugerido);
    if (!nuevoPrecio) return;
    await fetch(`/api/productos/${id}/oferta`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ en_oferta: true, precio_oferta: Number(nuevoPrecio) })
    });
  }
  await cargarProductos();
}

async function cargarUsuariosGerencia() {
  const res = await fetch('/api/auth/usuarios');
  if (!res.ok) return;
  const usuarios = await res.json();

  document.getElementById('tbody-usuarios-roles').innerHTML = usuarios.map(u => `
    <tr>
      <td>${u.id}</td>
      <td>${u.nombre}</td>
      <td>${u.email}</td>
      <td><strong>${u.rol}</strong></td>
      <td>${u.solicita_admin ? '🔔 Solicita Admin' : '—'}</td>
      <td>
        ${u.rol === 'SUPER_ADMIN' ? 'Gerente General' :
          u.rol === 'CLIENTE'
            ? `<button class="btn btn-warning btn-sm" onclick="cambiarRolUsuario(${u.id}, 'ADMIN')">✔ Hacer Admin</button>`
            : `<button class="btn btn-danger btn-sm" onclick="cambiarRolUsuario(${u.id}, 'CLIENTE')">✖ Quitar Admin</button>`
        }
      </td>
    </tr>
  `).join('');
}

async function cambiarRolUsuario(id, nuevoRol) {
  const res = await fetch(`/api/auth/usuarios/${id}/rol`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rol: nuevoRol })
  });
  const data = await res.json();
  if (!res.ok) return alert(data.message);
  await cargarUsuariosGerencia();
}

// ============================================================================
// UTILIDADES DE INTERFAZ
// ============================================================================
function abrirModal(id) { document.getElementById(id).classList.remove('hidden'); }
function cerrarModal(id) { document.getElementById(id).classList.add('hidden'); }

function togglePassword(inputId) {
  const inp = document.getElementById(inputId);
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function cambiarTab(tabId, btn) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tabId).classList.remove('hidden');
  btn.classList.add('active');
}