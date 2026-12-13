# DOCUMENTO MAESTRO DE SUSTENTACIÓN DE PROYECTO FORMATIVO

**Servicio Nacional de Aprendizaje — SENA**  
**Programa de Formación:** Tecnólogo en Análisis y Desarrollo de Software (ADSO)  
**Ficha de Caracterización:** 3234206  
**Aprendiz:** Luisa Fernanda León Bayter  
**Instructora Líder:** Yeimy Barrera  
**Empresa Beneficiaria:** M&L · Seguridad & Telecomunicaciones  

---

## Tabla de Contenido
1. [Problemática](#1-problemática)
2. [Nombre del Proyecto](#2-nombre-del-proyecto)
3. [Requisitos Funcionales y No Funcionales](#3-requisitos-funcionales-y-no-funcionales)
4. [Diagramas de Casos de Uso](#4-diagramas-de-casos-de-uso)
5. [MER - DER (Modelo y Diagrama Entidad-Relación Normalizado)](#5-mer---der-modelo-y-diagrama-entidad-relación-normalizado)
6. [Instructivo de la Página Web (Manual de Operación)](#6-instructivo-de-la-página-web-manual-de-operación)
7. [La Base de Datos (Normalización, Diccionario de Datos y Script SQL)](#7-la-base-de-datos-normalización-diccionario-de-datos-y-script-sql)
8. [Conclusiones](#8-conclusiones)
9. [Referencias](#9-referencias)

---

## 1. Problemática

**M&L · Seguridad & Telecomunicaciones** es una empresa técnica especializada en infraestructura de cómputo, cableado estructurado, conectividad inalámbrica, seguridad electrónica (CCTV y control de acceso), mantenimiento integral y soluciones digitales. Antes de la implementación de esta plataforma, la operación diaria presentaba serias limitaciones administrativas y comerciales:

1. **Dispersión de la información comercial:** Las cotizaciones se redactaban manualmente en plantillas de Excel, lo que obligaba a digitar reiteradamente datos de clientes, NIT, direcciones y conceptos, elevando el riesgo de errores de numeración consecutiva, pérdida de versiones aprobadas y ausencia de trazabilidad al momento de renovar o cambiar de año fiscal.
2. **Descontrol en precios de referencia y proveedores:** Los precios de materiales y cámaras debían consultarse repetidamente en distribuidores como Homecenter, Lamseg o Casm sin un historial centralizado ni alertas de desactualización de costos, generando desfases en márgenes o demoras para cotizar.
3. **Ausencia de expediente único por cliente y multi-sede:** Las empresas cliente con múltiples sucursales carecían de un historial unificado donde consultar solicitudes, cotizaciones emitidas, cuentas de cobro, abonos parciales, reportes técnicos, equipos instalados y garantías vigentes con el proveedor responsable.
4. **Seguimiento manual de recaudos y cartera:** No existía un mecanismo automatizado para controlar pagos parciales (Nequi, Bancolombia, BBVA, Efectivo), calcular saldos pendientes al instante o alertar sobre cuentas con mayor antigüedad de mora.
5. **Reportes técnicos desconectados:** Los técnicos realizaban visitas sin una agenda visual centralizada ni actas digitales con firma en sitio y enlaces de video verificables por QR.
6. **Falta de presencia web con catálogo sin precios:** Los potenciales clientes no contaban con un sitio web profesional donde explorar el portafolio de cámaras con sus requisitos previos de instalación (ej. microSD, DVR o punto eléctrico) sin exponer precios de compra directa, ni un canal validado conforme a la Ley 1581 de 2012.

---

## 2. Nombre del Proyecto

**Plataforma Web Integral para la Gestión Comercial, Operativa y Catálogo Digital de M&L · Seguridad & Telecomunicaciones**

* **Ecosistema Tecnológico:** Arquitectura multicapa compuesta por un **Portal Web Público** (HTML5, CSS3, JavaScript), un **Sistema Interno de Gestión Operativa por Roles** y un **Backend REST API en Java 17 con Spring Boot 3.2** conectado a una **Base de Datos Relacional MySQL 8 Normalizada (1FN, 2FN, 3FN)**.

---

## 3. Requisitos Funcionales y No Funcionales

### 3.1. Requisitos Funcionales (RF-01 al RF-84)

#### A. Sitio Público y Portafolio
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-01** | Página de inicio | Presentar a M&L, propuesta de valor, sectores atendidos (oficinas, locales, hogares, clínicas, bodegas e instituciones educativas) y accesos al catálogo de cámaras y contacto. | Alta |
| **RF-02** | Presentación de servicios | Mostrar las 6 líneas de servicio (SRV-01 a SRV-06) con actividades detalladas y editables desde el panel interno. | Alta |
| **RF-03** | Proceso de trabajo | Explicar el flujo de atención en 5 pasos: diagnóstico, cotización por escrito, ejecución, prueba/entrega y mantenimiento. | Media |
| **RF-04** | Soluciones digitales | Sección independiente que informa sobre creación de páginas web corporativas y tiendas virtuales con botón de consulta. | Baja |
| **RF-05** | Datos de contacto y WhatsApp | Mostrar teléfono, correo y horario laboral (lunes a sábado, 8:00 a.m. a 6:00 p.m.) más botón directo a WhatsApp con mensaje prellenado. | Alta |

#### B. Catálogo Público de Cámaras
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-06** | Listado de cámaras | Mostrar tarjetas con imagen, modelo, tipo (interior/exterior, IP/análoga), resolución, WiFi y visión nocturna solo para cámaras activas. | Alta |
| **RF-07** | Filtros y búsqueda | Filtrar en tiempo real por ubicación y tecnología, más búsqueda por modelo sin recargar la página y mensaje claro cuando no hay resultados. | Alta |
| **RF-08** | Detalle de cámara | Modal/ficha con galería de imágenes, descripción completa, especificaciones técnicas y espacio recomendado. | Alta |
| **RF-09** | Requisitos de uso | Bloque destacado indicando elementos necesarios no incluidos (ej. microSD, DVR, cable UTP, PoE). | Alta |
| **RF-10** | Catálogo sin precios | Prohibición estricta de mostrar precios, costos o proveedores en el sitio público; todo valor se comunica vía cotización formal. | Alta |
| **RF-11** | Botón «Preguntar por esta cámara» | Acceso directo a WhatsApp o formulario de contacto precargando el modelo consultado. | Alta |
| **RF-12** | Administración del catálogo | El administrador puede crear, editar, activar, ocultar/archivar cámaras, imágenes, características y requisitos desde el panel interno. | Alta |
| **RF-13** | Categorías y atributos configurables | Gestión dinámica de categorías para ampliar el catálogo a nuevos equipos sin modificar código. | Media |

#### C. Contacto y Solicitudes CRM
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-14** | Formulario de contacto | Campos validados: nombre, teléfono/WhatsApp, correo, servicio de interés, cámara (opcional) y detalle del requerimiento. | Alta |
| **RF-15** | Autorización de datos personales | Casilla obligatoria de autorización de tratamiento de datos conforme a la **Ley 1581 de 2012**. | Alta |
| **RF-16** | Protección antispam | Casilla funcional de verificación «No soy un robot» y control contra envíos automáticos. | Media |
| **RF-17** | Registro de solicitudes | Almacenamiento con fecha/hora y estado inicial «Nueva» (flujo: Nueva, En contacto, Visita programada, Cotizada, Cerrada, Descartada). | Alta |
| **RF-18** | Aviso de solicitud nueva | Notificación y resaltado inmediato en el panel administrativo. | Media |
| **RF-19** | Bandeja de solicitudes | Listado filtrable por estado, servicio, fecha y buscador textual con indicadores visuales de estado. | Alta |
| **RF-20** | Seguimiento y conversión | Notas internas de seguimiento y conversión directa en cliente o cotización sin redigitar información. | Alta |

#### D. Gestión de Clientes y Sedes
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-21** | Registro de clientes | Registro completo de personas naturales o jurídicas con tipo de cliente, NIT/cédula, ciudad, dirección, teléfono, correo y contacto. | Alta |
| **RF-22** | Búsqueda, edición y desactivación | Búsqueda por nombre o NIT y preservación de historial para clientes desactivados. | Alta |
| **RF-23** | Control de duplicados | Validación de unicidad por NIT o cédula alertando al administrador si ya existe. | Media |
| **RF-24** | Sedes o sucursales | Relación 1:N de múltiples sedes por cliente asociadas a cotizaciones, cobros, reportes y equipos. | Media |
| **RF-25** | Expediente del cliente | Vista por pestañas exclusiva del administrador con historial total y balance financiero (facturado, pagado, saldo pendiente). | Alta |

#### E. Ítems, Proveedores y Precios de Referencia
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-26** | Catálogo interno de ítems | Lista de materiales y mano de obra con código, descripción, unidad de medida, categoría y estado. | Alta |
| **RF-27** | Creación rápida de ítems | Alta ágil de ítems desde el módulo o durante la elaboración de cotizaciones. | Alta |
| **RF-28** | Tiendas y proveedores | CRUD completo de proveedores/tiendas (Homecenter, Lamseg, Casm, etc.) sincronizados en los selectores del sistema. | Alta |
| **RF-29** | Precios de referencia por ítem | Registro de valores consultados en proveedores con fecha, destacando el precio más bajo y días transcurridos. | Alta |
| **RF-30** | Alerta de precios desactualizados | Marcado visual automático cuando una consulta supera los días configurados (por defecto 30 días). | Media |
| **RF-31** | Historial de precios | Conservación de valores anteriores para trazabilidad de variación de precios. | Media |
| **RF-32** | Vínculo con catálogo público | Asociación de cámaras publicadas con ítems internos cotizables. | Media |

#### F. Cotizaciones
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-33** | Creación de cotización | Selección de cliente registrado con autocompletado de NIT, dirección y sede. | Alta |
| **RF-34** | Numeración automática anual | Consecutivo único `ML-AAAA-NNN` que reinicia automáticamente a `001` al cambiar de año calendario (ej. `ML-2027-001`). | Alta |
| **RF-35** | Ítems de la cotización | Buscador rápido de productos del catálogo o conceptos libres, cálculo por línea y edición fluida sin bloqueo de cursor. | Alta |
| **RF-36** | Uso de precios de referencia | Precarga del precio más bajo sugerido sin alterar el catálogo interno al modificar el valor en la cotización. | Alta |
| **RF-37** | Cálculo de totales | Recálculo instantáneo de subtotal, descuento ($ o %) y total neto en pesos colombianos ($ COP). | Alta |
| **RF-38** | Fechas y validez | Cálculo de vencimiento (15 días por defecto) y marcación de vencidas. | Alta |
| **RF-39** | Observaciones y condiciones | Inclusión automática de leyenda tributaria (Código 49 RUT) y condiciones de pago configurables. | Alta |
| **RF-40** | Estados de cotización | Borrador (editable), Enviada, Aprobada (inmutable), Rechazada y Vencida. | Alta |
| **RF-41** | Generación de PDF | Plantilla imprimible fiel a la identidad corporativa de M&L. | Alta |
| **RF-42** | Duplicar cotización | Clonación de cotizaciones existentes como borrador con nuevo consecutivo. | Media |
| **RF-43** | De cotización a servicio | Conversión de cotización aprobada en orden de servicio. | Media |
| **RF-44** | Envío por correo o WhatsApp | Integración directa para despacho digital al cliente. | Baja |

#### G. Cuentas de Cobro y Pagos
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-45** | Generar cuenta de cobro | Creación directa mediante modal o derivada desde cotización aprobada / orden de servicio. | Alta |
| **RF-46** | Numeración y datos | Consecutivo anual `CC-AAAA-NNN` (con reinicio anual `001`), datos legales del prestador y del cliente. | Alta |
| **RF-47** | Descripción y detalle | Concepto general, soporte de origen, valor total y saldo pendiente. | Alta |
| **RF-48** | Datos de pago configurables | Cuentas bancarias y billeteras (Bancolombia, BBVA, Nequi) tomadas de la configuración. | Alta |
| **RF-49** | Estados de cuenta de cobro | Pendiente, Pagada parcialmente, Pagada y Anulada (con motivo y conservación en historial). | Alta |
| **RF-50** | Registro de pagos | Registro de fecha, valor, medio de pago y referencia con recálculo automático de saldo. | Alta |
| **RF-51** | Medios de pago | Catálogo configurable: Nequi, Transferencia BBVA, Bancolombia, Daviplata y Efectivo. | Alta |
| **RF-52** | Pagos parciales | Múltiples abonos por cuenta impidiendo abonos superiores al saldo pendiente. | Alta |
| **RF-53** | Comprobante de pago | Soporte para registro de referencia/imagen del comprobante. | Media |
| **RF-54** | PDF cuenta de cobro | Impresión fidedigna con totales, historial de abonos, cuentas de pago y firma. | Alta |
| **RF-55** | Control de cuentas pendientes | Listado con días de antigüedad resaltando mora. | Alta |
| **RF-56** | Consulta de pagos | Consolidado y filtrado de ingresos recibidos por canal. | Alta |

#### H. Reportes Técnicos Digitales
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-57** | Crear reporte técnico | Emisión desde orden de servicio con consecutivo `RT-AAAA-NNN` (reinicio anual `001`). | Alta |
| **RF-58** | Evidencias de fotos y video QR | Adjunto de descripción y enlace de video con generación de **código QR escaneable** en el PDF. | Alta |
| **RF-59** | Firma digital del técnico | Panel interactivo `<canvas>` o firma de perfil embebida con nombre y cédula. | Media |
| **RF-60** | Textos base por servicio | Plantillas rápidas para CCTV, Redes & Racks y Cómputo. | Media |
| **RF-61** | PDF de reporte técnico | Acta formal imprimible con logo, diagnóstico, actividades y QR. | Alta |
| **RF-62** | Recomendaciones y próximo mantenimiento | Sugerencia de fecha preventiva para seguimiento. | Baja |

#### I. Servicios, Mantenimientos y Garantías
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-63** | Órdenes de servicio | Creación y asignación con cliente, sede, línea (SRV-01 a SRV-06), modalidad, técnico, fecha y hora (`OS-AAAA-NNN`). | Alta |
| **RF-64** | Servicios del técnico | Vista aislada para técnicos: solo ven sus órdenes/reportes asignados sin precios ni finanzas. | Alta |
| **RF-65** | Calendario de visitas | Calendario semanal interactivo con navegación por semanas, agendamiento directo de visitas y cambio rápido de estado. | Media |
| **RF-66** | Contratos de mantenimiento | Control mensual/trimestral con cálculo automático de siguiente fecha tras visita realizada. | Media |
| **RF-67** | Recordatorios de mantenimiento | Alertas automáticas en el dashboard para visitas cercanas o vencidas. | Media |
| **RF-68** | Equipos instalados y garantías | Inventario de seriales vinculados al cliente, sede y **proveedor responsable de garantía**. | Media |
| **RF-69** | Alerta de garantías | Semáforo de vencimiento (< 30 días) y ficha de contacto del proveedor para reclamos. | Media |

#### J. Dashboard y Administración (RF-70 al RF-84)
| ID | Requisito | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| **RF-70..RF-75** | Dashboard ejecutivo | 4 KPIs clicables, gráfico por estado de cotizaciones, antigüedad de cartera, ingresos por medio de pago, bloque de alertas y filtro de fechas. | Alta / Media |
| **RF-76..RF-79** | Autenticación, Roles y Sesiones | Tabla independiente de roles (`ADMIN`, `TECNICO`), login validado, control estricto de permisos y cierre de sesión. | Alta |
| **RF-80..RF-84** | Configuración, Auditoría y Exportación | Edición de datos empresariales sin código, bitácora de auditoría inmutable, búsqueda global (`Ctrl+K`), exportación CSV y conservación documental. | Alta / Media |

---

### 3.2. Requisitos No Funcionales (RNF-01 al RNF-31)

| Categoría | ID | Requisito No Funcional | Criterio de Cumplimiento |
| :--- | :--- | :--- | :--- |
| **Rendimiento** | RNF-01..05 | Carga web < 3s (carga diferida `loading="lazy"`), panel < 2s, PDF < 5s, cálculo en vivo del dashboard y soporte multiusuario concurrente (20 visitantes / 5 internos). | Alta / Media |
| **Seguridad** | RNF-06..13 | Contraseñas protegidas (`clave_hash`), validación en cliente y servidor, consultas parametrizadas JPA/SQL (prevención SQL Injection), control de acceso por rol en API y vistas, archivos válidos y BD aislada. | Alta |
| **Privacidad y Legal** | RNF-14..15 | Cumplimiento estricto de **Ley 1581 de 2012** (Habeas Data) y leyenda tributaria configurable **Régimen no responsable de IVA (Código 49 RUT)**. | Alta / Media |
| **Disponibilidad** | RNF-16..18 | Disponibilidad ≥ 99% en horario comercial, respaldo diario y mecanismo de restauración/semilla documentado. | Alta / Media |
| **Usabilidad** | RNF-19..22 | Diseño 100% adaptable (Responsive en móvil, tablet y desktop), identidad visual Cyber-Tech oscura (azul/cian/plata), flujo máximo de 3 clics en catálogo y contraste WCAG 2.1 AA. | Alta / Media |
| **Tecnología** | RNF-23..25 | Stack **MySQL + Java (Spring Boot) + HTML/CSS/JS** con patrón multicapa/MVC y compatibilidad con Chrome, Edge, Firefox, Safari, Android e iOS. | Alta / Media |
| **Mantenibilidad e Integridad** | RNF-26..31 | Catálogos extensibles sin modificar código, consecutivos únicos transaccionales, trazabilidad/auditoría, fidelidad PDF de documentos, snapshots inmutables y SEO (`robots.txt`, `sitemap.xml`). | Alta / Media |

---

## 4. Diagramas de Casos de Uso

### 4.1. Actores del Sistema
1. **Visitante / Cliente Potencial:** Explora el portafolio, filtra el catálogo de cámaras sin precios, revisa requisitos técnicos, consulta por WhatsApp o registra una solicitud de servicio aceptando Ley 1581.
2. **Administrador (Luisa León):** Control absoluto sobre CRM, clientes multi-sede, proveedores, categorías, ítems y precios de referencia, catálogo público web, cotizaciones, cuentas de cobro, abonos, órdenes de servicio, calendario, garantías y auditoría.
3. **Técnico Operativo (Carlos Ortiz):** Acceso operativo restringido exclusivamente a sus órdenes asignadas, calendario semanal de sus visitas y creación de reportes técnicos digitales con firma y QR.

### 4.2. Diagrama General de Casos de Uso

```mermaid
flowchart LR
    V["Visitante / Cliente"]
    A["Administrador (Rol ADMIN)"]
    T["Técnico Operativo (Rol TECNICO)"]

    subgraph PortalPublico["Portal Público Web"]
        CU1(["CU-01 Consultar Portafolio y Servicios"])
        CU2(["CU-02 Filtrar Catálogo de Cámaras sin Precios"])
        CU3(["CU-03 Ver Ficha y Requisitos de Instalación"])
        CU4(["CU-04 Enviar Solicitud Web con Ley 1581 y Captcha"])
    end

    subgraph GestionComercial["Módulo Comercial & Financiero (Solo Admin)"]
        CU5(["CU-05 Gestionar Solicitudes CRM"])
        CU6(["CU-06 Gestionar Clientes y Sedes"])
        CU7(["CU-07 Administrar Proveedores, Categorías, Ítems y Cámaras Web"])
        CU8(["CU-08 Crear, Editar Borrador y Emitir Cotizaciones"])
        CU9(["CU-09 Gestionar Cuentas de Cobro y Abonos Parciales"])
        CU10(["CU-10 Visualizar Dashboard KPI y Auditoría"])
    end

    subgraph OperacionTecnica["Módulo Operativo & Técnico"]
        CU11(["CU-11 Crear Órdenes de Servicio"])
        CU12(["CU-12 Agendar Visitas en Calendario Semanal"])
        CU13(["CU-13 Emitir Reporte Técnico con Firma y QR"])
        CU14(["CU-14 Gestionar Contratos y Garantías con Proveedor"])
    end

    V --> CU1
    V --> CU2
    V --> CU3
    V --> CU4

    A --> CU5
    A --> CU6
    A --> CU7
    A --> CU8
    A --> CU9
    A --> CU10
    A --> CU11
    A --> CU12
    A --> CU13
    A --> CU14

    T --> CU11
    T --> CU12
    T --> CU13
```

---

## 5. MER - DER (Modelo y Diagrama Entidad-Relación Normalizado)

### 5.1. Diagrama Entidad-Relación (DER Completo en 3FN)

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : "asigna"
    CLIENTES ||--o{ SUCURSALES : "posee"
    CATEGORIAS ||--o{ ITEMS : "clasifica"
    ITEMS ||--o| CAMARAS : "especializa"
    CAMARAS ||--o{ CAMARA_IMAGENES : "contiene"
    CAMARAS ||--o{ CAMARA_REQUISITOS : "requiere"
    ITEMS ||--o{ PRECIOS_REFERENCIA : "cotiza_en"
    PROVEEDORES ||--o{ PRECIOS_REFERENCIA : "provee"
    PROVEEDORES ||--o{ EQUIPOS_GARANTIAS : "respalda"
    CLIENTES ||--o{ COTIZACIONES : "solicita"
    SUCURSALES ||--o{ COTIZACIONES : "aplica_a"
    COTIZACIONES ||--o{ COTIZACION_DETALLES : "detalla"
    CLIENTES ||--o{ CUENTAS_COBRO : "adeuda"
    COTIZACIONES ||--o{ CUENTAS_COBRO : "origina"
    CUENTAS_COBRO ||--o{ PAGOS_ABONOS : "recibe"
    MEDIOS_PAGO ||--o{ PAGOS_ABONOS : "canaliza"
    CLIENTES ||--o{ ORDENES_SERVICIO : "contrata"
    USUARIOS ||--o{ ORDENES_SERVICIO : "ejecuta"
    ORDENES_SERVICIO ||--o{ VISITAS_CALENDARIO : "programa"
    ORDENES_SERVICIO ||--o{ REPORTES_TECNICOS : "genera"
    REPORTES_TECNICOS ||--o{ REPORTE_EVIDENCIAS : "adjunta"
    CLIENTES ||--o{ EQUIPOS_GARANTIAS : "instala"
    CLIENTES ||--o{ CONTRATOS_MANTENIMIENTO : "suscribe"
    CAMARAS ||--o{ SOLICITUDES_CRM : "referencia"
    USUARIOS ||--o{ AUDITORIA : "registra"

    ROLES {
        bigint id PK
        varchar codigo
        varchar nombre
        varchar descripcion
    }
    USUARIOS {
        bigint id PK
        bigint rol_id FK
        varchar nombre
        varchar correo
        varchar cedula
    }
    CLIENTES {
        bigint id PK
        varchar nit_cedula
        varchar razon_social
        varchar ciudad
    }
    SUCURSALES {
        bigint id PK
        bigint cliente_id FK
        varchar nombre_sede
        varchar direccion
    }
    PROVEEDORES {
        bigint id PK
        varchar nit
        varchar razon_social
        varchar telefono
    }
    CATEGORIAS {
        bigint id PK
        varchar codigo
        varchar nombre
        varchar tipo
    }
    ITEMS {
        bigint id PK
        bigint categoria_id FK
        varchar codigo
        varchar nombre
        decimal precio_base
    }
    CAMARAS {
        bigint id PK
        bigint item_id FK
        varchar modelo
        varchar ubicacion
        varchar tecnologia
    }
    COTIZACIONES {
        bigint id PK
        varchar numero
        bigint cliente_id FK
        decimal total_neto
        varchar estado
    }
    CUENTAS_COBRO {
        bigint id PK
        varchar numero
        bigint cliente_id FK
        decimal valor_total
        decimal saldo_pendiente
        varchar estado
    }
    PAGOS_ABONOS {
        bigint id PK
        bigint cuenta_cobro_id FK
        bigint medio_pago_id FK
        decimal valor
        date fecha_pago
    }
    ORDENES_SERVICIO {
        bigint id PK
        varchar numero
        bigint cliente_id FK
        bigint tecnico_id FK
        date fecha_programada
        varchar estado
    }
    VISITAS_CALENDARIO {
        bigint id PK
        bigint orden_servicio_id FK
        bigint cliente_id FK
        bigint tecnico_id FK
        date fecha
        time hora_inicio
    }
    EQUIPOS_GARANTIAS {
        bigint id PK
        bigint cliente_id FK
        bigint proveedor_id FK
        varchar modelo
        varchar numero_serial
        date fecha_vence_garantia
    }
    REPORTES_TECNICOS {
        bigint id PK
        varchar numero
        bigint orden_servicio_id FK
        bigint tecnico_id FK
        date fecha_servicio
    }
    CONSECUTIVOS_ANUALES {
        bigint id PK
        varchar tipo_documento
        varchar prefijo
        int anio
        int ultimo_numero
    }
```

### 5.2. Aplicación de Formas Normales (1FN, 2FN, 3FN)
1. **Primera Forma Normal (1FN):** Eliminación de atributos multivalor y grupos repetitivos. Cada celda contiene un valor único y atómico. Para lograrlo, se crearon tablas hijas dedicadas: `camara_imagenes`, `camara_requisitos`, `cotizacion_detalles`, `pagos_abonos` y `reporte_evidencias`.
2. **Segunda Forma Normal (2FN):** Todos los atributos no clave dependen funcionalmente de toda la llave primaria. Las sucursales (`sucursales`) se separaron de `clientes`, el historial de precios (`precios_referencia`) se separó de `items`, y los datos específicos del catálogo público (`camaras`) se vincularon 1:1 con `items`.
3. **Tercera Forma Normal (3FN):** Se eliminaron dependencias transitivas extrayendo catálogos maestros independientes con su propia llave primaria: **`roles`** (desacoplado de `usuarios`), **`proveedores`** (usado tanto en compras/precios como en reclamos de garantías de equipos), **`categorias`**, **`medios_pago`**, y **`consecutivos_anuales`** (que controla el reinicio automático a `001` por año calendario). Como excepción controlada por el requerimiento legal `RF-84`, las tablas `cotizaciones` y `cuentas_cobro` conservan campos *snapshot* (`snapshot_cliente_nombre`, `snapshot_cliente_nit`) para garantizar inmutabilidad histórica de documentos emitidos.

---

## 6. Instructivo de la Página Web (Manual de Operación)

### 6.1. Puesta en Marcha del Sistema
* **Modo Completo con Backend Java + MySQL (Recomendado):**
  1. Iniciar el servicio de **MySQL 8** (puerto `3306`). Spring Boot creará automáticamente la base `ml_seguridad_db` y ejecutará `schema.sql` + `data.sql`.
  2. Abrir una terminal en la carpeta `backend/` y ejecutar `mvn spring-boot:run` (o usar `iniciar-presentacion.bat` / `--spring.profiles.active=presentacion` al presentar en otro equipo; ver [GUIA_PRESENTACION_OTRO_EQUIPO.md](GUIA_PRESENTACION_OTRO_EQUIPO.md)).
  3. Abrir **`http://localhost:8080/`** en Chrome, Edge o Firefox; Spring Boot sirve tanto la API REST (`/api`) como los archivos estáticos de `frontend/`.
* **Modo Respaldo sin Servidor (Offline):** Abrir `frontend/index.html` para demostración visual de emergencia en memoria/sesión local del navegador cuando no haya motor MySQL disponible.

### 6.2. Uso del Sitio Web Público (Rol Visitante / Cliente)
1. **Explorar Portafolio:** Navega por la portada (sin año fijo para vigencia permanente), las 6 líneas de servicio (`SRV-01` a `SRV-06`), el banner de Soluciones Digitales y la ficha interactiva de Formateo/Alistamiento de Cómputo.
2. **Catálogo de Cámaras (sin precios):**
   - Ve a la sección **Cámaras**. Utiliza los botones de **Ubicación** (*Todas, Interior, Exterior*), **Tecnología** (*Todas, IP/WiFi, Análoga*) o el buscador por modelo.
   - Haz clic en **Ficha Técnica** para ver las especificaciones y el recuadro destacado **"Requisitos de Funcionamiento (No incluidos)"**.
   - Haz clic en **Preguntar** para abrir WhatsApp con el modelo precargado o en **Cotizar por Formulario** para saltar a Contacto.
3. **Enviar Solicitud de Diagnóstico:**
   - Completa Nombre, Teléfono, Correo electrónico (en inputs de tema oscuro constante sin fondo blanco de autocompletado), Servicio y Detalle.
   - Marca la casilla de autorización **Ley 1581 de 2012** y la casilla funcional **"No soy un robot"**.
   - Pulsa **Enviar Solicitud Técnica**; el caso quedará guardado instantáneamente en el CRM interno con estado *Nueva*.

### 6.3. Uso de la Plataforma Interna (Rol Administrador & Rol Técnico)
Haz clic en **"Portal Interno"** en la barra superior de `index.html`:
* **Acceso Administrador (Acceso Completo - 11 Módulos):** `admin@myl.com` / `admin12345` (o botón rápido *Luisa León*).
* **Acceso Técnico (Vista Restringida RF-64):** `tecnico@myl.com` / `tecnico12345` (o botón rápido *Carlos Ortiz*).

**Guía rápida de operaciones clave para el Administrador:**
1. **Proveedores, Categorías, Ítems y Cámaras Web (Módulo 4):** Usa las 4 pestañas superiores para crear nuevos **Proveedores** y **Categorías** (se actualizan automáticamente en todos los formularios), actualizar precios mediante el **modal estético** (`+ Actualizar Precio`), o publicar/editar **Cámaras** con foto y requisitos para que aparezcan en la web pública.
2. **Cotizaciones (Módulo 5):** Crea cotizaciones con consecutivo anual automático (`ML-2026-028` o `ML-2027-001`), utiliza el **Buscador Rápido de Productos** para añadir ítems sin bloqueos de inventario, edita cantidades/precios libremente sin errores de cursor y edita cotizaciones en estado **Borrador** mediante el ícono de lápiz.
3. **Cuentas de Cobro y Abonos (Módulo 6):** Pulsa **+ Nueva Cuenta de Cobro** para crear cuentas directas o edita/anula las existentes, registra abonos parciales sin superar el saldo, consulta el historial de recaudos y genera el PDF legal (Código 49 RUT).
4. **Órdenes de Servicio y Calendario Semanal (Módulo 7):** Crea órdenes desde **+ Nueva Orden de Servicio**, agenda inspecciones con **+ Agendar Visita**, navega entre semanas (`< Anterior`, `Hoy`, `Siguiente >`) y haz clic sobre cualquier tarjeta del calendario para cambiar su estado.
5. **Reportes Técnicos (Módulo 8):** Emite actas desde una orden con textos base rápidos, dibuja la firma digital en el recuadro blanco y genera un **código QR escaneable** para el enlace del video de evidencia.
6. **Contratos & Garantías (Módulo 9):** Registra equipos instalados seleccionando el **Proveedor responsable** en el desplegable y consulta sus datos de contacto desde **Ver Proveedor & Condiciones**.
7. **Búsqueda Global (`Ctrl + K`), Roles y Auditoría:** Alterna rápidamente entre Admin y Técnico desde el menú superior para demostrar el aislamiento de seguridad (`RF-64`) y revisa la bitácora en **Auditoría**.

---

## 7. La Base de Datos (Normalización, Diccionario de Datos y Script SQL)

### 7.1. Motor y Arquitectura Relacional
* **Motor:** MySQL 8.0+ (`InnoDB`, codificación `utf8mb4_unicode_ci`).
* **Base de Datos:** `ml_seguridad_db` (26 tablas relacionales normalizadas en 3FN).
* **Ubicación de Scripts:**
  * DDL (Creación de tablas): `backend/src/main/resources/schema.sql`
  * DML (Datos semilla de prueba): `backend/src/main/resources/data.sql`

### 7.2. Diccionario de Datos Resumido de Tablas Principales

| Tabla | Llave Primaria (PK) | Llaves Foráneas (FK) | Propósito Principal |
| :--- | :--- | :--- | :--- |
| `roles` | `id` | — | Tabla independiente (3FN) con roles `ADMIN` y `TECNICO`. |
| `usuarios` | `id` | `rol_id -> roles(id)` | Credenciales, cédula y firma digital de usuarios autorizados. |
| `consecutivos_anuales` | `id` | — | Control único `(tipo_documento, anio)` que reinicia a `001` al cambiar de año. |
| `configuracion_empresa` | `id` | — | Parámetros legales (RUT Código 49), contacto y vigencia de ofertas. |
| `clientes` | `id` | — | Registro maestro de clientes con `nit_cedula` único. |
| `sucursales` | `id` | `cliente_id -> clientes(id)` | Sedes múltiples por cliente (2FN). |
| `proveedores` | `id` | — | Proveedores/tiendas para precios de referencia y reclamos de garantía (3FN). |
| `categorias` | `id` | — | Clasificación configurable de productos y servicios (3FN). |
| `items` | `id` | `categoria_id -> categorias(id)` | Catálogo interno de materiales, equipos y mano de obra. |
| `camaras` | `id` | `item_id -> items(id)` | Especificaciones públicas de videovigilancia sin precios (RF-10). |
| `camara_imagenes` | `id` | `camara_id -> camaras(id)` | Galería atómica por cámara (1FN). |
| `camara_requisitos` | `id` | `camara_id -> camaras(id)` | Requisitos técnicos obligatorios no incluidos (1FN). |
| `precios_referencia` | `id` | `item_id`, `proveedor_id` | Precios por proveedor e historial de consultas (`fecha_consulta`). |
| `cotizaciones` | `id` | `cliente_id`, `sucursal_id`, `usuario_id` | Propuestas formales `ML-AAAA-NNN` con snapshots legales. |
| `cotizacion_detalles` | `id` | `cotizacion_id`, `item_id` | Líneas atómicas de ítems, cantidades y valores netos (1FN). |
| `cuentas_cobro` | `id` | `cotizacion_id`, `orden_servicio_id`, `cliente_id`, `sucursal_id` | Cuentas `CC-AAAA-NNN` con control de saldo pendiente y anulaciones. |
| `medios_pago` | `id` | — | Canales habilitados (Nequi, Bancolombia, BBVA, Efectivo) (3FN). |
| `pagos_abonos` | `id` | `cuenta_cobro_id`, `medio_pago_id` | Historial de pagos parciales o totales vinculados a cada cobro (1FN). |
| `ordenes_servicio` | `id` | `cotizacion_id`, `cliente_id`, `sucursal_id`, `tecnico_id` | Órdenes `OS-AAAA-NNN` asignadas a técnicos por modalidad y línea. |
| `visitas_calendario` | `id` | `orden_servicio_id`, `cliente_id`, `sucursal_id`, `tecnico_id` | Agenda semanal de visitas técnicas con hora y estado. |
| `contratos_mantenimiento` | `id` | `cliente_id`, `sucursal_id` | Planes mensuales/trimestrales con cálculo automático de siguiente visita. |
| `equipos_garantias` | `id` | `cliente_id`, `sucursal_id`, `orden_servicio_id`, `proveedor_id` | Seriales instalados con fecha de vencimiento y relación directa al proveedor. |
| `reportes_tecnicos` | `id` | `orden_servicio_id`, `cliente_id`, `sucursal_id`, `tecnico_id` | Actas digitales `RT-AAAA-NNN` con firma embebida. |
| `reporte_evidencias` | `id` | `reporte_id -> reportes_tecnicos(id)` | Fotos y URLs de video para generación de códigos QR (1FN). |
| `solicitudes_crm` | `id` | `camara_interes_id -> camaras(id)` | Consultas recibidas desde el sitio público con autorización Ley 1581. |
| `auditoria` | `id` | `usuario_id -> usuarios(id)` | Trazabilidad inmutable de eventos y accesos del sistema. |

### 7.3. Fragmento Clave de Integridad y Consecutivos Dinámicos (DDL)
```sql
CREATE TABLE IF NOT EXISTS consecutivos_anuales (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo_documento VARCHAR(40) NOT NULL,
    prefijo VARCHAR(10) NOT NULL,
    anio INT NOT NULL,
    ultimo_numero INT NOT NULL DEFAULT 0,
    UNIQUE KEY uk_consecutivo_tipo_anio (tipo_documento, anio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(80) NOT NULL,
    descripcion VARCHAR(255),
    activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```
*(El esquema completo de las 26 tablas reside en `backend/src/main/resources/schema.sql` y sus datos de prueba en `backend/src/main/resources/data.sql`).*

---

## 8. Conclusiones

1. **Solución integral a la problemática operativa:** La plataforma unifica en un único ecosistema la captación de clientes desde el sitio web público con toda la gestión administrativa, comercial, financiera y técnica de M&L Seguridad & Telecomunicaciones, eliminando el uso disperso de hojas de Excel.
2. **Integridad y escalabilidad mediante Normalización 3FN:** El diseño de la base de datos en MySQL bajo Primera, Segunda y Tercera Forma Normal —con tabla independiente de `roles`, separación de `proveedores` y `categorias`, historial de `precios_referencia` y control transaccional de `consecutivos_anuales` con reinicio anual— previene redundancias, evita errores de digitación y garantiza que el sistema siga operando consistentemente al cambiar de año.
3. **Transparencia comercial y cumplimiento legal:** El portal público cumple rigurosamente con la restricción comercial de no exhibir precios en catálogo (`RF-10`), orienta al cliente mediante requisitos técnicos claros (`RF-09`) e implementa la autorización de datos personales exigida por la **Ley 1581 de 2012**, mientras que las cuentas de cobro y cotizaciones incorporan la leyenda legal del **Código 49 del RUT**.
4. **Control de acceso por roles y eficiencia en campo:** La separación de privilegios entre Administrador y Técnico (`RF-64`) protege la información financiera confidencial y dota al personal técnico de herramientas modernas en campo como el calendario semanal interactivo, actas digitales con firma sobre `<canvas>` y códigos QR escaneables para evidencias en video.

---

## 9. Referencias

1. **Congreso de la República de Colombia.** (2012). *Ley Estatutaria 1581 de 2012: Por la cual se dictan disposiciones generales para la protección de datos personales (Habeas Data).* Diario Oficial No. 48.587.
2. **Dirección de Impuestos y Aduanas Nacionales (DIAN).** *Estatuto Tributario de Colombia — Responsabilidad Código 49 (No responsable de IVA).*
3. **M&L · Seguridad & Telecomunicaciones.** (2026). *Especificación de Requisitos Funcionales y No Funcionales — Plataforma Web M&L (RF-01 al RF-84 / RNF-01 al RNF-31).* Documento de proyecto formativo SENA ADSO Ficha 3234206.
4. **Codd, E. F.** (1970). *A Relational Model of Data for Large Shared Data Banks.* Communications of the ACM, 13(6), 377–387. (Fundamentos de Normalización Relacional 1FN, 2FN y 3FN).
5. **Spring Boot Reference Documentation.** (2024). *Spring Boot 3.2 & Spring Data JPA with MySQL 8.* VMware Tanzu / Broadcom. Recuperado de: https://docs.spring.io/spring-boot/docs/current/reference/html/
6. **Oracle Corporation.** (2024). *MySQL 8.0 Reference Manual — InnoDB Storage Engine and Foreign Key Constraints.* Recuperado de: https://dev.mysql.com/doc/refman/8.0/en/
7. **World Wide Web Consortium (W3C).** (2018). *Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.* Recuperado de: https://www.w3.org/TR/WCAG21/
8. **Servicio Nacional de Aprendizaje (SENA).** *Lineamientos del Programa Tecnólogo en Análisis y Desarrollo de Software (ADSO).* Ficha 3234206.
