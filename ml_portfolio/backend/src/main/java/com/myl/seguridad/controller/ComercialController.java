// Paquete de controladores REST del dominio comercial y atención al cliente
package com.myl.seguridad.controller;

// Entidades comerciales (Cotización, Detalle, Cuenta de Cobro, Pago, Solicitud Web)
import com.myl.seguridad.model.*;
// Repositorios JPA asociados al flujo comercial
import com.myl.seguridad.repository.*;
// Servicio de consecutivos anuales automáticos con reinicio en enero a 001
import com.myl.seguridad.service.ConsecutivoService;
// Utilidades compartidas de validación y extracción segura de parámetros
import com.myl.seguridad.util.RequestMapperUtils;
// Anotaciones HTTP y transaccionales de Spring Boot
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

/**
 * Controlador REST del flujo comercial completo:
 * - Previsualización de consecutivos anuales (ML, CC, OS, RT)
 * - Generación y edición de Cotizaciones formales en estado Borrador/Enviada
 * - Gestión de Cuentas de Cobro y registro de Abonos parciales o totales
 * - Recepción y seguimiento de Solicitudes CRM enviadas desde index.html
 */
@RestController
@RequestMapping("/api")
public class ComercialController {

    // Repositorios y servicio inyectados por constructor
    private final CotizacionRepository cotizacionRepo;
    private final CuentaCobroRepository cuentaCobroRepo;
    private final ClienteRepository clienteRepo;
    private final SucursalRepository sucursalRepo;
    private final MedioPagoRepository medioPagoRepo;
    private final SolicitudCrmRepository solicitudRepo;
    private final ConsecutivoService consecutivoService;

    /**
     * Constructor principal con todas las dependencias del módulo comercial.
     *
     * @param cotizacionRepo Repositorio de cotizaciones.
     * @param cuentaCobroRepo Repositorio de cuentas de cobro.
     * @param clienteRepo Repositorio de clientes.
     * @param sucursalRepo Repositorio de sedes/sucursales.
     * @param medioPagoRepo Repositorio de medios de pago.
     * @param solicitudRepo Repositorio de solicitudes públicas CRM.
     * @param consecutivoService Servicio generador de consecutivos anuales.
     */
    public ComercialController(
            CotizacionRepository cotizacionRepo,
            CuentaCobroRepository cuentaCobroRepo,
            ClienteRepository clienteRepo,
            SucursalRepository sucursalRepo,
            MedioPagoRepository medioPagoRepo,
            SolicitudCrmRepository solicitudRepo,
            ConsecutivoService consecutivoService) {
        this.cotizacionRepo = cotizacionRepo;
        this.cuentaCobroRepo = cuentaCobroRepo;
        this.clienteRepo = clienteRepo;
        this.sucursalRepo = sucursalRepo;
        this.medioPagoRepo = medioPagoRepo;
        this.solicitudRepo = solicitudRepo;
        this.consecutivoService = consecutivoService;
    }

    // ==================== CONSECUTIVOS ANUALES ====================

    /**
     * GET /api/consecutivos/preview: calcula en tiempo real los próximos números sin consumirlos.
     *
     * @return Mapa con los 4 consecutivos sugeridos para el año calendario vigente.
     */
    @GetMapping("/consecutivos/preview")
    @Transactional(readOnly = true)
    public Map<String, String> previsualizarConsecutivos() {
        return Map.of(
                "COTIZACION", consecutivoService.previsualizarSiguiente("COTIZACION", "ML"),
                "CUENTA_COBRO", consecutivoService.previsualizarSiguiente("CUENTA_COBRO", "CC"),
                "ORDEN_SERVICIO", consecutivoService.previsualizarSiguiente("ORDEN_SERVICIO", "OS"),
                "REPORTE_TECNICO", consecutivoService.previsualizarSiguiente("REPORTE_TECNICO", "RT")
        );
    }

    // ==================== MÓDULO DE COTIZACIONES ====================

    /**
     * GET /api/cotizaciones: lista las cotizaciones de la más reciente a la más antigua.
     *
     * @return Lista de cotizaciones con sus líneas de detalle.
     */
    @GetMapping("/cotizaciones")
    @Transactional(readOnly = true)
    public List<Cotizacion> listarCotizaciones() {
        return cotizacionRepo.findAllByOrderByIdDesc();
    }

