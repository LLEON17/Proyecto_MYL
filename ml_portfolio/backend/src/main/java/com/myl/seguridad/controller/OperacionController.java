// Paquete de controladores REST del flujo operativo y soporte técnico en campo
package com.myl.seguridad.controller;

// Entidades operativas: órdenes, visitas, equipos/garantías, contratos, reportes y auditoría
import com.myl.seguridad.model.*;
// Repositorios JPA de cada tabla operativa involucrada
import com.myl.seguridad.repository.*;
// Servicio generador de consecutivos anuales automáticos (OS, RT)
import com.myl.seguridad.service.ConsecutivoService;
// Utilidad compartida para validar y convertir datos del JSON sin código repetitivo
import com.myl.seguridad.util.RequestMapperUtils;
// Clases HTTP y transaccionales de Spring Framework
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

/**
 * Controlador REST de la operación técnica en campo:
 * - Órdenes de Servicio (OS-AAAA-NNN) sincronizadas con visitas en calendario
 * - Calendario de Visitas Técnicas y actualización de estados
 * - Inventario de Equipos Instalados y control de Garantías con Proveedor
 * - Contratos recurrentes de mantenimiento preventivo
 * - Actas / Reportes Técnicos oficiales (RT-AAAA-NNN) y evidencias
 * - Bitácora centralizada de Auditoría
 */
@RestController
@RequestMapping("/api")
public class OperacionController {

    // Dependencias de repositorios y servicios inyectadas de manera inmutable
    private final OrdenServicioRepository ordenRepo;
    private final VisitaCalendarioRepository visitaRepo;
    private final EquipoGarantiaRepository equipoRepo;
    private final ContratoMantenimientoRepository contratoRepo;
    private final ReporteTecnicoRepository reporteRepo;
    private final AuditoriaLogRepository auditoriaRepo;
    private final ClienteRepository clienteRepo;
    private final SucursalRepository sucursalRepo;
    private final UsuarioRepository usuarioRepo;
    private final ProveedorRepository proveedorRepo;
    private final ConsecutivoService consecutivoService;

    /**
     * Constructor principal para inyectar todos los repositorios del área operativa.
     */
    public OperacionController(
            OrdenServicioRepository ordenRepo,
            VisitaCalendarioRepository visitaRepo,
            EquipoGarantiaRepository equipoRepo,
            ContratoMantenimientoRepository contratoRepo,
            ReporteTecnicoRepository reporteRepo,
            AuditoriaLogRepository auditoriaRepo,
            ClienteRepository clienteRepo,
            SucursalRepository sucursalRepo,
            UsuarioRepository usuarioRepo,
            ProveedorRepository proveedorRepo,
            ConsecutivoService consecutivoService) {
        this.ordenRepo = ordenRepo;
        this.visitaRepo = visitaRepo;
        this.equipoRepo = equipoRepo;
        this.contratoRepo = contratoRepo;
        this.reporteRepo = reporteRepo;
        this.auditoriaRepo = auditoriaRepo;
        this.clienteRepo = clienteRepo;
        this.sucursalRepo = sucursalRepo;
        this.usuarioRepo = usuarioRepo;
        this.proveedorRepo = proveedorRepo;
        this.consecutivoService = consecutivoService;
    }

    // ==================== ÓRDENES DE SERVICIO ====================

    /**
     * GET /api/ordenes: lista órdenes generales o filtradas por técnico específico (RF-64).
     *
     * @param tecnicoId Parámetro opcional para filtrar órdenes asignadas a un técnico.
     * @return Lista ordenada de órdenes de servicio.
     */
    @GetMapping("/ordenes")
    @Transactional(readOnly = true)
    public List<OrdenServicio> listarOrdenes(@RequestParam(required = false) Long tecnicoId) {
        if (tecnicoId != null) {
            return ordenRepo.findByTecnicoIdOrderByIdDesc(tecnicoId);
        }
        return ordenRepo.findAllByOrderByIdDesc();
    }

