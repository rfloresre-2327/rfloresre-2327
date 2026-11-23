let allProducts = [];
let quoteCart = JSON.parse(localStorage.getItem('construtech_quote_cart')) || [];
let currentUser = null;

const catalogGrid = document.querySelector('#catalog-grid');
const filterCategory = document.querySelector('#filter-category');
const searchInput = document.querySelector('#search-input');
const quoteTableBody = document.querySelector('#quote-table-body');
const quoteSubtotalEl = document.querySelector('#quote-subtotal');
const quoteIgvEl = document.querySelector('#quote-igv');
const quoteTotalEl = document.querySelector('#quote-total');

document.addEventListener('DOMContentLoaded', () => {
  checkSessionStatus();
  fetchProducts();
  renderQuoteCart();
});

// =========================================================================
// 1. AUTENTICACIÓN Y GESTIÓN DE SESIÓN (Fetch API async/await)
// =========================================================================

async function checkSessionStatus() {
  try {
    const res = await fetch('/api/auth/perfil');
    if (res.ok) {
      const result = await res.json();
      currentUser = result.data;
      updateAuthUI(true);
    } else {
      currentUser = null;
      updateAuthUI(false);
    }
  } catch (err) {
    console.error('Error verificando sesión:', err);
  }
}

function updateAuthUI(isAuthenticated) {
  const authButtons = document.querySelector('#auth-buttons');
  const userPanel = document.querySelector('#user-panel');
  const userDisplayName = document.querySelector('#user-display-name');
  const btnNewProduct = document.querySelector('#btn-open-new-product');

  if (isAuthenticated && currentUser) {
    authButtons.classList.add('d-none');
    userPanel.classList.remove('d-none');
    userPanel.classList.add('d-flex');
    userDisplayName.textContent = `${currentUser.nombre} (${currentUser.role})`;

    if (currentUser.role === 'admin') {
      btnNewProduct.classList.remove('d-none');
    } else {
      btnNewProduct.classList.add('d-none');
    }
  } else {
    authButtons.classList.remove('d-none');
    userPanel.classList.add('d-none');
    userPanel.classList.remove('d-flex');
    btnNewProduct.classList.add('d-none');
  }
}

document.querySelector('#register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const alertBox = document.querySelector('#register-alert');

  const payload = {
    nombre: document.querySelector('#reg-nombre').value,
    empresa: document.querySelector('#reg-empresa').value,
    role: document.querySelector('#reg-role').value,
    email: document.querySelector('#reg-email').value,
    password: document.querySelector('#reg-password').value
  };

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    alertBox.classList.remove('d-none', 'alert-success', 'alert-danger');
    if (res.ok) {
      alertBox.classList.add('alert-success');
      alertBox.textContent = 'Registro exitoso en PostgreSQL. Ahora puede iniciar sesión.';
      e.target.reset();
    } else {
      alertBox.classList.add('alert-danger');
      alertBox.textContent = data.message;
    }
  } catch (error) {
    console.error(error);
  }
});

document.querySelector('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const alertBox = document.querySelector('#login-alert');

  const payload = {
    email: document.querySelector('#login-email').value,
    password: document.querySelector('#login-password').value
  };

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (res.ok) {
      currentUser = data.data;
      updateAuthUI(true);
      e.target.reset();
      alertBox.classList.add('d-none');
      bootstrap.Modal.getInstance(document.querySelector('#loginModal')).hide();
    } else {
      alertBox.classList.remove('d-none');
      alertBox.classList.add('alert-danger');
      alertBox.textContent = data.message;
    }
  } catch (error) {
    console.error(error);
  }
});

document.querySelector('#btn-logout').addEventListener('click', async () => {
  try {
    const res = await fetch('/api/auth/logout', { method: 'POST' });
    if (res.ok) {
      currentUser = null;
      updateAuthUI(false);
      alert('Sesión cerrada correctamente.');
    }
  } catch (error) {
    console.error(error);
  }
});

