-- ============================================================================
-- BASE DE DATOS RELACIONAL CONSTRUTECH G05 — HASTA LABORATORIO 08
-- ============================================================================

DROP TABLE IF EXISTS detalle_cotizacion CASCADE;
DROP TABLE IF EXISTS cotizaciones CASCADE;
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS tiendas CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- 1. Tabla de Usuarios con 3 roles (CLIENTE, ADMIN, SUPER_ADMIN)
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'CLIENTE'
        CHECK (rol IN ('CLIENTE', 'ADMIN', 'SUPER_ADMIN')),
    solicita_admin BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Tiendas / Sedes Físicas
CREATE TABLE tiendas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    distrito VARCHAR(80) NOT NULL,
    horario VARCHAR(100) NOT NULL
);

-- 3. Tabla de Productos con Ofertas y Costos de Gerencia
CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(30) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    unidad VARCHAR(50) NOT NULL,
    descripcion TEXT,
    precio_costo NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (precio_costo >= 0),
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    en_oferta BOOLEAN NOT NULL DEFAULT FALSE,
    precio_oferta NUMERIC(10,2) CHECK (precio_oferta IS NULL OR precio_oferta >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabla de Cotizaciones / Ventas
CREATE TABLE cotizaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    tipo_entrega VARCHAR(30) NOT NULL DEFAULT 'RECOJO',
    tienda_id INTEGER REFERENCES tiendas(id),
    distrito_envio VARCHAR(100),
    direccion_envio VARCHAR(220),
    costo_envio NUMERIC(10,2) NOT NULL DEFAULT 0,
    subtotal NUMERIC(10,2) NOT NULL,
    igv NUMERIC(10,2) NOT NULL,
    total NUMERIC(10,2) NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'CONFIRMADO',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla de Detalle de Cotizaciones / Ventas
CREATE TABLE detalle_cotizacion (
    id SERIAL PRIMARY KEY,
    cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE,
    producto_id INTEGER NOT NULL REFERENCES productos(id),
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10,2) NOT NULL,
    costo_unitario NUMERIC(10,2) NOT NULL DEFAULT 0,
    subtotal_linea NUMERIC(10,2) NOT NULL
);

-- Datos iniciales de Sedes en Arequipa
INSERT INTO tiendas (nombre, direccion, distrito, horario) VALUES
('Sede Central Parque Industrial', 'Av. Parra 340, Parque Industrial', 'Cercado - Arequipa', 'Lun-Sáb 8:00 a.m. - 6:00 p.m.'),
('Sede Norte Cerro Colorado', 'Av. Aviación Km 6.5', 'Cerro Colorado - Arequipa', 'Lun-Sáb 8:30 a.m. - 5:30 p.m.'),
('Sede Sur José Luis Bustamante', 'Av. Dolores 412', 'J.L. Bustamante y Rivero', 'Lun-Vie 9:00 a.m. - 6:00 p.m.');

-- Catálogo inicial de Ingeniería y Construcción
INSERT INTO productos (codigo, nombre, categoria, unidad, descripcion, precio_costo, precio, en_oferta, precio_oferta, stock) VALUES
('ACA-001', 'Porcelanato Líquido Epóxico 3D Autonivelante', 'Acabados Arquitectónicos', 'Kit 5 kg', 'Resina epóxica de alto brillo y resistencia mecánica para pisos industriales y residenciales.', 140.00, 220.00, TRUE, 189.00, 18),
('ACA-002', 'Panel WPC Acanalado Interior Tipo Madera Nogal', 'Acabados Arquitectónicos', 'Panel 2.90m', 'Revestimiento acústico y térmico compuesto de madera y polímero de alta densidad.', 48.00, 79.00, FALSE, NULL, 42),
('ACA-003', 'Pintura Poliuretánica Anti-Corrosiva Bicomponente', 'Acabados Arquitectónicos', 'Galón', 'Acabado industrial de alta durabilidad frente a radiación UV y ambientes químicos.', 95.00, 155.00, TRUE, 135.00, 9),
('ADH-101', 'Adhesivo Epóxico Estructural de Anclaje Químico', 'Adhesivos Técnicos', 'Cartucho 600ml', 'Fijación estructural de alta carga para varillas corrugadas y pernos en concreto fisurado.', 52.00, 88.00, FALSE, NULL, 25),
('ADH-102', 'Sellador Elastomérico de Poliuretano Sikaflex-1A', 'Adhesivos Técnicos', 'Salchicha 600ml', 'Sellado hermético de juntas de dilatación con alta elasticidad permanente.', 24.00, 42.00, TRUE, 36.00, 30),
('ADH-103', 'Pegamento Flexible Blanco Tipo C2TE S1', 'Adhesivos Técnicos', 'Bolsa 25kg', 'Mortero adhesivo deformable de alta adherencia para porcelanatos de gran formato.', 26.00, 45.00, FALSE, NULL, 7),
('TRV-201', 'Ascensor Panorámico sin Sala de Máquinas (8 Pas.)', 'Transporte Vertical', 'Equipo Completo', 'Sistema Gearless silencioso con cabina panorámica de vidrio laminado y control VVVF.', 48500.00, 68900.00, FALSE, NULL, 4),
('TRV-202', 'Montacargas Industrial Hidráulico 2500 kg', 'Transporte Vertical', 'Equipo Completo', 'Plataforma elevadora de carga pesada con válvulas de seguridad anti-caída.', 29000.00, 42500.00, TRUE, 39800.00, 3);