    /**
     * PATCH /api/ordenes/{id}/estado: cambia el estado de una orden y sincroniza directamente
     * sus visitas vinculadas usando consulta indexada findByOrdenServicioId en MySQL.
     *
     * @param id Identificador único de la orden.
     * @param body JSON con el nuevo "estado" (Programada, En curso, Hecha, Cancelada).
     * @return Orden actualizada o HTTP 404 si no existe.
     */
    @PatchMapping("/ordenes/{id}/estado")
    @Transactional
    public ResponseEntity<OrdenServicio> cambiarEstadoOrden(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ordenRepo.findById(id).map(ord -> {
            String nuevoEstado = (body != null && body.get("estado") != null) ? body.get("estado") : ord.getEstado();
            ord.setEstado(nuevoEstado);
            OrdenServicio guardada = ordenRepo.save(ord);

            // Consulta directamente por llave foránea en MySQL en lugar de escanear toda la tabla
            visitaRepo.findByOrdenServicioId(id).forEach(visita -> {
                visita.setEstado(nuevoEstado);
                visitaRepo.save(visita);
            });
            return ResponseEntity.ok(guardada);
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * POST /api/ordenes: crea una orden de servicio con consecutivo OS-AAAA-NNN
     * y agenda automáticamente la visita correspondiente en el calendario semanal.
     *
     * @param body JSON enviado desde el modal + Nueva Orden de Servicio.
     * @return Orden creada y almacenada en MySQL.
     */
    @PostMapping("/ordenes")
    @Transactional
    public ResponseEntity<OrdenServicio> crearOrdenServicio(@RequestBody Map<String, Object> body) {
        Long clienteId = RequestMapperUtils.requireId(body, "clienteId", "Cliente");
        Long tecnicoId = RequestMapperUtils.requireId(body, "tecnicoId", "Técnico responsable");

        Cliente cli = clienteRepo.findById(clienteId)
                .orElseThrow(() -> new NoSuchElementException("Cliente no encontrado con ID " + clienteId));
        Usuario tec = usuarioRepo.findById(tecnicoId)
                .orElseThrow(() -> new NoSuchElementException("Técnico no encontrado con ID " + tecnicoId));

        // Construye la entidad OrdenServicio asignando consecutivo anual oficial
        OrdenServicio os = new OrdenServicio();
        os.setNumero(consecutivoService.generarSiguiente("ORDEN_SERVICIO", "OS"));
        os.setCliente(cli);

        Long sucursalId = RequestMapperUtils.parseOptionalId(body.get("sucursalId"));
        if (sucursalId != null) {
            os.setSucursal(sucursalRepo.findById(sucursalId).orElse(null));
        }

        os.setTecnico(tec);
        os.setLineaServicio(RequestMapperUtils.getText(body, "lineaServicio", "SRV-04 · Seguridad electrónica"));
        os.setModalidad(RequestMapperUtils.getText(body, "modalidad", "Visita única"));
        os.setFechaProgramada(RequestMapperUtils.parseDate(body.get("fechaProgramada"), LocalDate.now()));
        os.setHoraProgramada(RequestMapperUtils.parseTime(body.get("horaProgramada"), LocalTime.of(9, 0)));
        os.setPrioridad(RequestMapperUtils.getText(body, "prioridad", "Media"));
        os.setEstado(RequestMapperUtils.getText(body, "estado", "Programada"));
        os.setDescripcionTrabajo(RequestMapperUtils.getText(body, "descripcionTrabajo", "Servicio técnico programado."));

        OrdenServicio guardada = ordenRepo.save(os);

        // Crea la visita técnica espejo en visitas_calendario para que aparezca en el calendario de inmediato
        VisitaCalendario visita = new VisitaCalendario();
        visita.setOrdenServicio(guardada);
        visita.setCliente(cli);
        visita.setSucursal(guardada.getSucursal());
        visita.setTecnico(tec);
        visita.setTitulo(RequestMapperUtils.truncate(guardada.getNumero() + " · " + cli.getRazonSocial(), 180));
        visita.setFecha(guardada.getFechaProgramada());
        visita.setHoraInicio(guardada.getHoraProgramada());
        visita.setEstado(guardada.getEstado());
        visita.setNotas(guardada.getDescripcionTrabajo());
        visitaRepo.save(visita);

        return ResponseEntity.ok(guardada);
    }

    // ==================== CALENDARIO DE VISITAS ====================

    /**
     * GET /api/visitas: obtiene la agenda completa ordenada cronológicamente.
     *
     * @return Lista de visitas técnicas programadas.
     */
    @GetMapping("/visitas")
    @Transactional(readOnly = true)
    public List<VisitaCalendario> listarVisitas() {
        return visitaRepo.findAllByOrderByFechaAscHoraInicioAsc();
    }

    /**
     * POST /api/visitas: agenda una visita directa en el calendario (diagnóstico, soporte o ligada a orden).
     *
     * @param body JSON enviado desde #form-agendar-visita.
     * @return Visita guardada en MySQL.
     */
    @PostMapping("/visitas")
    @Transactional
    public ResponseEntity<VisitaCalendario> agendarVisita(@RequestBody Map<String, Object> body) {
        Long clienteId = RequestMapperUtils.requireId(body, "clienteId", "Cliente");
        Long tecnicoId = RequestMapperUtils.requireId(body, "tecnicoId", "Técnico");

        Cliente cli = clienteRepo.findById(clienteId)
                .orElseThrow(() -> new NoSuchElementException("Cliente no encontrado con ID " + clienteId));
        Usuario tec = usuarioRepo.findById(tecnicoId)
                .orElseThrow(() -> new NoSuchElementException("Técnico no encontrado con ID " + tecnicoId));

        VisitaCalendario v = new VisitaCalendario();
        v.setCliente(cli);

        Long sucursalId = RequestMapperUtils.parseOptionalId(body.get("sucursalId"));
        if (sucursalId != null) {
            v.setSucursal(sucursalRepo.findById(sucursalId).orElse(null));
        }

        Long ordenId = RequestMapperUtils.parseOptionalId(body.get("ordenServicioId"));
        if (ordenId != null) {
            v.setOrdenServicio(ordenRepo.findById(ordenId).orElse(null));
        }

        v.setTecnico(tec);
        v.setTitulo(RequestMapperUtils.truncate(RequestMapperUtils.getText(body, "titulo", "Visita Técnica · " + cli.getRazonSocial()), 180));
        v.setFecha(RequestMapperUtils.parseDate(body.get("fecha"), LocalDate.now()));
        v.setHoraInicio(RequestMapperUtils.parseTime(body.get("horaInicio"), LocalTime.of(10, 0)));

        if (body.get("horaFin") != null && !body.get("horaFin").toString().isBlank()) {
            v.setHoraFin(RequestMapperUtils.parseTime(body.get("horaFin"), null));
        }
        v.setEstado(RequestMapperUtils.getText(body, "estado", "Programada"));
        v.setNotas(RequestMapperUtils.getText(body, "notas", ""));

        return ResponseEntity.ok(visitaRepo.save(v));
    }

    /**
     * PATCH /api/visitas/{id}/estado: actualiza el estado de la visita y si está ligada a una orden
     * propaga el estado hacia ordenes_servicio.
     *
     * @param id Identificador de la visita.
     * @param body JSON con el nuevo "estado".
     * @return Visita actualizada o HTTP 404.
     */
    @PatchMapping("/visitas/{id}/estado")
    @Transactional
    public ResponseEntity<VisitaCalendario> cambiarEstadoVisita(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return visitaRepo.findById(id).map(v -> {
            String nuevoEstado = (body != null && body.get("estado") != null) ? body.get("estado") : v.getEstado();
            v.setEstado(nuevoEstado);
            // Sincroniza bidireccionalmente el estado con la orden asociada
            if (v.getOrdenServicio() != null) {
                v.getOrdenServicio().setEstado(nuevoEstado);
                ordenRepo.save(v.getOrdenServicio());
            }
            return ResponseEntity.ok(visitaRepo.save(v));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ==================== EQUIPOS & GARANTÍAS CON PROVEEDOR ====================

    /**
     * GET /api/equipos-garantias: lista equipos instalados junto con su proveedor de garantía.
     *
     * @return Lista de registros EquipoGarantia.
     */
    @GetMapping("/equipos-garantias")
    @Transactional(readOnly = true)
    public List<EquipoGarantia> listarEquiposGarantias() {
        return equipoRepo.findAll();
    }

    /**
     * POST /api/equipos-garantias: registra un equipo instalado vinculando cliente y proveedor
     * para reclamos de garantía (Punto 3), calculando automáticamente fecha de vencimiento.
     *
     * @param body JSON enviado desde #form-nuevo-equipo.
     * @return Equipo y garantía guardados en MySQL.
     */
    @PostMapping("/equipos-garantias")
    @Transactional
    public ResponseEntity<EquipoGarantia> registrarEquipo(@RequestBody Map<String, Object> body) {
        Long clienteId = RequestMapperUtils.requireId(body, "clienteId", "Cliente");
        Long proveedorId = RequestMapperUtils.requireId(body, "proveedorId", "Proveedor de garantía");

        Cliente cli = clienteRepo.findById(clienteId)
                .orElseThrow(() -> new NoSuchElementException("Cliente no encontrado con ID " + clienteId));
        Proveedor prov = proveedorRepo.findById(proveedorId)
                .orElseThrow(() -> new NoSuchElementException("Proveedor no encontrado con ID " + proveedorId));

        EquipoGarantia eq = new EquipoGarantia();
        eq.setCliente(cli);

        Long sucursalId = RequestMapperUtils.parseOptionalId(body.get("sucursalId"));
        if (sucursalId != null) {
            eq.setSucursal(sucursalRepo.findById(sucursalId).orElse(null));
        }

        eq.setProveedor(prov);
        eq.setModelo(RequestMapperUtils.truncate(RequestMapperUtils.getText(body, "modelo", "Equipo Instalado"), 160));
        eq.setNumeroSerial(RequestMapperUtils.truncate(RequestMapperUtils.getText(body, "numeroSerial", "S/N").toUpperCase(), 100));

        LocalDate fechaInst = RequestMapperUtils.parseDate(body.get("fechaInstalacion"), LocalDate.now());
        int meses = RequestMapperUtils.parseInt(body.get("garantiaMeses"), 12);

        eq.setFechaInstalacion(fechaInst);
        eq.setGarantiaMeses(meses);
        // Calcula fecha exacta de vencimiento sumando los meses de cobertura
        eq.setFechaVenceGarantia(fechaInst.plusMonths(meses));
        eq.setEstado("Vigente");
        eq.setCondicionesGarantia(RequestMapperUtils.getText(body, "condicionesGarantia", "Garantía comercial estándar."));

        return ResponseEntity.ok(equipoRepo.save(eq));
    }

    // ==================== CONTRATOS DE MANTENIMIENTO ====================

    /**
     * GET /api/contratos: lista los contratos de mantenimiento preventivo periódico.
     *
     * @return Lista de contratos activos o históricos.
     */
    @GetMapping("/contratos")
    @Transactional(readOnly = true)
    public List<ContratoMantenimiento> listarContratos() {
        return contratoRepo.findAll();
    }

    /**
     * POST /api/contratos/{id}/registrar-visita: marca la visita de hoy y recalcula
     * la próxima fecha según la periodicidad del contrato (30 días mensual / 90 días trimestral).
     *
     * @param id Identificador del contrato.
     * @return Contrato actualizado o HTTP 404.
     */
    @PostMapping("/contratos/{id}/registrar-visita")
    @Transactional
    public ResponseEntity<ContratoMantenimiento> registrarVisitaContrato(@PathVariable Long id) {
        return contratoRepo.findById(id).map(cnt -> {
            LocalDate hoy = LocalDate.now();
            cnt.setFechaUltimaVisita(hoy);
            int dias = "mensual".equalsIgnoreCase(cnt.getPeriodicidad()) ? 30 : 90;
            cnt.setFechaProximaVisita(hoy.plusDays(dias));
            return ResponseEntity.ok(contratoRepo.save(cnt));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ==================== REPORTES TÉCNICOS Y EVIDENCIAS ====================

    /**
     * GET /api/reportes: lista actas técnicas generales o filtradas por técnico (RF-64).
     *
     * @param tecnicoId Parámetro opcional de filtro por técnico.
     * @return Lista de reportes ordenados de más reciente a más antiguo.
     */
    @GetMapping("/reportes")
    @Transactional(readOnly = true)
    public List<ReporteTecnico> listarReportes(@RequestParam(required = false) Long tecnicoId) {
        if (tecnicoId != null) {
            return reporteRepo.findByTecnicoIdOrderByIdDesc(tecnicoId);
        }
        return reporteRepo.findAllByOrderByIdDesc();
    }

    /**
     * POST /api/reportes: genera un acta técnica oficial RT-AAAA-NNN ligada a una orden,
     * adjunta evidencia en video opcional y cierra la orden asociada en estado "Hecha".
     *
     * @param body JSON enviado desde #form-nuevo-reporte.
     * @return Acta técnica guardada en MySQL.
     */
    @PostMapping("/reportes")
    @Transactional
    public ResponseEntity<ReporteTecnico> crearReporte(@RequestBody Map<String, Object> body) {
        Long ordenId = RequestMapperUtils.requireId(body, "ordenServicioId", "Orden de servicio");
        OrdenServicio orden = ordenRepo.findById(ordenId)
                .orElseThrow(() -> new NoSuchElementException("Orden de servicio no encontrada con ID " + ordenId));

        Long tecnicoId = RequestMapperUtils.parseOptionalId(body.get("tecnicoId"));
        Usuario tec = (tecnicoId != null)
                ? usuarioRepo.findById(tecnicoId).orElse(orden.getTecnico())
                : orden.getTecnico();

        // Construye el informe técnico heredando cliente y sucursal desde la orden ejecutada
        ReporteTecnico reporte = new ReporteTecnico();
        reporte.setNumero(consecutivoService.generarSiguiente("REPORTE_TECNICO", "RT"));
        reporte.setOrdenServicio(orden);
        reporte.setCliente(orden.getCliente());
        reporte.setSucursal(orden.getSucursal());
        reporte.setTecnico(tec);

        LocalDate fechaServicio = RequestMapperUtils.parseDate(body.get("fechaServicio"), LocalDate.now());
        reporte.setFechaServicio(fechaServicio);
        reporte.setTipoServicio(RequestMapperUtils.getText(body, "tipoServicio", orden.getLineaServicio()));
        reporte.setObjetivo(RequestMapperUtils.getText(body, "objetivo", ""));
        reporte.setDiagnosticoInicial(RequestMapperUtils.getText(body, "diagnosticoInicial", ""));
        reporte.setActividadesRealizadas(RequestMapperUtils.getText(body, "actividadesRealizadas", ""));
        reporte.setResultadoFinal(RequestMapperUtils.getText(body, "resultadoFinal", ""));
        reporte.setRecomendaciones(RequestMapperUtils.getText(body, "recomendaciones", ""));
        // Sugiere automáticamente seguimiento preventivo a 90 días
        reporte.setFechaProximoMantenimiento(fechaServicio.plusDays(90));

        if (body.get("firmaTecnicoUrl") != null) {
            reporte.setFirmaTecnicoUrl(body.get("firmaTecnicoUrl").toString());
        }

        // Si el técnico adjuntó enlace de video probatorio, crea el registro hijo en reporte_evidencias
        String enlaceVideo = RequestMapperUtils.getText(body, "enlaceVideo", "");
        if (!enlaceVideo.isEmpty()) {
            ReporteEvidencia ev = new ReporteEvidencia();
            ev.setReporte(reporte);
            ev.setTipoEvidencia("VIDEO");
            ev.setDescripcion("Video de verificación técnica");
            ev.setUrlRecurso(enlaceVideo);
            reporte.getEvidencias().add(ev);
        }

        // Cierra automáticamente la orden de servicio como ejecutada ("Hecha")
        orden.setEstado("Hecha");
        ordenRepo.save(orden);

        return ResponseEntity.ok(reporteRepo.save(reporte));
    }

    // ==================== BITÁCORA DE AUDITORÍA ====================

    /**
     * GET /api/auditoria: lista los eventos de auditoría más recientes del sistema.
     *
     * @return Lista cronológica descendente de registros de auditoría.
     */
    @GetMapping("/auditoria")
    @Transactional(readOnly = true)
    public List<AuditoriaLog> listarAuditoria() {
        return auditoriaRepo.findAllByOrderByIdDesc();
    }

    /**
     * POST /api/auditoria: registra una nueva acción ejecutada desde el portal operativo.
     *
     * @param body JSON con usuarioNombre, accion, modulo y detalle.
     * @return Evento de auditoría persistido en MySQL.
     */
    @PostMapping("/auditoria")
    @Transactional
    public AuditoriaLog registrarAuditoria(@RequestBody Map<String, Object> body) {
        AuditoriaLog log = new AuditoriaLog();
        log.setUsuarioNombre(RequestMapperUtils.truncate(RequestMapperUtils.getText(body, "usuarioNombre", "Sistema"), 150));
        log.setAccion(RequestMapperUtils.truncate(RequestMapperUtils.getText(body, "accion", "Acción"), 120));
        log.setModulo(RequestMapperUtils.truncate(RequestMapperUtils.getText(body, "modulo", "Operación"), 80));
        log.setDetalle(RequestMapperUtils.getText(body, "detalle", ""));
        return auditoriaRepo.save(log);
    }
}
