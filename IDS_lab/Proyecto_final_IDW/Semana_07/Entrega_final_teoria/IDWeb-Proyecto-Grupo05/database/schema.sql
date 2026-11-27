-- ============================================================================
-- ESQUEMA COMPLETO CONSTRUTECH G05 (RBAC 3 NIVELES + OFERTAS + ENVÍOS)
-- ============================================================================

DROP TABLE IF EXISTS detalle_cotizacion CASCADE;
DROP TABLE IF EXISTS cotizaciones CASCADE;
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS tiendas CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- 1. TABLA DE USUARIOS CON JERARQUÍA DE ROLES
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'CLIENTE' CHECK (rol IN ('CLIENTE', 'ADMIN', 'SUPER_ADMIN')),
    solicita_admin BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABLA DE PRODUCTOS (CON COSTO INTERNO, OFERTAS Y STOCK)
CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(30) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    descripcion TEXT NOT NULL,
    unidad VARCHAR(40) NOT NULL,
    costo_compra NUMERIC(10, 2) NOT NULL CHECK (costo_compra >= 0),
    precio NUMERIC(10, 2) NOT NULL CHECK (precio > 0),
    en_oferta BOOLEAN NOT NULL DEFAULT FALSE,
    precio_oferta NUMERIC(10, 2) CHECK (precio_oferta IS NULL OR precio_oferta > 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABLA DE TIENDAS FÍSICAS PARA RECOJO EN SEDE
CREATE TABLE tiendas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    distrito VARCHAR(80) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    horario VARCHAR(100) NOT NULL,
    maps_url TEXT NOT NULL
);

-- 4. TABLA DE COMPRAS / COTIZACIONES (CON ENTREGA Y COSTO DE ENVÍO)
CREATE TABLE cotizaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    tipo_entrega VARCHAR(20) NOT NULL CHECK (tipo_entrega IN ('TIENDA', 'DOMICILIO')),
    tienda_id INTEGER REFERENCES tiendas(id) ON DELETE SET NULL,
    distrito_envio VARCHAR(80),
    direccion_entrega VARCHAR(250),
    costo_envio NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    subtotal NUMERIC(10, 2) NOT NULL,
    igv NUMERIC(10, 2) NOT NULL,
    total NUMERIC(10, 2) NOT NULL,
    costo_total_empresa NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    estado VARCHAR(30) NOT NULL DEFAULT 'CONFIRMADA',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. DETALLE DE PRODUCTOS POR COMPRA
CREATE TABLE detalle_cotizacion (
    id SERIAL PRIMARY KEY,
    cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE,
    producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10, 2) NOT NULL,
    costo_unitario NUMERIC(10, 2) NOT NULL,
    subtotal_item NUMERIC(10, 2) NOT NULL
);

-- ============================================================================
-- DATOS INICIALES (TIENDAS FÍSICAS + CATÁLOGO DE PRODUCTOS CON OFERTAS)
-- ============================================================================

INSERT INTO tiendas (nombre, distrito, direccion, horario, maps_url) VALUES
('Sede Central Parque Industrial', 'Arequipa (Cercado)', 'Av. Alfonso Ugarte 512, Parque Industrial', 'Lun - Sáb: 7:30 AM - 6:30 PM', 'https://maps.google.com/?q=-16.4167,-71.5450'),
('Sede Comercial Av. Ejército', 'Cayma', 'Av. Ejército 1045, Cayma, Arequipa', 'Lun - Sáb: 8:00 AM - 7:00 PM', 'https://maps.google.com/?q=-16.3889,-71.5489'),
('Almacén Logístico Cono Norte', 'Cerro Colorado', 'Av. Aviación Km 6.5, Cerro Colorado', 'Lun - Sáb: 7:00 AM - 5:30 PM', 'https://maps.google.com/?q=-16.3650,-71.5680');

