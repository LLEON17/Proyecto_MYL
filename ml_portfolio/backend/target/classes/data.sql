-- ============================================================================
-- M&L SEGURIDAD & TELECOMUNICACIONES - DATOS SEMILLA INICIALES (MySQL 8)
-- ============================================================================

INSERT IGNORE INTO configuracion_empresa (id, nombre_comercial, razon_social, nombre_prestador, tipo_documento, numero_documento, regimen_tributario, direccion, telefono, whatsapp, correo, horario, validez_cotizacion_dias, alerta_precios_dias, datos_bancarios_texto) VALUES
(1, 'M&L · Seguridad & Telecomunicaciones', 'M&L Seguridad y Telecomunicaciones S.A.S. en constitución', 'Luisa Fernanda León Bayter', 'C.C.', '1.098.765.432', 'Régimen no responsable de IVA (Código 49 RUT)', 'Carrera 15 # 45 - 28, Bucaramanga / Santander', '3164104104', '573164104104', 'mylseguridadytelecomunicaciones@gmail.com', 'Lunes a sábado, 8:00 a.m. – 6:00 p.m.', 15, 30, 'Bancolombia Ahorros 245-891023-44 | BBVA Ahorros 0013-0456-90234512 | Nequi 3164104104');

-- Consecutivos anuales (se reinician automáticamente a 001 cuando cambia el año en ConsecutivoService)
INSERT IGNORE INTO consecutivos_anuales (id, tipo_documento, prefijo, anio, ultimo_numero) VALUES
(1, 'COTIZACION', 'ML', 2026, 27),
(2, 'CUENTA_COBRO', 'CC', 2026, 14),
(3, 'ORDEN_SERVICIO', 'OS', 2026, 41),
(4, 'REPORTE_TECNICO', 'RT', 2026, 18);

-- Tabla independiente de Roles (3FN)
INSERT IGNORE INTO roles (id, codigo, nombre, descripcion, activo) VALUES
(1, 'ADMIN', 'Administrador', 'Acceso total a todos los módulos comerciales, financieros, técnicos y configuración.', 1),
(2, 'TECNICO', 'Técnico Operativo', 'Acceso restringido a órdenes de servicio asignadas, calendario y reportes técnicos (RF-64).', 1);

-- Usuarios vinculados a rol_id (contraseñas almacenadas como resumen SHA-256 con sal ml_2026_auth)
INSERT IGNORE INTO usuarios (id, rol_id, nombre, correo, clave_hash, cargo, cedula, telefono, activo) VALUES
(1, 1, 'Luisa Fernanda León Bayter', 'admin@myl.com', '3b12b9c6c25f6eb5aa34be62bbfe2477a025acde745f06012c49edbc7ad85512', 'Directora de Operaciones / Propietaria', '1.098.765.432', '3164104104', 1),
(2, 2, 'Carlos Ortiz Mendoza', 'tecnico@myl.com', '9e0e89f3afdf9f0ede992e966e251180fab77f48ff51fa06d4affb9e70f5dc6e', 'Técnico Especialista en Redes & CCTV', '1.095.832.119', '3128849920', 1);

-- Proveedores (3FN)
INSERT IGNORE INTO proveedores (id, nit, razon_social, ciudad, contacto_nombre, telefono, correo, direccion, enlace_web, categoria_suministro, activo) VALUES
(1, '800.242.106-2', 'Homecenter Colombia', 'Bucaramanga', 'Línea Constructor', '6017460000', 'constructor@homecenter.com.co', 'Autopista Floridablanca Km 4', 'https://www.homecenter.com.co', 'Ferretería y Redes', 1),
(2, '900.512.880-1', 'Lamseg Mayorista', 'Bogotá / Nacional', 'Ventas Mayoristas CCTV', '3104458899', 'ventas@lamseg.com.co', 'Cra 15 # 78 - 20', 'https://lamseg.com.co', 'Seguridad Electrónica y CCTV', 1),
(3, '901.119.334-7', 'Casm Redes & Conectividad', 'Bucaramanga', 'Ing. Telecomunicaciones', '6076341122', 'comercial@casm.com.co', 'Calle 36 # 22 - 15', 'https://casm.com.co', 'Cableado y Racks', 1),
(4, '1.098.111.222-3', 'Distribuidor Local de Ferretería & Cable', 'Bucaramanga', 'Despachos Directos', '3159901122', 'despachos@ferrelocal.co', 'Centro Calle 33 # 12-40', '', 'Estructuras y Canalización', 1);