    /**
     * POST /api/cotizaciones: crea una nueva cotización asignando consecutivo ML-AAAA-NNN
     * e inmutando una foto histórica (snapshot) del nombre y NIT del cliente.
     *
     * @param cotizacion Objeto Cotizacion deserializado desde JSON.
     * @return Cotización persistida con su número oficial y sus líneas hijas.
     */
    @PostMapping("/cotizaciones")
    @Transactional
    public ResponseEntity<Cotizacion> crearCotizacion(@RequestBody Cotizacion cotizacion) {
        // Verifica que el cliente exista en la base de datos antes de crear el documento
        if (cotizacion.getCliente() == null || cotizacion.getCliente().getId() == null) {
            throw new IllegalArgumentException("Debe seleccionar un cliente válido para generar la cotización.");
        }
        Cliente cli = clienteRepo.findById(cotizacion.getCliente().getId())
                .orElseThrow(() -> new NoSuchElementException("Cliente no encontrado en MySQL."));

        // Asigna cliente y copia snapshot histórico para evitar que ediciones futuras alteren documentos emitidos
        cotizacion.setCliente(cli);
        cotizacion.setSnapshotClienteNombre(cli.getRazonSocial());
        cotizacion.setSnapshotClienteNit(cli.getNitCedula());

        // Resuelve sucursal específica o usa texto por defecto
        if (cotizacion.getSucursal() != null && cotizacion.getSucursal().getId() != null) {
            Sucursal sed = sucursalRepo.findById(cotizacion.getSucursal().getId()).orElse(null);
            cotizacion.setSucursal(sed);
            if (sed != null) {
                cotizacion.setSnapshotSedeNombre(sed.getNombreSede());
            }
        }
        if (cotizacion.getSnapshotSedeNombre() == null || cotizacion.getSnapshotSedeNombre().isBlank()) {
            cotizacion.setSnapshotSedeNombre("Sede Principal");
        }

        // Genera y confirma el consecutivo anual oficial (ej. ML-2026-028 o ML-2027-001)
        cotizacion.setNumero(consecutivoService.generarSiguiente("COTIZACION", "ML"));

        // Enlaza bidireccionalmente cada ítem hijo con la cotización padre limpiando IDs previos
        if (cotizacion.getItems() != null) {
            cotizacion.getItems().forEach(det -> {
                det.setId(null);
                det.setCotizacion(cotizacion);
            });
        }

        return ResponseEntity.ok(cotizacionRepo.save(cotizacion));
    }

