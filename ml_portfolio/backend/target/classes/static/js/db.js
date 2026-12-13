/**
 * M&L SEGURIDAD & TELECOMUNICACIONES
 * MOTOR CENTRAL DE DATOS HÍBRIDO (API SPRING BOOT + MYSQL / MEMORIA SEGURA)
 * Proyecto Formativo SENA ADSO - Luisa Fernanda León Bayter
 * Ficha: 3234206
 */

const LEGACY_DB_KEY = 'ML_PLATAFORMA_DB_V1';
const LEGACY_SESSION_KEY = 'ML_PLATAFORMA_SESSION_V1';
const SESSION_KEY = 'ML_SESSION_ACTIVE_V2';

// Detectar URL base del Backend Java Spring Boot (soporta file://, Live Server y cualquier puerto HTTP)
const _origin = (typeof window !== 'undefined' && window.location && window.location.origin) ? window.location.origin : '';
const _port = (typeof window !== 'undefined' && window.location) ? String(window.location.port || '') : '';
const _isLivePreview = ['5500', '5501', '3000', '5173'].includes(_port);
const API_BASE_URL = (_origin.startsWith('http') && !_isLivePreview)
    ? `${_origin}/api`
    : 'http://localhost:8080/api';

// Purgar inmediatamente llaves legadas de localStorage para evitar exposición en DevTools
(function purgeLegacyLocalStorageSecrets() {
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(LEGACY_DB_KEY);
            localStorage.removeItem(LEGACY_SESSION_KEY);
        }
    } catch (_) {
        // Ignorar si localStorage no está disponible
    }
})();

// Formato de moneda colombiana (COP)
function formatCOP(amount) {
    if (isNaN(amount) || amount === null) amount = 0;
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0
    }).format(amount);
}