INSERT INTO productos (codigo, nombre, categoria, descripcion, unidad, costo_compra, precio, en_oferta, precio_oferta, stock) VALUES
('ACA-001', 'Porcelanato Líquido Epóxico Industrial 5L', 'Acabados Arquitectónicos', 'Recubrimiento autonivelante de alta resistencia química y mecánica para pisos industriales y comerciales.', 'Balde 5L', 145.00, 220.00, TRUE, 185.00, 35),
('ACA-002', 'Microcemento Arquitectónico Satinado Gris', 'Acabados Arquitectónicos', 'Revestimiento continuo de 3mm de espesor sin juntas para muros y pisos modernos de alto tránsito.', 'Bolsa 20kg', 68.00, 110.00, FALSE, NULL, 50),
('ACA-003', 'Pintura Poliuretánica Anti-Corrosiva Bicomp.', 'Acabados Arquitectónicos', 'Acabado protector UV de alto brillo para estructuras metálicas expuestas a ambientes salinos o industriales.', 'Galón 4L', 82.00, 135.00, TRUE, 112.00, 8),
('ACA-004', 'Panel Acústico Perforado de Madera Ignífuga', 'Acabados Arquitectónicos', 'Panel decorativo fonoabsorbente certificado bajo norma contra incendios para auditorios y oficinas.', 'Plancha 2.4x1.2m', 110.00, 175.00, FALSE, NULL, 22),

('ADH-101', 'Sellador Poliuretánico Estructural ASTM C920', 'Adhesivos Técnicos', 'Sellador elastomérico de un componente para juntas de dilatación en concreto, fachadas y prefabricados.', 'Salchicha 600ml', 18.50, 32.00, TRUE, 26.50, 120),
('ADH-102', 'Mortero Epóxico de Anclaje Químico Ultra-Fast', 'Adhesivos Técnicos', 'Resina epóxica bicomponente de curado rápido para anclaje de varillas corrugadas y pernos estructurales.', 'Cartucho 385ml', 42.00, 74.00, FALSE, NULL, 45),
('ADH-103', 'Pegamento Flexible Blanco Tipo C2TE S1', 'Adhesivos Técnicos', 'Adhesivo cementicio de alta deformabilidad para porcelanatos de gran formato y fachadas exteriores.', 'Bolsa 25kg', 24.00, 44.00, TRUE, 36.00, 7),
('ADH-104', 'Puente de Adherencia Epóxico Concreto Nuevo/Viejo', 'Adhesivos Técnicos', 'Adhesivo estructural para unión monolítica entre hormigón endurecido y hormigón fresco.', 'Juego 1kg', 39.00, 65.00, FALSE, NULL, 30),

('TRV-201', 'Ascensor Panorámico sin Sala de Máquinas (8 Pas.)', 'Transporte Vertical', 'Equipo electromecánico Gearless bajo Norma Técnica EM.070 con cabina en acero inoxidable y vidrio templado.', 'Equipo Completo', 48500.00, 68000.00, TRUE, 62500.00, 4),
('TRV-202', 'Montacargas Industrial Hidráulico 2500 kg', 'Transporte Vertical', 'Plataforma elevadora de carga pesada para almacenes y plantas industriales con doble pistón sincronizado.', 'Equipo Completo', 32000.00, 45500.00, FALSE, NULL, 3),
('TRV-203', 'Kit de Modernización Controlador VVVF Inteligente', 'Transporte Vertical', 'Tablero de control con variador de frecuencia regenerativo y botoneras táctiles braille según Norma A.120.', 'Kit Completo', 6200.00, 9400.00, TRUE, 8100.00, 9),
('TRV-204', 'Cable de Tracción Acero Alma de Fibra 10mm (100m)', 'Transporte Vertical', 'Rollo de cable de acero galvanizado de alta flexibilidad para sistemas de tracción de ascensores.', 'Rollo 100m', 780.00, 1250.00, FALSE, NULL, 15);

-- ============================================================================
-- IMPORTANTE: DESPUÉS DE REGISTRARTE EN LA WEB CON TU CORREO, EJECUTA ESTA LÍNEA
-- EN SUPABASE REEMPLAZANDO EL CORREO PARA CONVERTIRTE EN EL ÚNICO SUPER_ADMIN:
-- ============================================================================
-- UPDATE usuarios SET rol = 'SUPER_ADMIN', solicita_admin = FALSE WHERE email = 'rfloresre@unsa.edu.pe';