document.querySelector('#btn-ver-perfil').addEventListener('click', async () => {
  const profileDetails = document.querySelector('#profile-details');
  const quotesList = document.querySelector('#user-quotes-list');

  try {
    const [perfilRes, quotesRes] = await Promise.all([
      fetch('/api/auth/perfil'),
      fetch('/api/cotizaciones')
    ]);

    if (perfilRes.ok) {
      const { data: user } = await perfilRes.json();
      profileDetails.innerHTML = `
        <p class="mb-1"><strong>Nombre:</strong> ${user.nombre}</p>
        <p class="mb-1"><strong>Correo:</strong> ${user.email}</p>
        <p class="mb-1"><strong>Empresa:</strong> ${user.empresa}</p>
        <p class="mb-0"><strong>Rol:</strong> <span class="badge bg-dark">${user.role}</span></p>
      `;
    }

    if (quotesRes.ok) {
      const { data: quotes } = await quotesRes.json();
      if (quotes.length === 0) {
        quotesList.innerHTML = `<div class="list-group-item text-muted small">Aún no ha registrado cotizaciones en la base de datos.</div>`;
      } else {
        quotesList.innerHTML = quotes
          .map(
            (q) => `
            <div class="list-group-item">
              <div class="d-flex justify-content-between">
                <strong>${q.codigo_cotizacion} - ${q.proyecto_nombre}</strong>
                <span class="badge bg-warning text-dark">${q.estado}</span>
              </div>
              <small class="text-muted">Ítems: ${q.total_items} | Total (inc. IGV): S/ ${q.total_estimado.toFixed(2)}</small>
            </div>
          `
          )
          .join('');
      }
    }
  } catch (error) {
    console.error(error);
  }
});

// =========================================================================
// 2. CATÁLOGO DE PRODUCTOS Y SERVICIOS (CRUD PostgreSQL)
// =========================================================================

async function fetchProducts() {
  const categoria = filterCategory.value;
  const search = searchInput.value.trim();

  const params = new URLSearchParams();
  if (categoria !== 'Todas') params.append('categoria', categoria);
  if (search) params.append('search', search);

  try {
    const res = await fetch(`/api/productos?${params.toString()}`);
    const result = await res.json();
    allProducts = result.data || [];
    renderCatalog(allProducts);
  } catch (error) {
    console.error('Error cargando catálogo:', error);
  }
}

function renderCatalog(products) {
  if (products.length === 0) {
    catalogGrid.innerHTML = `<p class="text-muted">No se encontraron productos o servicios con los filtros actuales.</p>`;
    return;
  }

  const isAdmin = currentUser && currentUser.role === 'admin';

  catalogGrid.innerHTML = products
    .map(
      (prod) => `
      <article class="product-card">
        <div>
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="badge bg-secondary">${prod.codigo}</span>
            <span class="badge bg-warning text-dark">${prod.tipo}</span>
          </div>
          <h3 class="h6 fw-bold mb-1">${prod.nombre}</h3>
          <p class="text-primary small fw-semibold mb-2">${prod.categoria}</p>
          <p class="small text-muted mb-3">${prod.descripcion}</p>
        </div>
        <div>
          <div class="d-flex justify-content-between align-items-center border-top pt-2 mb-3">
            <span class="fs-5 fw-bold text-dark">S/ ${prod.precio.toFixed(2)}</span>
            <span class="small text-muted">por ${prod.unidad}</span>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-dark btn-sm flex-grow-1" onclick="addToQuote(${prod.id})">
              <i class="bi bi-plus-lg text-warning"></i> Agregar a Cotización
            </button>
            ${
              isAdmin
                ? `<button class="btn btn-outline-danger btn-sm" onclick="deleteProduct(${prod.id})" title="Eliminar producto"><i class="bi bi-trash"></i></button>`
                : ''
            }
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

filterCategory.addEventListener('change', fetchProducts);
searchInput.addEventListener('input', fetchProducts);

document.querySelector('#new-product-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    codigo: document.querySelector('#prod-codigo').value,
    categoria: document.querySelector('#prod-categoria').value,
    nombre: document.querySelector('#prod-nombre').value,
    precio: document.querySelector('#prod-precio').value,
    unidad: document.querySelector('#prod-unidad').value,
    descripcion: document.querySelector('#prod-descripcion').value
  };

  try {
    const res = await fetch('/api/productos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (res.ok) {
      e.target.reset();
      bootstrap.Modal.getInstance(document.querySelector('#newProductModal')).hide();
      fetchProducts();
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error(error);
  }
});

window.deleteProduct = async function (id) {
  if (!confirm('¿Seguro que deseas eliminar este producto de PostgreSQL?')) return;
  try {
    const res = await fetch(`/api/productos/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      fetchProducts();
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error(error);
  }
};

