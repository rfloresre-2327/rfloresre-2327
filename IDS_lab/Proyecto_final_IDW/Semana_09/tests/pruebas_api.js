/**
 * Plan de Pruebas Integradas y de API - CONSTRUTECH G05 (Laboratorio 09)
 * Ejecutar en local:  node tests/pruebas_api.js
 * Ejecutar en nube:   node tests/pruebas_api.js https://tu-app.onrender.com
 */
const BASE_URL = process.argv[2] || 'http://localhost:10000';

async function ejecutarPruebas() {
  console.log(`\n🧪 Iniciando Plan de Pruebas sobre: ${BASE_URL}\n`);
  let cookieGerente = '';

  // 1. Healthcheck y conexión PostgreSQL
  const resHealth = await fetch(`${BASE_URL}/api/health`);
  console.log('1. [GET /api/health] Conexión Nube:', resHealth.status, await resHealth.json());

  // 2. Catálogo público
  const resProd = await fetch(`${BASE_URL}/api/productos`);
  const productos = await resProd.json();
  console.log('2. [GET /api/productos] Productos cargados:', resProd.status, `(${productos.length} registros)`);

  // 3. Prueba negativa: Validación de campos vacíos
  const resVacio = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre: '', email: '', password: '' })
  });
  console.log('3. [POST /api/auth/register - Vacío] Esperado 400 -> Obtenido:', resVacio.status);

  // 4. Prueba negativa: Correo duplicado
  const resDup = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: 'Prueba Duplicado',
      email: 'gerente_proyecto@ldwunsa.com',
      password: '123'
    })
  });
  console.log('4. [POST /api/auth/register - Duplicado] Esperado 409 -> Obtenido:', resDup.status);

  // 5. Prueba negativa: Ruta protegida sin sesión (401/403)
  const resSinAuth = await fetch(`${BASE_URL}/api/productos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre: 'Producto Intruso', precio: 10 })
  });
  console.log('5. [POST /api/productos - Sin Sesión] Esperado 401/403 -> Obtenido:', resSinAuth.status);

  // 6. Flujo positivo: Login Gerente General (SUPER_ADMIN)
  const resLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'gerente_proyecto@ldwunsa.com',
      password: '123456'
    })
  });
  cookieGerente = resLogin.headers.get('set-cookie') || '';
  console.log('6. [POST /api/auth/login - SUPER_ADMIN] Estado:', resLogin.status, await resLogin.json());

  // 7. Flujo positivo: Verificación de sesión activa (/api/auth/me)
  const resMe = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Cookie: cookieGerente }
  });
  console.log('7. [GET /api/auth/me] Sesión verificada:', resMe.status, await resMe.json());

  // 8. Cierre de sesión
  const resLogout = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: cookieGerente }
  });
  console.log('8. [POST /api/auth/logout] Cierre de sesión:', resLogout.status);

  console.log('\n✅ Todas las pruebas integradas del Laboratorio 09 finalizaron.\n');
}

ejecutarPruebas().catch((err) => console.error('❌ Error ejecutando pruebas:', err.message));