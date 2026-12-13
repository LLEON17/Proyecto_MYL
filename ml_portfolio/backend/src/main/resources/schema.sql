-- ============================================================================
-- M&L SEGURIDAD & TELECOMUNICACIONES - ESQUEMA RELACIONAL NORMALIZADO (MySQL 8)
-- Proyecto Formativo SENA ADSO | Ficha: 3234206
-- Aprendiz: Luisa Fernanda León Bayter | Instructora: Yeimy Barrera
-- Aplicación de Normalización: 1FN (Atributos atómicos), 2FN (Dependencia total),
-- 3FN (Sin dependencias transitivas - Tabla roles, categorias, proveedores, etc.)
-- ============================================================================

-- 1. Configuración general de la empresa (RF-80, RNF-15)
CREATE TABLE IF NOT EXISTS configuracion_empresa (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre_comercial VARCHAR(150) NOT NULL,
    razon_social VARCHAR(200) NOT NULL,
    nombre_prestador VARCHAR(150) NOT NULL,
    tipo_documento VARCHAR(20) NOT NULL DEFAULT 'C.C.',
    numero_documento VARCHAR(40) NOT NULL,
    regimen_tributario VARCHAR(180) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    telefono VARCHAR(30) NOT NULL,
    whatsapp VARCHAR(30) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    horario VARCHAR(120) NOT NULL,
    validez_cotizacion_dias INT NOT NULL DEFAULT 15,
    alerta_precios_dias INT NOT NULL DEFAULT 30,
    datos_bancarios_texto TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Control dinámico de consecutivos anuales (reinicio automático a 001 cada año: 2026, 2027...)
CREATE TABLE IF NOT EXISTS consecutivos_anuales (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo_documento VARCHAR(40) NOT NULL,
    prefijo VARCHAR(10) NOT NULL,
    anio INT NOT NULL,
    ultimo_numero INT NOT NULL DEFAULT 0,
    UNIQUE KEY uk_consecutivo_tipo_anio (tipo_documento, anio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabla independiente de ROLES (3FN - RF-77)
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(80) NOT NULL,
    descripcion VARCHAR(255),
    activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Usuarios del sistema (RF-76 a RF-79)
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    rol_id BIGINT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    clave_hash VARCHAR(255) NOT NULL,
    cargo VARCHAR(120),
    cedula VARCHAR(30) NOT NULL,
    telefono VARCHAR(30),
    firma_url LONGTEXT,
    activo TINYINT(1) NOT NULL DEFAULT 1,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuarios_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Clientes registrados (RF-21 a RF-23)
CREATE TABLE IF NOT EXISTS clientes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo_documento VARCHAR(20) NOT NULL DEFAULT 'NIT',
    nit_cedula VARCHAR(40) NOT NULL UNIQUE,
    razon_social VARCHAR(180) NOT NULL,
    tipo_cliente VARCHAR(50) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    direccion_principal VARCHAR(200) NOT NULL,
    telefono VARCHAR(40) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    persona_contacto VARCHAR(150),
    activo TINYINT(1) NOT NULL DEFAULT 1,
    fecha_registro DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Sucursales o sedes de clientes (2FN - RF-24)
CREATE TABLE IF NOT EXISTS sucursales (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cliente_id BIGINT NOT NULL,
    nombre_sede VARCHAR(150) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    persona_contacto VARCHAR(150),
    telefono VARCHAR(40),
    es_principal TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_sucursales_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Proveedores y tiendas de referencia / garantías (3FN - RF-28)
CREATE TABLE IF NOT EXISTS proveedores (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nit VARCHAR(40) UNIQUE,
    razon_social VARCHAR(160) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    contacto_nombre VARCHAR(140),
    telefono VARCHAR(40),
    correo VARCHAR(150),
    direccion VARCHAR(200),
    enlace_web VARCHAR(255),
    categoria_suministro VARCHAR(100) DEFAULT 'General',
    activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Categorías configurables de productos y servicios (3FN - RF-13, RF-26)
CREATE TABLE IF NOT EXISTS categorias (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    tipo VARCHAR(30) NOT NULL DEFAULT 'PRODUCTO',
    activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Ítems cotizables internos (RF-26, RF-27)
CREATE TABLE IF NOT EXISTS items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    categoria_id BIGINT NOT NULL,
    nombre VARCHAR(180) NOT NULL,
    descripcion TEXT,
    unidad_medida VARCHAR(30) NOT NULL,
    precio_base DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    margen_ganancia DECIMAL(5,2) NOT NULL DEFAULT 20.00,
    es_camara TINYINT(1) NOT NULL DEFAULT 0,
    imagen_url LONGTEXT,
    activo TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_items_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Catálogo público de cámaras (2FN - RF-06 a RF-12, RF-32)
CREATE TABLE IF NOT EXISTS camaras (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_id BIGINT NOT NULL UNIQUE,
    modelo VARCHAR(160) NOT NULL,
    ubicacion VARCHAR(30) NOT NULL,
    tecnologia VARCHAR(30) NOT NULL,
    resolucion VARCHAR(100) NOT NULL,
    conectividad_wifi VARCHAR(120),
    vision_nocturna VARCHAR(140),
    espacio_recomendado TEXT,
    descripcion_comercial TEXT,
    activa_en_catalogo TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_camaras_item FOREIGN KEY (item_id) REFERENCES items(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Imágenes atómicas de cámaras (1FN - RF-08, RF-12)
CREATE TABLE IF NOT EXISTS camara_imagenes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    camara_id BIGINT NOT NULL,
    url_imagen LONGTEXT NOT NULL,
    orden_visual INT NOT NULL DEFAULT 1,
    es_principal TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_camimg_camara FOREIGN KEY (camara_id) REFERENCES camaras(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Requisitos de uso de cámaras (1FN - RF-09)
CREATE TABLE IF NOT EXISTS camara_requisitos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    camara_id BIGINT NOT NULL,
    descripcion_requisito VARCHAR(255) NOT NULL,
    incluido_en_caja TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_camreq_camara FOREIGN KEY (camara_id) REFERENCES camaras(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Precios de referencia por tienda/proveedor con historial (2FN/3FN - RF-29 a RF-31)
CREATE TABLE IF NOT EXISTS precios_referencia (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_id BIGINT NOT NULL,
    proveedor_id BIGINT NOT NULL,
    valor DECIMAL(14,2) NOT NULL,
    fecha_consulta DATE NOT NULL,
    url_referencia VARCHAR(255),
    es_vigente TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_precioref_item FOREIGN KEY (item_id) REFERENCES items(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_precioref_proveedor FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Medios de pago configurables (3FN - RF-51)
CREATE TABLE IF NOT EXISTS medios_pago (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    entidad VARCHAR(100),
    tipo_cuenta VARCHAR(60),
    numero_cuenta VARCHAR(80),
    titular VARCHAR(150),
    activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Cotizaciones formales ML-AAAA-NNN (RF-33 a RF-44, RF-84)
CREATE TABLE IF NOT EXISTS cotizaciones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(30) NOT NULL UNIQUE,
    cliente_id BIGINT NOT NULL,
    sucursal_id BIGINT NULL,
    usuario_id BIGINT NULL,
    fecha_emision DATE NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    validez_dias INT NOT NULL DEFAULT 15,
    descuento_tipo VARCHAR(20) NOT NULL DEFAULT 'porcentaje',
    descuento_valor DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    subtotal DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    descuento_monto DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    total_neto DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    estado VARCHAR(30) NOT NULL DEFAULT 'Borrador',
    observaciones TEXT,
    snapshot_cliente_nombre VARCHAR(180) NOT NULL,
    snapshot_cliente_nit VARCHAR(40) NOT NULL,
    snapshot_sede_nombre VARCHAR(150),
    CONSTRAINT fk_cotizaciones_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_cotizaciones_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursales(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_cotizaciones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Detalles atómicos de cotizaciones (1FN - RF-35, RF-36)
CREATE TABLE IF NOT EXISTS cotizacion_detalles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id BIGINT NOT NULL,
    item_id BIGINT NULL,
    codigo VARCHAR(50) NOT NULL,
    descripcion VARCHAR(255) NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL DEFAULT 1.00,
    valor_unitario DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    total_linea DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    CONSTRAINT fk_cotdet_cotizacion FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_cotdet_item FOREIGN KEY (item_id) REFERENCES items(id)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Órdenes de servicio OS-AAAA-NNN (RF-63 a RF-65)
CREATE TABLE IF NOT EXISTS ordenes_servicio (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(30) NOT NULL UNIQUE,
    cotizacion_id BIGINT NULL,
    cliente_id BIGINT NOT NULL,
    sucursal_id BIGINT NULL,
    tecnico_id BIGINT NOT NULL,
    linea_servicio VARCHAR(120) NOT NULL,
    modalidad VARCHAR(60) NOT NULL,
    fecha_programada DATE NOT NULL,
    hora_programada TIME NOT NULL DEFAULT '09:00:00',
    prioridad VARCHAR(20) NOT NULL DEFAULT 'Media',
    estado VARCHAR(30) NOT NULL DEFAULT 'Programada',
    descripcion_trabajo TEXT NOT NULL,
    CONSTRAINT fk_ordenes_cotizacion FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_ordenes_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_ordenes_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursales(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_ordenes_tecnico FOREIGN KEY (tecnico_id) REFERENCES usuarios(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. Visitas del calendario técnico (RF-65)
CREATE TABLE IF NOT EXISTS visitas_calendario (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    orden_servicio_id BIGINT NULL,
    cliente_id BIGINT NOT NULL,
    sucursal_id BIGINT NULL,
    tecnico_id BIGINT NOT NULL,
    titulo VARCHAR(180) NOT NULL,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'Programada',
    notas TEXT,
    CONSTRAINT fk_visitas_orden FOREIGN KEY (orden_servicio_id) REFERENCES ordenes_servicio(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_visitas_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_visitas_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursales(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_visitas_tecnico FOREIGN KEY (tecnico_id) REFERENCES usuarios(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. Cuentas de cobro CC-AAAA-NNN (RF-45 a RF-56)
CREATE TABLE IF NOT EXISTS cuentas_cobro (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(30) NOT NULL UNIQUE,
    cotizacion_id BIGINT NULL,
    orden_servicio_id BIGINT NULL,
    cliente_id BIGINT NOT NULL,
    sucursal_id BIGINT NULL,
    fecha_emision DATE NOT NULL,
    fecha_vencimiento DATE NULL,
    concepto_general TEXT NOT NULL,
    valor_total DECIMAL(14,2) NOT NULL,
    saldo_pendiente DECIMAL(14,2) NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'Pendiente',
    motivo_anulacion VARCHAR(255),
    snapshot_cliente_nombre VARCHAR(180) NOT NULL,
    snapshot_cliente_nit VARCHAR(40) NOT NULL,
    snapshot_sede_nombre VARCHAR(150),
    CONSTRAINT fk_cobros_cotizacion FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_cobros_orden FOREIGN KEY (orden_servicio_id) REFERENCES ordenes_servicio(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_cobros_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_cobros_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursales(id)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. Pagos y abonos parciales (1FN - RF-50 a RF-53)
CREATE TABLE IF NOT EXISTS pagos_abonos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cuenta_cobro_id BIGINT NOT NULL,
    medio_pago_id BIGINT NOT NULL,
    fecha_pago DATE NOT NULL,
    valor DECIMAL(14,2) NOT NULL,
    numero_referencia VARCHAR(100),
    comprobante_url VARCHAR(255),
    notas VARCHAR(255),
    CONSTRAINT fk_pagos_cobro FOREIGN KEY (cuenta_cobro_id) REFERENCES cuentas_cobro(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_pagos_medio FOREIGN KEY (medio_pago_id) REFERENCES medios_pago(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. Contratos de mantenimiento periódico (RF-66, RF-67)
CREATE TABLE IF NOT EXISTS contratos_mantenimiento (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cliente_id BIGINT NOT NULL,
    sucursal_id BIGINT NULL,
    periodicidad VARCHAR(30) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_ultima_visita DATE,
    fecha_proxima_visita DATE NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'activo',
    detalles TEXT,
    CONSTRAINT fk_contratos_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_contratos_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursales(id)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 22. Equipos instalados y garantías con relación a Proveedor (3FN - RF-68, RF-69)
CREATE TABLE IF NOT EXISTS equipos_garantias (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cliente_id BIGINT NOT NULL,
    sucursal_id BIGINT NULL,
    orden_servicio_id BIGINT NULL,
    proveedor_id BIGINT NOT NULL,
    modelo VARCHAR(160) NOT NULL,
    numero_serial VARCHAR(100) NOT NULL,
    fecha_instalacion DATE NOT NULL,
    garantia_meses INT NOT NULL DEFAULT 12,
    fecha_vence_garantia DATE NOT NULL,
    estado VARCHAR(40) NOT NULL DEFAULT 'Vigente',
    condiciones_garantia TEXT,
    CONSTRAINT fk_equipos_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_equipos_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursales(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_equipos_orden FOREIGN KEY (orden_servicio_id) REFERENCES ordenes_servicio(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_equipos_proveedor FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 23. Reportes técnicos digitales RT-AAAA-NNN (RF-57 a RF-62)
CREATE TABLE IF NOT EXISTS reportes_tecnicos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(30) NOT NULL UNIQUE,
    orden_servicio_id BIGINT NOT NULL,
    cliente_id BIGINT NOT NULL,
    sucursal_id BIGINT NULL,
    tecnico_id BIGINT NOT NULL,
    fecha_servicio DATE NOT NULL,
    tipo_servicio VARCHAR(120) NOT NULL,
    objetivo TEXT NOT NULL,
    diagnostico_inicial TEXT NOT NULL,
    actividades_realizadas TEXT NOT NULL,
    resultado_final TEXT NOT NULL,
    recomendaciones TEXT NOT NULL,
    fecha_proximo_mantenimiento DATE,
    firma_tecnico_url LONGTEXT,
    firma_cliente_url LONGTEXT,
    CONSTRAINT fk_reportes_orden FOREIGN KEY (orden_servicio_id) REFERENCES ordenes_servicio(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_reportes_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_reportes_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursales(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_reportes_tecnico FOREIGN KEY (tecnico_id) REFERENCES usuarios(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 24. Evidencias fotográficas y videos con QR de reportes técnicos (1FN - RF-58)
CREATE TABLE IF NOT EXISTS reporte_evidencias (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporte_id BIGINT NOT NULL,
    tipo_evidencia VARCHAR(20) NOT NULL,
    descripcion VARCHAR(200),
    url_recurso TEXT NOT NULL,
    CONSTRAINT fk_evidencias_reporte FOREIGN KEY (reporte_id) REFERENCES reportes_tecnicos(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 25. Solicitudes de contacto del sitio web público (RF-14 a RF-20)
CREATE TABLE IF NOT EXISTS solicitudes_crm (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    nombre_contacto VARCHAR(150) NOT NULL,
    telefono VARCHAR(40) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    linea_servicio VARCHAR(150) NOT NULL,
    camara_interes_id BIGINT NULL,
    camara_interes_texto VARCHAR(150),
    mensaje TEXT NOT NULL,
    estado VARCHAR(40) NOT NULL DEFAULT 'Nueva',
    notas_seguimiento TEXT,
    autoriza_ley1581 TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_solicitudes_camara FOREIGN KEY (camara_interes_id) REFERENCES camaras(id)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 26. Bitácora de auditoría inmutable (RF-81)
CREATE TABLE IF NOT EXISTS auditoria (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_id BIGINT NULL,
    usuario_nombre VARCHAR(150) NOT NULL,
    accion VARCHAR(120) NOT NULL,
    modulo VARCHAR(80) NOT NULL DEFAULT 'Sistema',
    detalle TEXT NOT NULL,
    CONSTRAINT fk_auditoria_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
