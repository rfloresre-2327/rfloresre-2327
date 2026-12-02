const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const quoteRoutes = require('./routes/quoteRoutes');

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'construtech_g05_secret_2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 }
}));

// Servir archivos estáticos del FrontEnd
app.use(express.static(path.join(__dirname, 'public')));

// Endpoints de la API RESTful
app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/cotizaciones', quoteRoutes);

app.listen(PORT, () => {
  console.log(`🚀 CONSTRUTECH G05 activo en http://localhost:${PORT}`);
});