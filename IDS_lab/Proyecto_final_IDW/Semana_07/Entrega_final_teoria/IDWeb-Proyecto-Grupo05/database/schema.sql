-- 1. Tabla de Usuarios (Lab 07 + Lab 08)
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    empresa VARCHAR(120) DEFAULT 'Cliente Particular',
    role VARCHAR(20) NOT NULL DEFAULT 'cliente' CHECK (role IN ('cliente', 'admin')),
    password_hash VARCHAR(255) NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Productos y Servicios de Construcción (3 Especialidades Grupo 05)
CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(80) NOT NULL CHECK (
        categoria IN (
            'Acabados de Construcción',
            'Adhesivos, selladores y cintas',
            'Ascensores y Elevadores'
        )
    ),
    tipo VARCHAR(40) NOT NULL DEFAULT 'Producto',
    precio NUMERIC(10, 2) NOT NULL CHECK (precio > 0),
    unidad VARCHAR(50) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 10 CHECK (stock >= 0),
    descripcion TEXT NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla Cabecera de Cotizaciones (Relación 1:N con Usuarios)
CREATE TABLE IF NOT EXISTS cotizaciones (
    id SERIAL PRIMARY KEY,
    codigo_cotizacion VARCHAR(30) UNIQUE NOT NULL,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    proyecto_nombre VARCHAR(150) NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL,
    igv NUMERIC(12, 2) NOT NULL,
    total_estimado NUMERIC(12, 2) NOT NULL,
    estado VARCHAR(50) NOT NULL DEFAULT 'Pendiente de Revisión Técnica',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabla Detalle de Cotizaciones (Relación N:M entre Cotizaciones y Productos)
CREATE TABLE IF NOT EXISTS detalle_cotizacion (
    id SERIAL PRIMARY KEY,
    cotizacion_id INTEGER NOT NULL REFERENCES cotizaciones(id) ON DELETE CASCADE,
    producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10, 2) NOT NULL,
    subtotal_linea NUMERIC(12, 2) NOT NULL
);

-- 5. Inserción de Catálogo Base (Subproductos y Servicios del Grupo 05)
INSERT INTO productos (codigo, nombre, categoria, tipo, precio, unidad, stock, descripcion)
VALUES
(
    'ACB-001',
    'Porcelanato Líquido Epóxico Alto Tránsito',
    'Acabados de Construcción',
    'Producto',
    185.50,
    'Galón (3.78 L)',
    45,
    'Recubrimiento autonivelante brillante resistente a abrasión e impactos para pisos industriales y residenciales.'
),
(
    'ACB-002',
    'Revestimiento Microcemento Alisado Arquitectónico',
    'Acabados de Construcción',
    'Servicio + Material',
    95.00,
    'm² instalado',
    120,
    'Aplicación continua sin juntas sobre muros y suelos existentes con sellador poliuretánico mate.'
),
(
    'ADH-001',
    'Sellador Poliuretano Elástico SikaFlex Construcción',
    'Adhesivos, selladores y cintas',
    'Producto',
    34.90,
    'Cartucho 300 ml',
    200,
    'Sellador monocomponente de alta elasticidad para juntas de dilatación, fachadas y carpintería metálica.'
),
(
    'ADH-002',
    'Cinta Estructural Doble Contacto VHB Alta Resistencia',
    'Adhesivos, selladores y cintas',
    'Producto',
    68.00,
    'Rollo 19mm x 33m',
    85,
    'Cinta acrílica de espuma viscoelástica para fijación de paneles compuestos de aluminio y vidrio templado.'
),
(
    'ASC-001',
    'Ascensor Panorámico Gearless Sin Cuarto de Máquinas',
    'Ascensores y Elevadores',
    'Equipo + Instalación',
    48500.00,
    'Sistema (6 paradas)',
    4,
    'Elevador de pasajeros capacidad 630 kg (8 personas) con tracción síncrona de imanes permanentes y cabina de acero inoxidable.'
),
(
    'ASC-002',
    'Mantenimiento Preventivo y Certificación de Elevadores',
    'Ascensores y Elevadores',
    'Servicio Técnico',
    650.00,
    'Visita mensual',
    30,
    'Inspección de cables de tracción, frenos electromecánicos, limitador de velocidad y tablero VVVF según norma EM.070.'
)
ON CONFLICT (codigo) DO NOTHING;