// Hash SHA-256 puro en JS para respaldo sin contraseñas en texto plano
function sha256Hex(ascii) {
    const rightRotate = (val, amt) => (val >>> amt) | (val << (32 - amt));
    const maxWord = Math.pow(2, 32);
    const words = [];
    const asciiBitLength = ascii.length * 8;
    let hash = sha256Hex._h || [];
    const k = sha256Hex._k || [];
    let primeCounter = k.length;

    if (!primeCounter) {
        const isComposite = {};
        for (let candidate = 2; primeCounter < 64; candidate++) {
            if (!isComposite[candidate]) {
                for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
                hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
                k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
            }
        }
        sha256Hex._h = hash;
        sha256Hex._k = k;
    }

    hash = hash.slice(0);
    ascii += '\x80';
    while ((ascii.length % 64) - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
        const j = ascii.charCodeAt(i);
        words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
        const w = words.slice(j, (j += 16));
        const oldHash = hash;
        hash = hash.slice(0, 8);
        for (let i = 0; i < 64; i++) {
            const w15 = w[i - 15];
            const w2 = w[i - 2];
            const a = hash[0];
            const e = hash[4];
            const temp1 = hash[7]
                + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                + ((e & hash[5]) ^ (~e & hash[6]))
                + k[i]
                + (w[i] = (i < 16) ? w[i] : (
                    w[i - 16]
                    + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                    + w[i - 7]
                    + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                ) | 0);
            const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
            hash = [(temp1 + temp2) | 0].concat(hash);
            hash[4] = (hash[4] + temp1) | 0;
        }
        for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    let result = '';
    for (let i = 0; i < 8; i++) {
        for (let j = 3; j + 1; j--) {
            const b = (hash[i] >> (j * 8)) & 255;
            result += (b < 16 ? '0' : '') + b.toString(16);
        }
    }
    return result;
}

// Datos públicos iniciales en memoria (SIN contraseñas ni información sensible)
function getPublicFallbackCatalog() {
    return [
        {
            id: 1,
            itemId: 1,
            modelo: 'TP-Link Tapo C210 2K 3MP',
            ubicacion: 'interior',
            tecnologia: 'IP',
            resolucion: '3MP (2304 × 1296) 2K',
            wifi: 'Sí, WiFi 2.4 GHz',
            visionNocturna: 'Infrarroja hasta 9 metros',
            espacioRecomendado: 'Salas de espera, oficinas corporativas, habitaciones infantiles y locales comerciales pequeños.',
            descripcion: 'Cámara de seguridad panorámica con giro horizontal de 360° y vertical de 114°. Cuenta con detección inteligente de movimiento y personas.',
            imagenPrincipal: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80',
            imagenes: ['https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80'],
            requisitosUso: [
                'Requiere memoria MicroSD clase 10 (no incluida) para grabaciones locales.',
                'Requiere tomacorriente cercano de 110V y red WiFi 2.4 GHz estable.'
            ],
            activo: true
        },
        {
            id: 2,
            itemId: 2,
            modelo: 'Ezviz H3c 2K Color Exterior',
            ubicacion: 'exterior',
            tecnologia: 'IP',
            resolucion: '2K Quad HD (2560 × 1440)',
            wifi: 'Sí, antenas WiFi dobles de alta ganancia',
            visionNocturna: 'A color con reflectores LED integrados hasta 30m',
            espacioRecomendado: 'Fachadas de empresas, patios de maniobras, entradas principales y estacionamientos residenciales.',
            descripcion: 'Cámara exterior IP67 hermética a lluvia y polvo con visión nocturna a color, sirena y luz estroboscópica.',
            imagenPrincipal: 'https://images.unsplash.com/photo-1520697830682-bbb6e85e2b0b?w=800&auto=format&fit=crop&q=80',
            imagenes: ['https://images.unsplash.com/photo-1520697830682-bbb6e85e2b0b?w=800&auto=format&fit=crop&q=80'],
            requisitosUso: [
                'Requiere punto eléctrico de 110V cercano o extensión canalizada.',
                'Requiere memoria MicroSD o suscripción cloud para historial de video.'
            ],
            activo: true
        },
        {
            id: 3,
            itemId: 3,
            modelo: 'Dahua Bullet IP 4MP PoE Profesional',
            ubicacion: 'exterior',
            tecnologia: 'IP',
            resolucion: '4MP Super HD (2688 × 1520)',
            wifi: 'No (Conexión cableada UTP con alimentación PoE)',
            visionNocturna: 'Smart IR inteligente hasta 30 metros',
            espacioRecomendado: 'Bodegas industriales, centros de distribución, clínicas e instituciones educativas.',
            descripcion: 'Equipo corporativo metálico antivandálico alimentado por Switch PoE o NVR con analítica de video.',
            imagenPrincipal: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80',
            imagenes: ['https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80'],
            requisitosUso: [
                'Requiere grabador NVR IP o Switch con alimentación PoE 802.3af (no incluidos).',
                'Requiere tendido de cable UTP Cat6 100% cobre hasta el rack central.'
            ],
            activo: true
        },
        {
            id: 4,
            itemId: 4,
            modelo: 'Hikvision Domo Análogo 1080p TurboHD',
            ubicacion: 'interior',
            tecnologia: 'análoga',
            resolucion: 'Full HD 1080p (1920 × 1080)',
            wifi: 'No (Cable coaxial o UTP con baluns)',
            visionNocturna: 'Infrarrojo EXIR hasta 20 metros',
            espacioRecomendado: 'Cajas registradoras, pasillos internos, consultorios médicos y recepción de edificios.',
            descripcion: 'Domo discreto de alta definición gran angular de 2.8mm para instalaciones centralizadas DVR TurboHD.',
            imagenPrincipal: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop&q=80',
            imagenes: ['https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop&q=80'],
            requisitosUso: [
                'Requiere grabador DVR TurboHD / TVI compatible (no incluido).',
                'Requiere cableado físico (UTP + video baluns) y fuente 12V DC.'
            ],
            activo: true
        }
    ];
}

// Datos de respaldo en RAM (exclusivo si el servidor Java no está iniciado)
function getOfflineFallbackData() {
    const today = new Date();
    const dateStr = (daysOffset = 0) => {
        const d = new Date(today);
        d.setDate(d.getDate() + daysOffset);
        return d.toISOString().split('T')[0];
    };

    return {
        empresa: {
            id: 1,
            nombre: 'M&L · Seguridad & Telecomunicaciones',
            razonSocial: 'M&L Seguridad y Telecomunicaciones S.A.S. en constitución',
            prestador: 'Luisa Fernanda León Bayter',
            documento: '1.098.765.432',
            tipoDocumento: 'C.C.',
            regimen: 'Régimen no responsable de IVA (Código 49 RUT)',
            direccion: 'Carrera 15 # 45 - 28, Bucaramanga / Santander',
            telefono: '3164104104',
            whatsapp: '573164104104',
            correo: 'mylseguridadytelecomunicaciones@gmail.com',
            horario: 'Lunes a sábado, 8:00 a.m. – 6:00 p.m.',
            validezCotizacionDias: 15,
            alertaPreciosDias: 30,
            cuentasBancarias: [
                { id: 'cta-1', entidad: 'Bancolombia', tipo: 'Ahorros', numero: '245-891023-44', titular: 'Luisa F. León' },
                { id: 'cta-2', entidad: 'BBVA', tipo: 'Ahorros', numero: '0013-0456-90234512', titular: 'Luisa F. León' },
                { id: 'cta-3', entidad: 'Nequi / Daviplata', tipo: 'Billetera Digital', numero: '3164104104', titular: 'Luisa F. León' }
            ],
            mediosPagoPermitidos: ['Nequi', 'Transferencia BBVA', 'Transferencia Bancolombia', 'Efectivo', 'Daviplata']
        },
        consecutivosAnuales: {
            COTIZACION: { anio: today.getFullYear(), ultimo: 27, prefijo: 'ML' },
            CUENTA_COBRO: { anio: today.getFullYear(), ultimo: 14, prefijo: 'CC' },
            ORDEN_SERVICIO: { anio: today.getFullYear(), ultimo: 41, prefijo: 'OS' },
            REPORTE_TECNICO: { anio: today.getFullYear(), ultimo: 18, prefijo: 'RT' }
        },
        roles: [
            { id: 1, codigo: 'ADMIN', nombre: 'Administrador', descripcion: 'Acceso total a todos los módulos.', activo: true },
            { id: 2, codigo: 'TECNICO', nombre: 'Técnico Operativo', descripcion: 'Órdenes, calendario y reportes técnicos.', activo: true }
        ],
        usuarios: [
            {
                id: 1,
                rolId: 1,
                nombre: 'Luisa Fernanda León Bayter',
                correo: 'admin@myl.com',
                authDigest: '3b12b9c6c25f6eb5aa34be62bbfe2477a025acde745f06012c49edbc7ad85512',
                rol: 'admin',
                cargo: 'Directora de Operaciones / Propietaria',
                cedula: '1.098.765.432',
                telefono: '3164104104',
                activo: true,
                firmaUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60"><path d="M10 40 Q 50 10, 80 40 T 150 25 T 190 45" fill="none" stroke="%230066ff" stroke-width="2.5"/><text x="15" y="55" font-family="sans-serif" font-size="10" fill="%23666">Luisa F. Leon - M&amp;L</text></svg>'
            },
            {
                id: 2,
                rolId: 2,
                nombre: 'Carlos Ortiz Mendoza',
                correo: 'tecnico@myl.com',
                authDigest: '9e0e89f3afdf9f0ede992e966e251180fab77f48ff51fa06d4affb9e70f5dc6e',
                rol: 'tecnico',
                cargo: 'Técnico Especialista en Redes & CCTV',
                cedula: '1.095.832.119',
                telefono: '3128849920',
                activo: true,
                firmaUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60"><path d="M10 35 Q 40 5, 90 35 T 140 20 T 180 35" fill="none" stroke="%2310b981" stroke-width="2.5"/><text x="15" y="55" font-family="sans-serif" font-size="10" fill="%23666">Carlos Ortiz - Tecnico</text></svg>'
            }
        ],
        categorias: [
            { id: 1, codigo: 'CAT-CAM', nombre: 'Cámaras', descripcion: 'Cámaras IP, WiFi y Análogas', tipo: 'PRODUCTO', activo: true },
            { id: 2, codigo: 'CAT-CAB', nombre: 'Cableado', descripcion: 'Cables UTP y fibra óptica', tipo: 'PRODUCTO', activo: true },
            { id: 3, codigo: 'CAT-ALM', nombre: 'Almacenamiento', descripcion: 'Memorias MicroSD y discos duros', tipo: 'PRODUCTO', activo: true },
            { id: 4, codigo: 'CAT-RCK', nombre: 'Racks', descripcion: 'Gabinetes y organizadores', tipo: 'PRODUCTO', activo: true },
            { id: 5, codigo: 'CAT-EST', nombre: 'Estructuras', descripcion: 'Jaulas y soportes metálicos', tipo: 'PRODUCTO', activo: true },
            { id: 6, codigo: 'CAT-MDO', nombre: 'Mano de Obra', descripcion: 'Servicios técnicos e instalación', tipo: 'SERVICIO', activo: true }
        ],
        proveedores: [
            { id: 1, nit: '800.242.106-2', nombre: 'Homecenter Colombia', ciudad: 'Bucaramanga', contacto: 'Línea Constructor', telefono: '6017460000', correo: 'constructor@homecenter.com.co', categoriaSuministro: 'Ferretería y Redes', enlace: 'https://www.homecenter.com.co', activo: true },
            { id: 2, nit: '900.512.880-1', nombre: 'Lamseg Mayorista', ciudad: 'Bogotá / Nacional', contacto: 'Ventas Mayoristas CCTV', telefono: '3104458899', correo: 'ventas@lamseg.com.co', categoriaSuministro: 'Seguridad Electrónica y CCTV', enlace: 'https://lamseg.com.co', activo: true },
            { id: 3, nit: '901.119.334-7', nombre: 'Casm Redes & Conectividad', ciudad: 'Bucaramanga', contacto: 'Ing. Telecomunicaciones', telefono: '6076341122', correo: 'comercial@casm.com.co', categoriaSuministro: 'Cableado y Racks', enlace: 'https://casm.com.co', activo: true },
            { id: 4, nit: '1.098.111.222-3', nombre: 'Distribuidor Local de Ferretería & Cable', ciudad: 'Bucaramanga', contacto: 'Despachos Directos', telefono: '3159901122', correo: 'despachos@ferrelocal.co', categoriaSuministro: 'Estructuras y Canalización', enlace: '', activo: true }
        ],
        items: [
            {
                id: 1, codigo: 'CAM-TAPO-C210', nombre: 'Cámara WiFi TP-Link Tapo C210 2K 3MP Interior', categoria: 'Cámaras', categoriaId: 1, unidad: 'unidad', estado: 'activo',
                descripcion: 'Cámara panorámica 360° interior, detección de personas, visión nocturna por infrarrojos y ranura MicroSD.',
                preciosReferencia: [
                    { tiendaId: 1, tiendaNombre: 'Homecenter Colombia', valor: 149900, fecha: dateStr(-12) },
                    { tiendaId: 2, tiendaNombre: 'Lamseg Mayorista', valor: 132000, fecha: dateStr(-5) }
                ]
            },
            {
                id: 2, codigo: 'CAM-EZVIZ-H3C', nombre: 'Cámara Exterior Ezviz H3c 2K Color Nocturno WiFi', categoria: 'Cámaras', categoriaId: 1, unidad: 'unidad', estado: 'activo',
                descripcion: 'Cámara para exteriores IP67 con visión nocturna a color y defensa activa.',
                preciosReferencia: [{ tiendaId: 2, tiendaNombre: 'Lamseg Mayorista', valor: 189000, fecha: dateStr(-3) }]
            },
            {
                id: 3, codigo: 'CAM-DAHUA-IP4M', nombre: 'Cámara Tubo IP Dahua 4MP Lente Fijo IR 30m PoE', categoria: 'Cámaras', categoriaId: 1, unidad: 'unidad', estado: 'activo',
                descripcion: 'Cámara IP profesional metálica, alimentación PoE y compresión H.265+.',
                preciosReferencia: [{ tiendaId: 2, tiendaNombre: 'Lamseg Mayorista', valor: 245000, fecha: dateStr(-8) }]
            },
            {
                id: 4, codigo: 'CAM-HIK-AN1080', nombre: 'Cámara Domo Análoga Hikvision 1080p TurboHD', categoria: 'Cámaras', categoriaId: 1, unidad: 'unidad', estado: 'activo',
                descripcion: 'Domo análogo 2MP 1080p, visión nocturna Smart IR hasta 20 metros.',
                preciosReferencia: [{ tiendaId: 2, tiendaNombre: 'Lamseg Mayorista', valor: 68000, fecha: dateStr(-45) }]
            },
            {
                id: 5, codigo: 'CAB-UTP-CAT6', nombre: 'Cable UTP Categoría 6 100% Cobre Interior/Exterior', categoria: 'Cableado', categoriaId: 2, unidad: 'metro', estado: 'activo',
                descripcion: 'Metro lineal de cable par trenzado 4 pares Cat6 cobre puro.',
                preciosReferencia: [{ tiendaId: 3, tiendaNombre: 'Casm Redes & Conectividad', valor: 2800, fecha: dateStr(-15) }]
            }
        ],
        catalogoCamaras: getPublicFallbackCatalog(),
        clientes: [
            {
                id: 1, nombre: 'Distribuidora Logística del Oriente S.A.S.', nit: '901.442.890-3', tipo: 'empresa', ciudad: 'Bucaramanga',
                direccionPrincipal: 'Zona Industrial Chimitá Km 2', telefono: '6076710000', correo: 'logistica@distrioriente.com.co',
                contacto: 'Ing. Rodrigo Santamaría', activo: true, fechaRegistro: dateStr(-90),
                sedes: [{ id: 1, nombre: 'Sede Principal - Bodega Central', direccion: 'Zona Industrial Chimitá Km 2', ciudad: 'Bucaramanga', contacto: 'Rodrigo Santamaría' }]
            },
            {
                id: 2, nombre: 'Clínica Odontológica Sonrisas & Salud', nit: '900.812.345-1', tipo: 'clinica', ciudad: 'Floridablanca',
                direccionPrincipal: 'Cra 24 # 154 - 02 Consultorio 401', telefono: '3109988776', correo: 'administracion@sonrisasysalud.com',
                contacto: 'Dra. María Juliana Vargas', activo: true, fechaRegistro: dateStr(-45),
                sedes: [{ id: 3, nombre: 'Sede Cañaveral', direccion: 'Cra 24 # 154 - 02 Consultorio 401', ciudad: 'Floridablanca', contacto: 'Dra. María Juliana' }]
            },
            {
                id: 3, nombre: 'Edificio Residencial Torre Real', nit: '804.015.670-8', tipo: 'conjunto', ciudad: 'Bucaramanga',
                direccionPrincipal: 'Carrera 38 # 48 - 19, Cabecera', telefono: '6076472233', correo: 'admin@torrereal.org',
                contacto: 'Javier Restrepo', activo: true, fechaRegistro: dateStr(-30),
                sedes: [{ id: 4, nombre: 'Torre Residencial Única', direccion: 'Carrera 38 # 48 - 19', ciudad: 'Bucaramanga', contacto: 'Recepción' }]
            }
        ],
        solicitudes: [],
        cotizaciones: [],
        cuentasCobro: [],
        ordenesServicio: [],
        visitasCalendario: [],
        reportesTecnicos: [],
        contratosMantenimiento: [],
        equiposInstalados: [],
        auditoria: []
    };
}

const DB = {
    apiAvailable: false,
    _state: null,
    _publicOnlyMode: false,

    // Inicializar estado seguro en memoria (cero secretos en localStorage)
    init() {
        if (!this._state) {
            this._state = { catalogoCamaras: getPublicFallbackCatalog() };
        }
        return this._state;
    },

    _ensureFullState() {
        if (!this._state || !this._state.clientes) {
            const existingCams = this._state?.catalogoCamaras;
            this._state = getOfflineFallbackData();
            if (existingCams && existingCams.length) {
                this._state.catalogoCamaras = existingCams;
            }
        }
        return this._state;
    },

    // --- Mapeadores desde entidades Spring Boot / MySQL al formato de vistas ---
    _mapCameraFromApi(c) {
        const imgs = Array.isArray(c.imagenes)
            ? [...c.imagenes].sort((a, b) => (a.ordenVisual || 1) - (b.ordenVisual || 1)).map(i => i.urlImagen).filter(Boolean)
            : [];
        const fallbackImg = c.item?.imagenUrl || 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80';
        const finalImgs = imgs.length ? imgs : [fallbackImg];
        const reqs = Array.isArray(c.requisitos)
            ? c.requisitos.map(r => r.descripcionRequisito).filter(Boolean)
            : ['Instalación y configuración técnica recomendada por M&L.'];

        return {
            id: c.id,
            itemId: c.item?.id || null,
            modelo: c.modelo || '',
            ubicacion: c.ubicacion || 'interior',
            tecnologia: c.tecnologia || 'IP',
            resolucion: c.resolucion || '',
            wifi: c.conectividadWifi || '',
            visionNocturna: c.visionNocturna || '',
            espacioRecomendado: c.espacioRecomendado || '',
            descripcion: c.descripcionComercial || '',
            imagenPrincipal: finalImgs[0],
            imagenes: finalImgs,
            requisitosUso: reqs.length ? reqs : ['Instalación y configuración técnica recomendada por M&L.'],
            activo: c.activaEnCatalogo !== false
        };
    },

    _mapProveedorFromApi(p) {
        return {
            id: p.id,
            nit: p.nit || 'S/N',
            nombre: p.razonSocial || p.nombre || '',
            ciudad: p.ciudad || '',
            contacto: p.contactoNombre || '',
            telefono: p.telefono || '',
            correo: p.correo || '',
            direccion: p.direccion || '',
            enlace: p.enlaceWeb || '',
            categoriaSuministro: p.categoriaSuministro || 'General',
            activo: p.activo !== false
        };
    },

    _mapCategoriaFromApi(c) {
        return {
            id: c.id,
            codigo: c.codigo || '',
            nombre: c.nombre || '',
            descripcion: c.descripcion || '',
            tipo: c.tipo || 'PRODUCTO',
            activo: c.activo !== false
        };
    },

    _mapItemFromApi(it) {
        return {
            id: it.id,
            codigo: it.codigo || '',
            nombre: it.nombre || '',
            categoria: it.categoria?.nombre || 'General',
            categoriaId: it.categoria?.id || null,
            unidad: it.unidadMedida || 'unidad',
            estado: it.activo !== false ? 'activo' : 'inactivo',
            descripcion: it.descripcion || '',
            precioBase: Number(it.precioBase || 0),
            preciosReferencia: Array.isArray(it.preciosReferencia)
                ? it.preciosReferencia.map(pr => ({
                    id: pr.id,
                    tiendaId: pr.proveedor?.id || '',
                    tiendaNombre: pr.proveedor?.razonSocial || 'Proveedor',
                    valor: Number(pr.valor || 0),
                    fecha: pr.fechaConsulta || ''
                }))
                : []
        };
    },

    _mapUsuarioFromApi(u) {
        return {
            id: u.id,
            rolId: u.rol?.id || null,
            nombre: u.nombre || '',
            correo: u.correo || '',
            rol: (u.rol?.codigo || '').toUpperCase() === 'TECNICO' ? 'tecnico' : 'admin',
            cargo: u.cargo || '',
            cedula: u.cedula || '',
            telefono: u.telefono || '',
            firmaUrl: u.firmaUrl || '',
            activo: u.activo !== false
        };
    },

    _mapClienteFromApi(c) {
        return {
            id: c.id,
            nombre: c.razonSocial || '',
            nit: c.nitCedula || '',
            tipo: c.tipoCliente || 'empresa',
            ciudad: c.ciudad || '',
            direccionPrincipal: c.direccionPrincipal || '',
            telefono: c.telefono || '',
            correo: c.correo || '',
            contacto: c.personaContacto || '',
            activo: c.activo !== false,
            fechaRegistro: c.fechaRegistro || '',
            sedes: Array.isArray(c.sedes) && c.sedes.length
                ? c.sedes.map(s => ({
                    id: s.id,
                    nombre: s.nombreSede,
                    direccion: s.direccion,
                    ciudad: s.ciudad,
                    contacto: s.personaContacto || ''
                }))
                : [{ id: `sed-${c.id}`, nombre: 'Sede Principal', direccion: c.direccionPrincipal || '', ciudad: c.ciudad || '', contacto: c.personaContacto || '' }]
        };
    },

    _mapSolicitudFromApi(s) {
        return {
            id: s.id,
            fecha: String(s.fechaRegistro || '').replace('T', ' ').substring(0, 16),
            nombre: s.nombreContacto || '',
            telefono: s.telefono || '',
            correo: s.correo || '',
            servicio: s.lineaServicio || '',
            camaraInteres: s.camaraInteresTexto || s.camaraInteres?.modelo || '',
            mensaje: s.mensaje || '',
            estado: s.estado || 'Nueva',
            autorizaDatos: s.autorizaLey1581 !== false,
            notas: s.notasSeguimiento ? [{ fecha: '', autor: 'Seguimiento', texto: s.notasSeguimiento }] : []
        };
    },

    _mapCotizacionFromApi(cot) {
        return {
            id: cot.id,
            numero: cot.numero || '',
            clienteId: cot.cliente?.id || null,
            clienteNombre: cot.snapshotClienteNombre || cot.cliente?.razonSocial || '',
            clienteNit: cot.snapshotClienteNit || cot.cliente?.nitCedula || '',
            sedeId: cot.sucursal?.id || null,
            sedeNombre: cot.snapshotSedeNombre || cot.sucursal?.nombreSede || 'Sede Principal',
            fechaEmision: cot.fechaEmision || '',
            fechaVencimiento: cot.fechaVencimiento || '',
            validezDias: cot.validezDias || 15,
            estado: cot.estado || 'Borrador',
            descuentoTipo: cot.descuentoTipo || 'porcentaje',
            descuentoValor: Number(cot.descuentoValor || 0),
            subtotal: Number(cot.subtotal || 0),
            descuentoMonto: Number(cot.descuentoMonto || 0),
            totalNeto: Number(cot.totalNeto || 0),
            observaciones: cot.observaciones || '',
            items: Array.isArray(cot.items)
                ? cot.items.map(it => ({
                    id: it.id,
                    codigo: it.codigo || '',
                    descripcion: it.descripcion || '',
                    cantidad: Number(it.cantidad || 1),
                    valorUnitario: Number(it.valorUnitario || 0),
                    totalLinea: Number(it.totalLinea || 0)
                }))
                : []
        };
    },

    _mapCuentaCobroFromApi(cc) {
        return {
            id: cc.id,
            numero: cc.numero || '',
            cotizacionId: cc.cotizacion?.id || null,
            cotizacionNumero: cc.cotizacion?.numero || 'Servicio directo',
            clienteId: cc.cliente?.id || null,
            clienteNombre: cc.snapshotClienteNombre || cc.cliente?.razonSocial || '',
            clienteNit: cc.snapshotClienteNit || cc.cliente?.nitCedula || '',
            sedeNombre: cc.snapshotSedeNombre || cc.sucursal?.nombreSede || 'Sede Principal',
            fechaEmision: cc.fechaEmision || '',
            conceptoGeneral: cc.conceptoGeneral || '',
            valorTotal: Number(cc.valorTotal || 0),
            saldoPendiente: Number(cc.saldoPendiente || 0),
            estado: cc.estado || 'Pendiente',
            motivoAnulacion: cc.motivoAnulacion || '',
            pagos: Array.isArray(cc.pagos)
                ? cc.pagos.map(p => ({
                    id: p.id,
                    fecha: p.fechaPago || '',
                    valor: Number(p.valor || 0),
                    medio: p.medioPago?.nombre || 'Transferencia',
                    referencia: p.numeroReferencia || 'Sin ref',
                    comprobanteUrl: p.comprobanteUrl || ''
                }))
                : []
        };
    },

    _mapOrdenFromApi(o) {
        return {
            id: o.id,
            numero: o.numero || '',
            clienteId: o.cliente?.id || null,
            clienteNombre: o.cliente?.razonSocial || '',
            sedeNombre: o.sucursal?.nombreSede || 'Sede Principal',
            lineaServicio: o.lineaServicio || '',
            modalidad: o.modalidad || '',
            tecnicoId: o.tecnico?.id || null,
            tecnicoNombre: o.tecnico?.nombre || '',
            fechaProgramada: o.fechaProgramada || '',
            horaProgramada: String(o.horaProgramada || '09:00').substring(0, 5),
            prioridad: o.prioridad || 'Media',
            estado: o.estado || 'Programada',
            descripcion: o.descripcionTrabajo || ''
        };
    },

    _mapVisitaFromApi(v) {
        return {
            id: v.id,
            ordenServicioId: v.ordenServicio?.id || null,
            ordenNumero: v.ordenServicio?.numero || 'Visita Diagnóstico',
            clienteId: v.cliente?.id || null,
            clienteNombre: v.cliente?.razonSocial || '',
            sedeNombre: v.sucursal?.nombreSede || 'Sede Principal',
            tecnicoId: v.tecnico?.id || null,
            tecnicoNombre: v.tecnico?.nombre || '',
            titulo: v.titulo || '',
            fecha: v.fecha || '',
            horaInicio: String(v.horaInicio || '09:00').substring(0, 5),
            estado: v.estado || 'Programada',
            notas: v.notas || ''
        };
    },

    _mapContratoFromApi(cnt) {
        return {
            id: cnt.id,
            clienteId: cnt.cliente?.id || null,
            clienteNombre: cnt.cliente?.razonSocial || '',
            sedeNombre: cnt.sucursal?.nombreSede || 'Sede Principal',
            periodicidad: cnt.periodicidad || 'mensual',
            fechaInicio: cnt.fechaInicio || '',
            fechaUltimaVisita: cnt.fechaUltimaVisita || '',
            fechaProximaVisita: cnt.fechaProximaVisita || '',
            estado: cnt.estado || 'activo',
            detalles: cnt.detalles || ''
        };
    },

    _mapEquipoFromApi(eq) {
        return {
            id: eq.id,
            clienteId: eq.cliente?.id || null,
            clienteNombre: eq.cliente?.razonSocial || '',
            sedeNombre: eq.sucursal?.nombreSede || 'Sede Principal',
            ordenServicioId: eq.ordenServicio?.id || null,
            proveedorId: eq.proveedor?.id || null,
            proveedorNombre: eq.proveedor?.razonSocial || '',
            modelo: eq.modelo || '',
            serial: eq.numeroSerial || '',
            fechaInstalacion: eq.fechaInstalacion || '',
            garantiaMeses: eq.garantiaMeses || 12,
            fechaVenceGarantia: eq.fechaVenceGarantia || '',
            estado: eq.estado || 'Vigente',
            condiciones: eq.condicionesGarantia || ''
        };
    },

    _mapReporteFromApi(r) {
        const videoEv = Array.isArray(r.evidencias) ? r.evidencias.find(e => e.tipoEvidencia === 'VIDEO') : null;
        return {
            id: r.id,
            numero: r.numero || '',
            ordenServicioId: r.ordenServicio?.id || r.ordenServicio?.numero || '',
            clienteId: r.cliente?.id || null,
            clienteNombre: r.cliente?.razonSocial || '',
            sedeNombre: r.sucursal?.nombreSede || 'Sede Principal',
            fechaServicio: r.fechaServicio || '',
            tecnicoId: r.tecnico?.id || null,
            tecnicoNombre: r.tecnico?.nombre || '',
            tecnicoCedula: r.tecnico?.cedula || '',
            tipoServicio: r.tipoServicio || '',
            objetivo: r.objetivo || '',
            diagnosticoInicial: r.diagnosticoInicial || '',
            actividadesRealizadas: r.actividadesRealizadas || '',
            resultado: r.resultadoFinal || '',
            recomendaciones: r.recomendaciones || '',
            fechaProximoMantenimiento: r.fechaProximoMantenimiento || '',
            enlaceVideo: videoEv?.urlRecurso || '',
            firmaTecnicoUrl: r.firmaTecnicoUrl || ''
        };
    },

    _mapAuditoriaFromApi(a) {
        return {
            id: a.id,
            fecha: String(a.fechaHora || '').replace('T', ' ').substring(0, 16),
            usuario: a.usuarioNombre || 'Sistema',
            accion: a.accion || '',
            detalle: a.detalle || ''
        };
    },

    // --- Comunicación HTTP REST hacia Spring Boot ---
    async apiRequest(endpoint, method = 'GET', payload = null, timeoutMs = 6000) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const opts = {
                method,
                headers: { 'Content-Type': 'application/json' },
                signal: controller.signal
            };
            if (payload !== null && method !== 'GET' && method !== 'HEAD') {
                opts.body = JSON.stringify(payload);
            }
            const res = await fetch(`${API_BASE_URL}${endpoint}`, opts);
            clearTimeout(timer);
            const text = await res.text();
            let parsed = null;
            try { parsed = text ? JSON.parse(text) : null; } catch (_) { parsed = text; }
            if (!res.ok) {
                const msg = (parsed && parsed.error) ? parsed.error : `Error HTTP ${res.status}`;
                throw new Error(msg);
            }
            this.apiAvailable = true;
            return parsed;
        } catch (err) {
            clearTimeout(timer);
            throw err;
        }
    },

    async checkBackendStatus() {
        try {
            await this.apiRequest('/roles', 'GET', null, 1500);
            this.apiAvailable = true;
            return true;
        } catch (_) {
            this.apiAvailable = false;
            return false;
        }
    },

    // Cargar exclusivamente catálogo público (sin exponer datos internos en index.html)
    async loadPublicCatalog() {
        this.init();
        try {
            const cams = await this.apiRequest('/catalogo-publico', 'GET', null, 2000);
            if (Array.isArray(cams)) {
                this._state.catalogoCamaras = cams.map(c => this._mapCameraFromApi(c));
                return true;
            }
        } catch (_) {
            this.apiAvailable = false;
        }
        return false;
    },

    // Cargar todos los módulos desde MySQL al ingresar al portal interno
    async loadFromBackend() {
        this._ensureFullState();
        const isUp = await this.checkBackendStatus();
        if (!isUp) return false;

        const safeGet = async (ep) => {
            try { return await this.apiRequest(ep, 'GET', null, 4500); } catch (_) { return null; }
        };

        const [
            roles, usuarios, cfg, mediosPago, proveedores, categorias,
            items, camaras, clientes, solicitudes, cotizaciones,
            cuentasCobro, ordenes, visitas, contratos, equipos, reportes, auditoria, consecPreview
        ] = await Promise.all([
            safeGet('/roles'),
            safeGet('/usuarios'),
            safeGet('/configuracion'),
            safeGet('/medios-pago'),
            safeGet('/proveedores'),
            safeGet('/categorias'),
            safeGet('/items'),
            safeGet('/camaras'),
            safeGet('/clientes'),
            safeGet('/solicitudes'),
            safeGet('/cotizaciones'),
            safeGet('/cuentas-cobro'),
            safeGet('/ordenes'),
            safeGet('/visitas'),
            safeGet('/contratos'),
            safeGet('/equipos-garantias'),
            safeGet('/reportes'),
            safeGet('/auditoria'),
            safeGet('/consecutivos/preview')
        ]);

        if (Array.isArray(roles)) this._state.roles = roles;
        if (Array.isArray(usuarios)) this._state.usuarios = usuarios.map(u => this._mapUsuarioFromApi(u));
        if (cfg) {
            this._state.empresa = {
                id: cfg.id,
                nombre: cfg.nombreComercial,
                razonSocial: cfg.razonSocial,
                prestador: cfg.nombrePrestador,
                documento: cfg.numeroDocumento,
                tipoDocumento: cfg.tipoDocumento,
                regimen: cfg.regimenTributario,
                direccion: cfg.direccion,
                telefono: cfg.telefono,
                whatsapp: cfg.whatsapp,
                correo: cfg.correo,
                horario: cfg.horario,
                validezCotizacionDias: cfg.validezCotizacionDias,
                alertaPreciosDias: cfg.alertaPreciosDias,
                cuentasBancarias: getOfflineFallbackData().empresa.cuentasBancarias,
                mediosPagoPermitidos: Array.isArray(mediosPago) ? mediosPago.map(m => m.nombre) : ['Nequi', 'Transferencia Bancolombia', 'Efectivo']
            };
        }
        if (Array.isArray(mediosPago)) this._state.mediosPago = mediosPago;
        if (Array.isArray(proveedores)) this._state.proveedores = proveedores.map(p => this._mapProveedorFromApi(p));
        if (Array.isArray(categorias)) this._state.categorias = categorias.map(c => this._mapCategoriaFromApi(c));
        if (Array.isArray(items)) this._state.items = items.map(i => this._mapItemFromApi(i));
        if (Array.isArray(camaras)) this._state.catalogoCamaras = camaras.map(c => this._mapCameraFromApi(c));
        if (Array.isArray(clientes)) this._state.clientes = clientes.map(c => this._mapClienteFromApi(c));
        if (Array.isArray(solicitudes)) this._state.solicitudes = solicitudes.map(s => this._mapSolicitudFromApi(s));
        if (Array.isArray(cotizaciones)) this._state.cotizaciones = cotizaciones.map(c => this._mapCotizacionFromApi(c));
        if (Array.isArray(cuentasCobro)) this._state.cuentasCobro = cuentasCobro.map(cc => this._mapCuentaCobroFromApi(cc));
        if (Array.isArray(ordenes)) this._state.ordenesServicio = ordenes.map(o => this._mapOrdenFromApi(o));
        if (Array.isArray(visitas)) this._state.visitasCalendario = visitas.map(v => this._mapVisitaFromApi(v));
        if (Array.isArray(contratos)) this._state.contratosMantenimiento = contratos.map(cnt => this._mapContratoFromApi(cnt));
        if (Array.isArray(equipos)) this._state.equiposInstalados = equipos.map(eq => this._mapEquipoFromApi(eq));
        if (Array.isArray(reportes)) this._state.reportesTecnicos = reportes.map(r => this._mapReporteFromApi(r));
        if (Array.isArray(auditoria)) this._state.auditoria = auditoria.map(a => this._mapAuditoriaFromApi(a));
        if (consecPreview) this._state.consecPreview = consecPreview;

        return true;
    },

    async refreshCollection(collectionName, endpoint, mapperFn) {
        if (!this.apiAvailable) return;
        const list = await this.apiRequest(endpoint, 'GET');
        if (Array.isArray(list)) {
            this._ensureFullState()[collectionName] = mapperFn ? list.map(mapperFn) : list;
        }
    },

    async refreshConsecutivePreview() {
        if (!this.apiAvailable) return;
        try {
            const consecPreview = await this.apiRequest('/consecutivos/preview', 'GET');
            if (consecPreview) this._ensureFullState().consecPreview = consecPreview;
        } catch (_) {}
    },

    // Autenticación contra Backend MySQL o digest seguro offline
    async authenticate(correo, clave) {
        const cleanEmail = String(correo || '').trim().toLowerCase();
        const cleanPass = String(clave || '').trim();
        if (!cleanEmail || !cleanPass) return null;

        try {
            const userDto = await this.apiRequest('/auth/login', 'POST', { correo: cleanEmail, clave: cleanPass }, 2500);
            if (userDto && userDto.correo) {
                this.apiAvailable = true;
                return this.setCurrentUser(userDto);
            }
        } catch (err) {
            // Si respondió el servidor con 401/403, credenciales incorrectas reales en MySQL
            if (err.message && (err.message.includes('401') || err.message.includes('Credenciales'))) {
                return null;
            }
            this.apiAvailable = false;
        }

        // Respaldo si el backend Spring Boot está apagado: verificación SHA-256 sin contraseñas en claro
        const state = this._ensureFullState();
        const digest = sha256Hex(`ml_2026_auth:${cleanPass}`);
        const found = (state.usuarios || []).find(
            u => u.correo.toLowerCase() === cleanEmail && u.authDigest === digest && u.activo !== false
        );
        return found ? this.setCurrentUser(found) : null;
    },

    syncBackend(endpoint, method = 'POST', payload = null) {
        return this.apiRequest(endpoint, method, payload, 4000).catch(() => null);
    },

    getRaw() {
        return this._ensureFullState();
    },

    saveRaw(data) {
        this._state = data;
    },

    resetToDefault() {
        this._state = getOfflineFallbackData();
        return this._state;
    },

    get(collectionName) {
        const data = this._state || this._ensureFullState();
        return data[collectionName] || [];
    },

    getById(collectionName, id) {
        if (id === null || id === undefined || id === '') return null;
        const collection = this.get(collectionName);
        return collection.find(item => String(item.id) === String(id)) || null;
    },

    insert(collectionName, item) {
        const data = this._ensureFullState();
        if (!data[collectionName]) data[collectionName] = [];
        if (!item.id) item.id = 'id-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        data[collectionName].unshift(item);
        return item;
    },

    update(collectionName, id, updates) {
        const data = this._ensureFullState();
        const col = data[collectionName] || [];
        const index = col.findIndex(item => String(item.id) === String(id));
        if (index !== -1) {
            col[index] = { ...col[index], ...updates };
            return col[index];
        }
        return null;
    },

    delete(collectionName, id) {
        const data = this._ensureFullState();
        if (data[collectionName]) {
            data[collectionName] = data[collectionName].filter(item => String(item.id) !== String(id));
            return true;
        }
        return false;
    },

    logActivity(accion, detalle, usuario = 'Sistema') {
        const now = new Date();
        const fechaStr = now.toISOString().split('T')[0] + ' ' + now.toTimeString().split(' ')[0].substring(0, 5);
        this.insert('auditoria', {
            id: 'aud-' + Date.now(),
            fecha: fechaStr,
            usuario,
            accion,
            detalle
        });
        if (this.apiAvailable) {
            this.syncBackend('/auditoria', 'POST', { usuarioNombre: usuario, accion, modulo: 'Operación', detalle });
        }
    },

    peekNextConsecutive(tipo, prefijo) {
        const data = this._ensureFullState();
        if (this.apiAvailable && data.consecPreview && data.consecPreview[tipo]) {
            return data.consecPreview[tipo];
        }
        const currentYear = new Date().getFullYear();
        const entry = data.consecutivosAnuales?.[tipo];
        const nextNum = (!entry || entry.anio !== currentYear) ? 1 : ((entry.ultimo || 0) + 1);
        return `${prefijo}-${currentYear}-${String(nextNum).padStart(3, '0')}`;
    },

    getNextConsecutive(tipo, prefijo) {
        const data = this._ensureFullState();
        const currentYear = new Date().getFullYear();
        if (!data.consecutivosAnuales) data.consecutivosAnuales = {};
        let entry = data.consecutivosAnuales[tipo];
        if (!entry || entry.anio !== currentYear) {
            entry = { anio: currentYear, ultimo: 0, prefijo };
        }
        entry.ultimo = (entry.ultimo || 0) + 1;
        data.consecutivosAnuales[tipo] = entry;
        return `${prefijo}-${currentYear}-${String(entry.ultimo).padStart(3, '0')}`;
    },

    getNextQuoteNumber(commit = true) {
        return commit ? this.getNextConsecutive('COTIZACION', 'ML') : this.peekNextConsecutive('COTIZACION', 'ML');
    },

    getNextBillNumber(commit = true) {
        return commit ? this.getNextConsecutive('CUENTA_COBRO', 'CC') : this.peekNextConsecutive('CUENTA_COBRO', 'CC');
    },

    getNextOrderNumber(commit = true) {
        return commit ? this.getNextConsecutive('ORDEN_SERVICIO', 'OS') : this.peekNextConsecutive('ORDEN_SERVICIO', 'OS');
    },

    getNextReportNumber(commit = true) {
        return commit ? this.getNextConsecutive('REPORTE_TECNICO', 'RT') : this.peekNextConsecutive('REPORTE_TECNICO', 'RT');
    },

    // Sesión mínima sanitizada en sessionStorage (SIN clave, SIN claveHash, SIN cédula)
    getCurrentUser() {
        try {
            const session = sessionStorage.getItem(SESSION_KEY);
            if (session) return JSON.parse(session);
        } catch (_) {
            return null;
        }
        return null;
    },

    setCurrentUser(user) {
        if (!user) {
            try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
            return null;
        }
        const safeSessionUser = {
            id: user.id,
            nombre: user.nombre,
            correo: user.correo,
            rol: user.rol,
            cargo: user.cargo || ''
        };
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeSessionUser));
        } catch (_) {}
        return safeSessionUser;
    },

    logout() {
        const user = this.getCurrentUser();
        if (user) {
            this.logActivity('Cierre de sesión', `El usuario ${user.nombre} cerró sesión`, user.nombre);
        }
        try {
            sessionStorage.removeItem(SESSION_KEY);
            localStorage.removeItem(LEGACY_DB_KEY);
            localStorage.removeItem(LEGACY_SESSION_KEY);
        } catch (_) {}
    }
};

DB.init();
