const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./database/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const quoteRoutes = require('./routes/quoteRoutes');

const app = express();
const PORT = process.env.PORT || 10000;
const isProduction = process.env.NODE_ENV === 'production';

// Indispensable en Render / Railway para que express-session reconozca HTTPS detrás del proxy
if (isProduction) {
  app.set('trust proxy', 1);
}

// Middlewares globales
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Sesiones compatibles con Desarrollo (HTTP) y Producción (HTTPS)
app.use(session({
  secret: process.env.SESSION_SECRET || 'construtech_g05_clave_secreta_2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// Endpoint de monitoreo (Healthcheck para PaaS y pruebas de API)
app.get('/api/health', async (req, res) => {
  try {
    const dbCheck = await db.query('SELECT NOW() AS hora_servidor');
    res.status(200).json({
      estado: 'OK',
      proyecto: 'CONSTRUTECH G05',
      entorno: process.env.NODE_ENV || 'development',
      base_datos: 'Conectada a Supabase PostgreSQL',
      hora_bd: dbCheck.rows[0].hora_servidor
    });
  } catch (error) {
    res.status(500).json({
      estado: 'ERROR',
      detalle: error.message
    });
  }
});

// Rutas REST API
app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/cotizaciones', quoteRoutes);

// Fallback SPA para cualquier ruta del frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 CONSTRUTECH G05 [${process.env.NODE_ENV || 'development'}] activo en puerto ${PORT}`);
});