// =========================================================================
// 3. COTIZADOR CON LOCALSTORAGE Y PERSISTENCIA EN POSTGRESQL
// =========================================================================

window.addToQuote = function (productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;

  const existingItem = quoteCart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.cantidad += 1;
  } else {
    quoteCart.push({
      id: product.id,
      codigo: product.codigo,
      nombre: product.nombre,
      precio: product.precio,
      cantidad: 1
    });
  }

  saveAndRenderQuote();
};

window.removeFromQuote = function (productId) {
  quoteCart = quoteCart.filter((item) => item.id !== productId);
  saveAndRenderQuote();
};

function saveAndRenderQuote() {
  localStorage.setItem('construtech_quote_cart', JSON.stringify(quoteCart));
  renderQuoteCart();
}

function renderQuoteCart() {
  if (quoteCart.length === 0) {
    quoteTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-4">
          No hay materiales ni servicios en su lista de cotización.
        </td>
      </tr>
    `;
    quoteSubtotalEl.textContent = 'S/ 0.00';
    quoteIgvEl.textContent = 'S/ 0.00';
    quoteTotalEl.textContent = 'S/ 0.00';
    return;
  }

  quoteTableBody.innerHTML = quoteCart
    .map(
      (item) => `
      <tr>
        <td><span class="badge bg-light text-dark border">${item.codigo}</span></td>
        <td class="small fw-semibold">${item.nombre}</td>
        <td>S/ ${item.precio.toFixed(2)}</td>
        <td>${item.cantidad}</td>
        <td class="fw-bold">S/ ${(item.precio * item.cantidad).toFixed(2)}</td>
        <td>
          <button class="btn btn-outline-danger btn-sm" onclick="removeFromQuote(${item.id})">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `
    )
    .join('');

  const subtotal = quoteCart.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  const igv = subtotal * 0.18;
  const total = subtotal + igv;

  quoteSubtotalEl.textContent = `S/ ${subtotal.toFixed(2)}`;
  quoteIgvEl.textContent = `S/ ${igv.toFixed(2)}`;
  quoteTotalEl.textContent = `S/ ${total.toFixed(2)}`;
}

document.querySelector('#btn-clear-quote').addEventListener('click', () => {
  quoteCart = [];
  saveAndRenderQuote();
});

document.querySelector('#quote-submit-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  if (quoteCart.length === 0) {
    alert('Agregue al menos un producto o servicio antes de enviar la cotización.');
    return;
  }

  const payload = {
    proyectoNombre: document.querySelector('#project-name').value,
    items: quoteCart
  };

  try {
    const res = await fetch('/api/cotizaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (res.status === 401) {
      alert('Debe iniciar sesión para registrar una cotización formal.');
      new bootstrap.Modal(document.querySelector('#loginModal')).show();
      return;
    }

    if (res.ok) {
      alert(`¡Cotización guardada en PostgreSQL! Código: ${data.data.codigo_cotizacion}`);
      quoteCart = [];
      saveAndRenderQuote();
      e.target.reset();
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error(error);
  }
});