require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const requestLogger = require('./middlewares/logger');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const quoteRoutes = require('./routes/quoteRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Necesario cuando se despliega detrás de un proxy HTTPS (Render / Railway - Lab 09)
app.set('trust proxy', 1);

// 1. Middlewares globales
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// 2. Sesiones y Cookies Seguras
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'fallback_secret_key_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 2 // 2 horas
    }
  })
);

// 3. Archivos Estáticos del Frontend
app.use(express.static(path.join(__dirname, 'public')));

// 4. Rutas de la API RESTful
app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/cotizaciones', quoteRoutes);

// 5. Endpoint de verificación de salud para la nube (Health Check)
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', environment: process.env.NODE_ENV || 'development' });
});

// 6. Manejo de rutas API inexistentes (404)
app.use('/api/*', (req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `El recurso ${req.originalUrl} no existe.`
  });
});

// 7. Middleware Global de Errores
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`==========================================================`);
  console.log(` CONSTRUTECH G05 (Full Stack + PostgreSQL) corriendo en:`);
  console.log(` http://localhost:${PORT}`);
  console.log(`==========================================================`);
});