-- Categorías (3FN)
INSERT IGNORE INTO categorias (id, codigo, nombre, descripcion, tipo, activo) VALUES
(1, 'CAT-CAM', 'Cámaras', 'Cámaras de videovigilancia IP, WiFi y Análogas TurboHD', 'PRODUCTO', 1),
(2, 'CAT-CAB', 'Cableado', 'Cables UTP Cat5e/Cat6, fibra óptica y conectores', 'PRODUCTO', 1),
(3, 'CAT-ALM', 'Almacenamiento', 'Memorias MicroSD clase 10 y discos duros de videovigilancia', 'PRODUCTO', 1),
(4, 'CAT-RCK', 'Racks', 'Gabinetes de pared, bandejas y organizadores de cableado', 'PRODUCTO', 1),
(5, 'CAT-EST', 'Estructuras', 'Jaulas antivandálicas y soportes metálicos de protección', 'PRODUCTO', 1),
(6, 'CAT-MDO', 'Mano de Obra', 'Servicios técnicos de instalación, mantenimiento y configuración', 'SERVICIO', 1);

-- Ítems internos
INSERT IGNORE INTO items (id, codigo, categoria_id, nombre, descripcion, unidad_medida, precio_base, margen_ganancia, es_camara, imagen_url, activo) VALUES
(1, 'CAM-TAPO-C210', 1, 'Cámara WiFi TP-Link Tapo C210 2K 3MP Interior', 'Cámara panorámica 360° interior, detección de personas, visión nocturna y audio bidireccional.', 'unidad', 132000.00, 20.00, 1, 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80', 1),
(2, 'CAM-EZVIZ-H3C', 1, 'Cámara Exterior Ezviz H3c 2K Color Nocturno WiFi', 'Cámara exterior IP67 con visión nocturna a color, sirena y luz estroboscópica.', 'unidad', 189000.00, 20.00, 1, 'https://images.unsplash.com/photo-1520697830682-bbb6e85e2b0b?w=800&auto=format&fit=crop&q=80', 1),
(3, 'CAM-DAHUA-IP4M', 1, 'Cámara Tubo IP Dahua 4MP Lente Fijo IR 30m PoE', 'Cámara IP profesional metálica, alimentación PoE y compresión H.265+.', 'unidad', 245000.00, 20.00, 1, 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80', 1),
(4, 'CAM-HIK-AN1080', 1, 'Cámara Domo Análoga Hikvision 1080p TurboHD', 'Domo análogo 2MP 1080p, visión nocturna Smart IR hasta 20 metros.', 'unidad', 68000.00, 20.00, 1, 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop&q=80', 1),
(5, 'MEM-KING-128', 3, 'Memoria MicroSD Kingston Canvas Select Plus 128GB Clase 10', 'Tarjeta microSD de alta resistencia para grabación continua en cámaras.', 'unidad', 48000.00, 20.00, 0, NULL, 1),
(6, 'CAB-UTP-CAT6', 2, 'Cable UTP Categoría 6 100% Cobre Interior/Exterior', 'Metro lineal de cable par trenzado 4 pares Cat6 cobre puro.', 'metro', 2800.00, 25.00, 0, NULL, 1),
(7, 'RCK-MUR-06RU', 4, 'Gabinete Rack de Pared 6RU Abatible con Llave', 'Rack metálico con puerta en vidrio templado y ventilación superior.', 'unidad', 235000.00, 20.00, 0, NULL, 1),
(8, 'ACC-JAULA-EXT', 5, 'Estructura / Jaula Protectora Metálica Antivandálica', 'Fabricación en acero con pintura electrostática resistente a intemperie.', 'unidad', 85000.00, 20.00, 0, NULL, 1),
(9, 'SRV-INST-CAM', 6, 'Instalación, Cableado, Enfoque y Configuración de Cámara CCTV', 'Mano de obra técnica completa y vinculación al celular.', 'servicio', 90000.00, 0.00, 0, NULL, 1),
(10, 'SRV-MNT-PC', 6, 'Mantenimiento Preventivo Integral de Computador (Físico + Lógico)', 'Limpieza interna, pasta térmica y optimización de sistema operativo.', 'servicio', 80000.00, 0.00, 0, NULL, 1);

-- Cámaras del catálogo público
INSERT IGNORE INTO camaras (id, item_id, modelo, ubicacion, tecnologia, resolucion, conectividad_wifi, vision_nocturna, espacio_recomendado, descripcion_comercial, activa_en_catalogo) VALUES
(1, 1, 'TP-Link Tapo C210 2K 3MP', 'interior', 'IP', '3MP (2304 × 1296) 2K', 'Sí, WiFi 2.4 GHz', 'Infrarroja hasta 9 metros', 'Salas de espera, oficinas corporativas, habitaciones y locales pequeños.', 'Cámara panorámica con giro horizontal 360° y detección inteligente de movimiento.', 1),
(2, 2, 'Ezviz H3c 2K Color Exterior', 'exterior', 'IP', '2K Quad HD (2560 × 1440)', 'Sí, antenas WiFi dobles', 'A color con reflectores LED hasta 30m', 'Fachadas de empresas, patios, entradas principales y parqueaderos.', 'Cámara exterior IP67 con visión nocturna a color y defensa activa.', 1),
(3, 3, 'Dahua Bullet IP 4MP PoE Profesional', 'exterior', 'IP', '4MP Super HD (2688 × 1520)', 'No (Conexión cableada UTP PoE)', 'Smart IR inteligente hasta 30 metros', 'Bodegas industriales, centros de distribución, clínicas e instituciones.', 'Equipo corporativo metálico antivandálico alimentado por Switch PoE.', 1),
(4, 4, 'Hikvision Domo Análogo 1080p TurboHD', 'interior', 'análoga', 'Full HD 1080p (1920 × 1080)', 'No (Cable UTP con baluns)', 'Infrarrojo EXIR hasta 20 metros', 'Cajas registradoras, pasillos internos, consultorios y recepciones.', 'Domo discreto gran angular de 2.8mm ideal para sistemas DVR TurboHD.', 1);

-- Imágenes de cámaras (1FN)
INSERT IGNORE INTO camara_imagenes (id, camara_id, url_imagen, orden_visual, es_principal) VALUES
(1, 1, 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80', 1, 1),
(2, 1, 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop&q=80', 2, 0),
(3, 2, 'https://images.unsplash.com/photo-1520697830682-bbb6e85e2b0b?w=800&auto=format&fit=crop&q=80', 1, 1),
(4, 3, 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80', 1, 1),
(5, 4, 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop&q=80', 1, 1);

-- Requisitos de uso de cámaras (1FN - RF-09)
INSERT IGNORE INTO camara_requisitos (id, camara_id, descripcion_requisito, incluido_en_caja) VALUES
(1, 1, 'Requiere memoria MicroSD clase 10 (no incluida) para grabación local.', 0),
(2, 1, 'Requiere tomacorriente cercano de 110V y red WiFi 2.4 GHz estable.', 0),
(3, 2, 'Requiere punto eléctrico 110V y memoria MicroSD o plan cloud.', 0),
(4, 3, 'Requiere grabador NVR IP o Switch PoE 802.3af y cable UTP Cat6.', 0),
(5, 4, 'Requiere grabador DVR TurboHD compatible, video baluns y fuente 12V DC.', 0);

-- Precios de referencia (2FN/3FN)
INSERT IGNORE INTO precios_referencia (id, item_id, proveedor_id, valor, fecha_consulta, es_vigente) VALUES
(1, 1, 1, 149900.00, DATE_SUB(CURDATE(), INTERVAL 12 DAY), 1),
(2, 1, 2, 132000.00, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 1),
(3, 2, 2, 189000.00, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 1),
(4, 3, 2, 245000.00, DATE_SUB(CURDATE(), INTERVAL 8 DAY), 1),
(5, 4, 2, 68000.00, DATE_SUB(CURDATE(), INTERVAL 45 DAY), 1),
(6, 5, 3, 48000.00, DATE_SUB(CURDATE(), INTERVAL 10 DAY), 1),
(7, 6, 3, 2800.00, DATE_SUB(CURDATE(), INTERVAL 15 DAY), 1);

-- Medios de pago (3FN)
INSERT IGNORE INTO medios_pago (id, nombre, entidad, tipo_cuenta, numero_cuenta, titular, activo) VALUES
(1, 'Transferencia Bancolombia', 'Bancolombia', 'Ahorros', '245-891023-44', 'Luisa Fernanda León Bayter', 1),
(2, 'Transferencia BBVA', 'BBVA', 'Ahorros', '0013-0456-90234512', 'Luisa Fernanda León Bayter', 1),
(3, 'Nequi', 'Nequi', 'Billetera Digital', '3164104104', 'Luisa Fernanda León Bayter', 1),
(4, 'Efectivo', 'Caja M&L', 'Efectivo', 'N/A', 'M&L Seguridad & Telecomunicaciones', 1);

-- Clientes y Sedes (2FN)
INSERT IGNORE INTO clientes (id, tipo_documento, nit_cedula, razon_social, tipo_cliente, ciudad, direccion_principal, telefono, correo, persona_contacto, activo, fecha_registro) VALUES
(1, 'NIT', '901.442.890-3', 'Distribuidora Logística del Oriente S.A.S.', 'empresa', 'Bucaramanga', 'Zona Industrial Chimitá Km 2', '6076710000', 'logistica@distrioriente.com.co', 'Ing. Rodrigo Santamaría', 1, DATE_SUB(CURDATE(), INTERVAL 90 DAY)),
(2, 'NIT', '900.812.345-1', 'Clínica Odontológica Sonrisas & Salud', 'clinica', 'Floridablanca', 'Cra 24 # 154 - 02 Consultorio 401', '3109988776', 'administracion@sonrisasysalud.com', 'Dra. María Juliana Vargas', 1, DATE_SUB(CURDATE(), INTERVAL 45 DAY)),
(3, 'NIT', '804.015.670-8', 'Edificio Residencial Torre Real', 'conjunto', 'Bucaramanga', 'Carrera 38 # 48 - 19, Cabecera', '6076472233', 'admin@torrereal.org', 'Javier Restrepo', 1, DATE_SUB(CURDATE(), INTERVAL 30 DAY)),
(4, 'C.C.', '1.098.223.111-5', 'Restaurante & Café La Terraza Gourmet', 'local', 'Girón', 'Parque Principal # 28 - 14', '3165551234', 'contacto@laterrazagourmet.com', 'Fabián Duque', 1, DATE_SUB(CURDATE(), INTERVAL 10 DAY));

INSERT IGNORE INTO sucursales (id, cliente_id, nombre_sede, direccion, ciudad, persona_contacto, telefono, es_principal) VALUES
(1, 1, 'Sede Principal - Bodega Central', 'Zona Industrial Chimitá Km 2', 'Bucaramanga', 'Rodrigo Santamaría', '3157778899', 1),
(2, 1, 'Punto de Venta Centro', 'Calle 34 # 14 - 10', 'Bucaramanga', 'Diana Morales', '3174442211', 0),
(3, 2, 'Sede Cañaveral', 'Cra 24 # 154 - 02 Consultorio 401', 'Floridablanca', 'Dra. María Juliana', '3109988776', 1),
(4, 3, 'Torre Residencial Única', 'Carrera 38 # 48 - 19', 'Bucaramanga', 'Recepción y Vigilancia', '6076472233', 1),
(5, 4, 'Local Principal Girón', 'Parque Principal # 28 - 14', 'Girón', 'Fabián Duque', '3165551234', 1);

-- Órdenes de Servicio y Visitas
INSERT IGNORE INTO ordenes_servicio (id, numero, cliente_id, sucursal_id, tecnico_id, linea_servicio, modalidad, fecha_programada, hora_programada, prioridad, estado, descripcion_trabajo) VALUES
(1, 'OS-2026-039', 1, 1, 2, 'SRV-04 · Seguridad electrónica', 'Por proyecto', DATE_SUB(CURDATE(), INTERVAL 12 DAY), '08:30:00', 'Alta', 'Hecha', 'Instalación de 4 cámaras tubulares IP y peinado de enlaces PoE.'),
(2, 'OS-2026-040', 2, 3, 2, 'SRV-01 · Mantenimiento de computadores', 'Visita única', DATE_SUB(CURDATE(), INTERVAL 8 DAY), '14:00:00', 'Media', 'Hecha', 'Alistamiento de 4 PCs y montaje de cámaras Tapo C210.'),
(3, 'OS-2026-041', 3, 4, 2, 'SRV-02 · Redes y cableado estructurado', 'Contrato de mantenimiento', DATE_ADD(CURDATE(), INTERVAL 2 DAY), '09:30:00', 'Media', 'Programada', 'Revisión periódica de citofonía IP y limpieza de rack principal.');

INSERT IGNORE INTO visitas_calendario (id, orden_servicio_id, cliente_id, sucursal_id, tecnico_id, titulo, fecha, hora_inicio, hora_fin, estado, notas) VALUES
(1, 3, 3, 4, 2, 'Mantenimiento Rack & Citofonía IP - Torre Real', DATE_ADD(CURDATE(), INTERVAL 2 DAY), '09:30:00', '11:30:00', 'Programada', 'Llevar rotuladora y probador de cable UTP.');

-- Equipos & Garantías vinculados a Proveedor (3FN)
INSERT IGNORE INTO equipos_garantias (id, cliente_id, sucursal_id, orden_servicio_id, proveedor_id, modelo, numero_serial, fecha_instalacion, garantia_meses, fecha_vence_garantia, estado, condiciones_garantia) VALUES
(1, 1, 1, 1, 2, 'Cámara Tubo IP Dahua 4MP', 'DH-IP4M-8890123', DATE_SUB(CURDATE(), INTERVAL 12 DAY), 12, DATE_ADD(CURDATE(), INTERVAL 353 DAY), 'Vigente', 'Garantía directa con Lamseg Mayorista por defecto de fábrica.'),
(2, 2, 3, 2, 1, 'Cámara WiFi TP-Link Tapo C210', 'TP-C210-994411', DATE_SUB(CURDATE(), INTERVAL 8 DAY), 12, DATE_ADD(CURDATE(), INTERVAL 357 DAY), 'Vigente', 'Garantía directa con comprobante de compra.'),
(3, 3, 4, NULL, 3, 'Switch TP-Link 16 Puertos Gigabit', 'TL-SG1016-5522', DATE_SUB(CURDATE(), INTERVAL 350 DAY), 12, DATE_ADD(CURDATE(), INTERVAL 15 DAY), 'Próxima a vencer', 'Respaldo de 1 año con Casm Redes.');

-- Cotizaciones de prueba (RF-33 a RF-44)
INSERT IGNORE INTO cotizaciones (id, numero, cliente_id, sucursal_id, usuario_id, fecha_emision, fecha_vencimiento, validez_dias, descuento_tipo, descuento_valor, subtotal, descuento_monto, total_neto, estado, observaciones, snapshot_cliente_nombre, snapshot_cliente_nit, snapshot_sede_nombre) VALUES
(1, 'ML-2026-025', 1, 1, 1, DATE_SUB(CURDATE(), INTERVAL 25 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 15, 'porcentaje', 5.00, 1840000.00, 92000.00, 1748000.00, 'Aprobada', 'Incluye rotulación de cada cable en el rack de comunicaciones y entrega de plano.', 'Distribuidora Logística del Oriente S.A.S.', '901.442.890-3', 'Sede Principal - Bodega Central'),
(2, 'ML-2026-026', 2, 3, 1, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY), 15, 'valor', 0.00, 760000.00, 0.00, 760000.00, 'Aprobada', 'Software ofimático y antivirus configurados bajo ficha de alistamiento.', 'Clínica Odontológica Sonrisas & Salud', '900.812.345-1', 'Sede Cañaveral'),
(3, 'ML-2026-027', 4, 5, 1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), DATE_ADD(CURDATE(), INTERVAL 11 DAY), 15, 'porcentaje', 0.00, 620000.00, 0.00, 620000.00, 'Borrador', 'Garantía de 1 año en hardware suministrado.', 'Restaurante & Café La Terraza Gourmet', '1.098.223.111-5', 'Local Principal Girón');

INSERT IGNORE INTO cotizacion_detalles (id, cotizacion_id, item_id, codigo, descripcion, cantidad, valor_unitario, total_linea) VALUES
(1, 1, 3, 'CAM-DAHUA-IP4M', 'Cámara Tubo IP Dahua 4MP Lente Fijo IR 30m PoE', 4.00, 260000.00, 1040000.00),
(2, 1, 9, 'SRV-INST-CAM', 'Instalación, fijación, canalización y configuración de cámara IP', 4.00, 95000.00, 380000.00),
(3, 1, 6, 'CAB-UTP-CAT6', 'Tendido de cable UTP Cat6 100% Cobre', 150.00, 2800.00, 420000.00),
(4, 2, 10, 'SRV-MNT-PC', 'Mantenimiento preventivo y optimización de computadores', 4.00, 80000.00, 320000.00),
(5, 2, 1, 'CAM-TAPO-C210', 'Cámara WiFi TP-Link Tapo C210 2K 3MP', 2.00, 145000.00, 290000.00),
(6, 2, 5, 'MEM-KING-128', 'Memoria MicroSD Kingston 128GB Clase 10', 2.00, 55000.00, 110000.00),
(7, 2, 9, 'SRV-INST-CAM', 'Configuración y enlace remoto en smartphone', 1.00, 40000.00, 40000.00),
(8, 3, NULL, 'NET-AP-WIFI', 'Access Point Gigabit doble banda AC1200 + VLANs', 1.00, 620000.00, 620000.00);

-- Cuentas de Cobro y Pagos (RF-45 a RF-56)
INSERT IGNORE INTO cuentas_cobro (id, numero, cotizacion_id, orden_servicio_id, cliente_id, sucursal_id, fecha_emision, fecha_vencimiento, concepto_general, valor_total, saldo_pendiente, estado, snapshot_cliente_nombre, snapshot_cliente_nit, snapshot_sede_nombre) VALUES
(1, 'CC-2026-012', 1, 1, 1, 1, DATE_SUB(CURDATE(), INTERVAL 14 DAY), CURDATE(), 'Instalación de 4 cámaras IP PoE según cotización ML-2026-025', 1748000.00, 0.00, 'Pagada', 'Distribuidora Logística del Oriente S.A.S.', '901.442.890-3', 'Sede Principal - Bodega Central'),
(2, 'CC-2026-013', 2, 2, 2, 3, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 5 DAY), 'Mantenimiento preventivo de computadores y cámaras Tapo C210', 760000.00, 380000.00, 'Pagada parcialmente', 'Clínica Odontológica Sonrisas & Salud', '900.812.345-1', 'Sede Cañaveral'),
(3, 'CC-2026-014', NULL, NULL, 3, 4, DATE_SUB(CURDATE(), INTERVAL 22 DAY), DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'Reordenamiento y rotulado de rack de comunicaciones y 8 puntos de red', 450000.00, 450000.00, 'Pendiente', 'Edificio Residencial Torre Real', '804.015.670-8', 'Torre Residencial Única');

INSERT IGNORE INTO pagos_abonos (id, cuenta_cobro_id, medio_pago_id, fecha_pago, valor, numero_referencia, comprobante_url) VALUES
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL 13 DAY), 874000.00, 'TR-998234-50%', 'comprobante_anticipo.jpg'),
(2, 1, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 874000.00, 'TR-999120-Saldo', 'comprobante_saldo.jpg'),
(3, 2, 3, DATE_SUB(CURDATE(), INTERVAL 9 DAY), 380000.00, 'M098761234', 'nequi_anticipo.jpg');

-- Contratos y Reportes Técnicos
INSERT IGNORE INTO contratos_mantenimiento (id, cliente_id, sucursal_id, periodicidad, fecha_inicio, fecha_ultima_visita, fecha_proxima_visita, estado, detalles) VALUES
(1, 3, 4, 'mensual', DATE_SUB(CURDATE(), INTERVAL 120 DAY), DATE_SUB(CURDATE(), INTERVAL 28 DAY), DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'activo', 'Mantenimiento mensual de cámaras comunitarias y switches.'),
(2, 1, 1, 'trimestral', DATE_SUB(CURDATE(), INTERVAL 60 DAY), DATE_SUB(CURDATE(), INTERVAL 60 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'activo', 'Revisión y peinado de rack de servidores.');

INSERT IGNORE INTO reportes_tecnicos (id, numero, orden_servicio_id, cliente_id, sucursal_id, tecnico_id, fecha_servicio, tipo_servicio, objetivo, diagnostico_inicial, actividades_realizadas, resultado_final, recomendaciones, fecha_proximo_mantenimiento) VALUES
(1, 'RT-2026-018', 1, 1, 1, 2, DATE_SUB(CURDATE(), INTERVAL 11 DAY), 'CCTV IP & Cableado', 'Implementar cobertura visual de alta definición en accesos vehiculares.', 'Bodega sin visión en puntos ciegos laterales.', 'Tendido de 150m de UTP Cat6 en tubería EMT, montaje de 4 cámaras Dahua 4MP y configuración P2P.', 'Sistema 100% operativo con monitoreo remoto fluido.', 'Limpieza óptica cada 3 meses.', DATE_ADD(CURDATE(), INTERVAL 80 DAY));

INSERT IGNORE INTO reporte_evidencias (id, reporte_id, tipo_evidencia, descripcion, url_recurso) VALUES
(1, 1, 'FOTO', 'Evidencia instalación cámara acceso bodega', 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600'),
(2, 1, 'VIDEO', 'Video prueba de funcionamiento y enfoque nocturno', 'https://youtube.com/watch?v=demo-cctv-myl-orient');

-- Solicitudes CRM y Auditoría
INSERT IGNORE INTO solicitudes_crm (id, fecha_registro, nombre_contacto, telefono, correo, linea_servicio, camara_interes_id, camara_interes_texto, mensaje, estado, notas_seguimiento, autoriza_ley1581) VALUES
(1, NOW(), 'Mauricio Gómez', '3187744112', 'mgomez@comercialtex.com', 'SRV-02 Redes y cableado estructurado', NULL, NULL, 'Necesitamos peinado urgente de rack y habilitar 12 puntos de red nuevos.', 'Nueva', 'Pendiente confirmar horario de visita técnica.', 1),
(2, NOW(), 'Claudia Rueda', '3152209988', 'crueda@consorcio.co', 'SRV-04 Seguridad electrónica', 2, 'Ezviz H3c 2K Color Exterior', 'Pregunto por cámara Ezviz H3c para entrada vehicular de parqueadero.', 'En contacto', 'Solicita incluir jaula antivandálica.', 1);

INSERT IGNORE INTO auditoria (id, fecha_hora, usuario_id, usuario_nombre, accion, modulo, detalle) VALUES
(1, NOW(), 1, 'Luisa Fernanda León Bayter', 'Inicialización BD', 'Sistema', 'Base de datos normalizada inicializada con datos de prueba SENA ADSO');