    /**
     * PUT /api/cotizaciones/{id}: actualiza una cotización siempre que NO esté Aprobada (RF-40).
     * Permite editar cotizaciones en estado "Borrador" o "Enviada".
     *
     * @param id Identificador único de la cotización.
     * @param req Cambios recibidos del modal de edición.
     * @return Cotización actualizada, error 400 si ya fue aprobada o 404 si no existe.
     */
    @PutMapping("/cotizaciones/{id}")
    @Transactional
    public ResponseEntity<?> actualizarCotizacion(@PathVariable Long id, @RequestBody Cotizacion req) {
        return cotizacionRepo.findById(id).map(existing -> {
            // Regla de negocio RF-40: protege cotizaciones ya aprobadas por el cliente
            if ("Aprobada".equalsIgnoreCase(existing.getEstado())) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Una cotización aprobada no puede editarse directamente (RF-40)."));
            }

            // Actualiza fechas, estado, descuentos, totales e información comercial
            existing.setEstado(req.getEstado());
            existing.setFechaEmision(req.getFechaEmision());
            existing.setFechaVencimiento(req.getFechaVencimiento());
            existing.setValidezDias(req.getValidezDias());
            existing.setDescuentoTipo(req.getDescuentoTipo());
            existing.setDescuentoValor(req.getDescuentoValor());
            existing.setSubtotal(req.getSubtotal());
            existing.setDescuentoMonto(req.getDescuentoMonto());
            existing.setTotalNeto(req.getTotalNeto());
            existing.setObservaciones(req.getObservaciones());

            // Reemplaza las líneas de detalle aprovechando orphanRemoval=true en JPA
            existing.getItems().clear();
            if (req.getItems() != null) {
                req.getItems().forEach(det -> {
                    det.setId(null);
                    det.setCotizacion(existing);
                    existing.getItems().add(det);
                });
            }

            return ResponseEntity.ok(cotizacionRepo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ==================== CUENTAS DE COBRO Y ABONOS ====================

    /**
     * GET /api/cuentas-cobro: lista todas las cuentas de cobro con su historial de pagos.
     *
     * @return Lista ordenada descendentemente por ID.
     */
    @GetMapping("/cuentas-cobro")
    @Transactional(readOnly = true)
    public List<CuentaCobro> listarCuentasCobro() {
        return cuentaCobroRepo.findAllByOrderByIdDesc();
    }

    /**
     * POST /api/cuentas-cobro: crea una cuenta de cobro nueva (directa o derivada de cotización)
     * asignándole consecutivo anual CC-AAAA-NNN.
     *
     * @param cc Objeto CuentaCobro enviado desde JSON.
     * @return Cuenta de cobro almacenada en MySQL.
     */
    @PostMapping("/cuentas-cobro")
    @Transactional
    public ResponseEntity<CuentaCobro> crearCuentaCobro(@RequestBody CuentaCobro cc) {
        if (cc.getCliente() == null || cc.getCliente().getId() == null) {
            throw new IllegalArgumentException("Debe seleccionar un cliente válido para la cuenta de cobro.");
        }
        Cliente cli = clienteRepo.findById(cc.getCliente().getId())
                .orElseThrow(() -> new NoSuchElementException("Cliente no encontrado en MySQL."));

        cc.setCliente(cli);
        cc.setSnapshotClienteNombre(cli.getRazonSocial());
        cc.setSnapshotClienteNit(cli.getNitCedula());

        // Enlaza sucursal opcional si existe en MySQL
        if (cc.getSucursal() != null && cc.getSucursal().getId() != null) {
            Sucursal sed = sucursalRepo.findById(cc.getSucursal().getId()).orElse(null);
            cc.setSucursal(sed);
            if (sed != null) {
                cc.setSnapshotSedeNombre(sed.getNombreSede());
            }
        }
        // Enlaza cotización de origen si se generó desde una oferta aprobada
        if (cc.getCotizacion() != null && cc.getCotizacion().getId() != null) {
            cc.setCotizacion(cotizacionRepo.findById(cc.getCotizacion().getId()).orElse(null));
        }
        if (cc.getSnapshotSedeNombre() == null || cc.getSnapshotSedeNombre().isBlank()) {
            cc.setSnapshotSedeNombre("Sede Principal");
        }

        // Genera el consecutivo oficial CC-AAAA-NNN y asegura saldo inicial consistente
        cc.setNumero(consecutivoService.generarSiguiente("CUENTA_COBRO", "CC"));
        if (cc.getValorTotal() == null) {
            cc.setValorTotal(BigDecimal.ZERO);
        }
        if (cc.getSaldoPendiente() == null) {
            cc.setSaldoPendiente(cc.getValorTotal());
        }
        return ResponseEntity.ok(cuentaCobroRepo.save(cc));
    }

    /**
     * PUT /api/cuentas-cobro/{id}: edita los datos de una cuenta de cobro y recalcula su saldo pendiente
     * descontando los abonos ya registrados previamente.
     *
     * @param id ID de la cuenta de cobro.
     * @param req Datos editados en el modal.
     * @return Cuenta actualizada o HTTP 404.
     */
    @PutMapping("/cuentas-cobro/{id}")
    @Transactional
    public ResponseEntity<?> actualizarCuentaCobro(@PathVariable Long id, @RequestBody CuentaCobro req) {
        return cuentaCobroRepo.findById(id).map(cc -> {
            BigDecimal valorNuevo = req.getValorTotal() != null ? req.getValorTotal() : cc.getValorTotal();
            cc.setConceptoGeneral(req.getConceptoGeneral());
            cc.setFechaEmision(req.getFechaEmision());
            cc.setFechaVencimiento(req.getFechaVencimiento());
            cc.setValorTotal(valorNuevo);

            // Suma los abonos históricos ya ingresados para calcular el nuevo saldo real
            BigDecimal totalPagado = cc.getPagos().stream()
                    .map(PagoAbono::getValor)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal nuevoSaldo = valorNuevo.subtract(totalPagado).max(BigDecimal.ZERO);
            cc.setSaldoPendiente(nuevoSaldo);

            // Si se marca como Anulada conserva el motivo; de lo contrario deduce estado financiero automático
            if ("Anulada".equalsIgnoreCase(req.getEstado())) {
                cc.setEstado("Anulada");
                cc.setMotivoAnulacion(req.getMotivoAnulacion());
            } else {
                cc.setEstado(nuevoSaldo.compareTo(BigDecimal.ZERO) == 0
                        ? "Pagada"
                        : (totalPagado.compareTo(BigDecimal.ZERO) > 0 ? "Pagada parcialmente" : "Pendiente"));
            }
            return ResponseEntity.ok(cuentaCobroRepo.save(cc));
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * POST /api/cuentas-cobro/{id}/pagos: registra un abono o pago total validando que no exceda
     * el saldo pendiente actual (RF-52) y buscando el medio de pago directamente en MySQL.
     *
     * @param id ID de la cuenta de cobro abonada.
     * @param body JSON con valor, fechaPago, medioPagoId/medioNombre y numeroReferencia.
     * @return Cuenta de cobro actualizada con el abono agregado o HTTP 400 si el valor es inválido.
     */
    @PostMapping("/cuentas-cobro/{id}/pagos")
    @Transactional
    public ResponseEntity<?> registrarPago(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return cuentaCobroRepo.findById(id).map(cc -> {
            BigDecimal valor = RequestMapperUtils.parseBigDecimal(body.get("valor"), BigDecimal.ZERO);
            // Impide pagos negativos, cero o superiores al saldo pendiente (RF-52)
            if (valor.compareTo(BigDecimal.ZERO) <= 0 || valor.compareTo(cc.getSaldoPendiente()) > 0) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "El valor del abono debe ser mayor a 0 y no superar el saldo pendiente."));
            }

            // Busca el medio de pago por ID, o por nombre en índice SQL, creándolo solo si es nuevo
            MedioPago medio = null;
            Long medioId = RequestMapperUtils.parseOptionalId(body.get("medioPagoId"));
            if (medioId != null) {
                medio = medioPagoRepo.findById(medioId).orElse(null);
            }
            String medioNombre = RequestMapperUtils.getText(body, "medioNombre", "");
            if (medio == null && !medioNombre.isEmpty()) {
                medio = medioPagoRepo.findByNombreIgnoreCase(medioNombre)
                        .orElseGet(() -> {
                            MedioPago nuevo = new MedioPago();
                            nuevo.setNombre(RequestMapperUtils.truncate(medioNombre, 100));
                            nuevo.setEntidad(RequestMapperUtils.truncate(medioNombre, 100));
                            nuevo.setActivo(true);
                            return medioPagoRepo.save(nuevo);
                        });
            }
            if (medio == null) {
                medio = medioPagoRepo.findAll().stream().findFirst()
                        .orElseThrow(() -> new NoSuchElementException("No hay medios de pago configurados en MySQL."));
            }

            // Construye el registro hijo PagoAbono y actualiza el saldo restante de la cuenta
            PagoAbono pago = new PagoAbono();
            pago.setCuentaCobro(cc);
            pago.setMedioPago(medio);
            pago.setValor(valor);
            pago.setFechaPago(RequestMapperUtils.parseDate(body.get("fechaPago"), LocalDate.now()));
            pago.setNumeroReferencia(RequestMapperUtils.truncate(RequestMapperUtils.getText(body, "numeroReferencia", "Sin ref"), 100));
            cc.getPagos().add(pago);

            BigDecimal nuevoSaldo = cc.getSaldoPendiente().subtract(valor);
            cc.setSaldoPendiente(nuevoSaldo);
            cc.setEstado(nuevoSaldo.compareTo(BigDecimal.ZERO) == 0 ? "Pagada" : "Pagada parcialmente");

            return ResponseEntity.ok(cuentaCobroRepo.save(cc));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ==================== SOLICITUDES WEB CRM ====================

    /**
     * GET /api/solicitudes: retorna las solicitudes enviadas desde el formulario de index.html.
     *
     * @return Lista de solicitudes ordenadas de la más nueva a la más antigua.
     */
    @GetMapping("/solicitudes")
    @Transactional(readOnly = true)
    public List<SolicitudCrm> listarSolicitudes() {
        return solicitudRepo.findAllByOrderByIdDesc();
    }

    /**
     * POST /api/solicitudes: almacena una nueva consulta comercial enviada por un visitante web.
     *
     * @param sol Datos de contacto, servicio de interés, mensaje y autorización Ley 1581.
     * @return Solicitud guardada en MySQL.
     */
    @PostMapping("/solicitudes")
    @Transactional
    public SolicitudCrm registrarSolicitudPublica(@RequestBody SolicitudCrm sol) {
        return solicitudRepo.save(sol);
    }

    /**
     * PATCH /api/solicitudes/{id}/estado: actualiza el estado comercial (Nueva, En revisión, Cotizada)
     * y las notas de seguimiento interno del CRM.
     *
     * @param id Identificador de la solicitud CRM.
     * @param body JSON con nuevo "estado" y/o "notasSeguimiento".
     * @return Solicitud actualizada o HTTP 404.
     */
    @PatchMapping("/solicitudes/{id}/estado")
    @Transactional
    public ResponseEntity<SolicitudCrm> cambiarEstadoSolicitud(
            @PathVariable Long id, @RequestBody Map<String, String> body) {
        return solicitudRepo.findById(id).map(s -> {
            if (body != null && body.containsKey("estado")) {
                s.setEstado(body.get("estado"));
            }
            if (body != null && body.containsKey("notasSeguimiento")) {
                s.setNotasSeguimiento(body.get("notasSeguimiento"));
            }
            return ResponseEntity.ok(solicitudRepo.save(s));
        }).orElse(ResponseEntity.notFound().build());
    }
}
