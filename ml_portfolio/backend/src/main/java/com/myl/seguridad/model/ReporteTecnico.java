// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Entidad JPA mapeada a la tabla "reportes_tecnicos".
 * Consolida el acta técnica de cierre de una orden de servicio, incluyendo diagnóstico,
 * actividades realizadas, resultados, recomendaciones, firmas digitales y evidencias.
 */
@Entity
@Table(name = "reportes_tecnicos")
public class ReporteTecnico {

    // Llave primaria autoincremental del reporte técnico
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Consecutivo anual único asignado al reporte (ej. "RT-2026-001")
    @Column(nullable = false, unique = true, length = 30)
    private String numero;

    // Orden de servicio que da origen y respaldo al reporte técnico
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "orden_servicio_id", nullable = false)
    private OrdenServicio ordenServicio;

    // Cliente receptor del informe técnico
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Sede o sucursal atendida durante el servicio (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    // Técnico responsable de ejecutar y firmar el reporte
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tecnico_id", nullable = false)
    private Usuario tecnico;

    // Fecha efectiva de ejecución del trabajo técnico
    @Column(name = "fecha_servicio", nullable = false)
    private LocalDate fechaServicio;

    // Tipo o especialidad de la intervención ("Mantenimiento Preventivo", "Instalación CCTV", etc.)
    @Column(name = "tipo_servicio", nullable = false, length = 120)
    private String tipoServicio;

    // Objetivo principal planteado para la visita o soporte
    @Column(nullable = false, columnDefinition = "TEXT")
    private String objetivo;

    // Hallazgos técnicos iniciales detectados al revisar el sistema o red
    @Column(name = "diagnostico_inicial", nullable = false, columnDefinition = "TEXT")
    private String diagnosticoInicial;

    // Relación detallada de procedimientos, configuraciones o reparaciones efectuadas
    @Column(name = "actividades_realizadas", nullable = false, columnDefinition = "TEXT")
    private String actividadesRealizadas;

    // Estado final de entrega y pruebas operativas validadas
    @Column(name = "resultado_final", nullable = false, columnDefinition = "TEXT")
    private String resultadoFinal;

    // Sugerencias preventivas o correctivas entregadas al cliente
    @Column(nullable = false, columnDefinition = "TEXT")
    private String recomendaciones;

    // Fecha sugerida para la próxima revisión preventiva (opcional)
    @Column(name = "fecha_proximo_mantenimiento")
    private LocalDate fechaProximoMantenimiento;

    // Imagen Base64 o URL con la firma digital del técnico
    @Lob
    @Column(name = "firma_tecnico_url", columnDefinition = "LONGTEXT")
    private String firmaTecnicoUrl;

    // Imagen Base64 o URL con la firma de conformidad del cliente
    @Lob
    @Column(name = "firma_cliente_url", columnDefinition = "LONGTEXT")
    private String firmaClienteUrl;

    // Colección 1:N de evidencias fotográficas o enlaces adjuntos al reporte
    @OneToMany(mappedBy = "reporte", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReporteEvidencia> evidencias = new ArrayList<>();

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public OrdenServicio getOrdenServicio() { return ordenServicio; }
    public void setOrdenServicio(OrdenServicio ordenServicio) { this.ordenServicio = ordenServicio; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }

    public Sucursal getSucursal() { return sucursal; }
    public void setSucursal(Sucursal sucursal) { this.sucursal = sucursal; }

    public Usuario getTecnico() { return tecnico; }
    public void setTecnico(Usuario tecnico) { this.tecnico = tecnico; }

    public LocalDate getFechaServicio() { return fechaServicio; }
    public void setFechaServicio(LocalDate fechaServicio) { this.fechaServicio = fechaServicio; }

    public String getTipoServicio() { return tipoServicio; }
    public void setTipoServicio(String tipoServicio) { this.tipoServicio = tipoServicio; }

    public String getObjetivo() { return objetivo; }
    public void setObjetivo(String objetivo) { this.objetivo = objetivo; }

    public String getDiagnosticoInicial() { return diagnosticoInicial; }
    public void setDiagnosticoInicial(String diagnosticoInicial) { this.diagnosticoInicial = diagnosticoInicial; }

    public String getActividadesRealizadas() { return actividadesRealizadas; }
    public void setActividadesRealizadas(String actividadesRealizadas) { this.actividadesRealizadas = actividadesRealizadas; }

    public String getResultadoFinal() { return resultadoFinal; }
    public void setResultadoFinal(String resultadoFinal) { this.resultadoFinal = resultadoFinal; }

    public String getRecomendaciones() { return recomendaciones; }
    public void setRecomendaciones(String recomendaciones) { this.recomendaciones = recomendaciones; }

    public LocalDate getFechaProximoMantenimiento() { return fechaProximoMantenimiento; }
    public void setFechaProximoMantenimiento(LocalDate fechaProximoMantenimiento) { this.fechaProximoMantenimiento = fechaProximoMantenimiento; }

    public String getFirmaTecnicoUrl() { return firmaTecnicoUrl; }
    public void setFirmaTecnicoUrl(String firmaTecnicoUrl) { this.firmaTecnicoUrl = firmaTecnicoUrl; }

    public String getFirmaClienteUrl() { return firmaClienteUrl; }
    public void setFirmaClienteUrl(String firmaClienteUrl) { this.firmaClienteUrl = firmaClienteUrl; }

    public List<ReporteEvidencia> getEvidencias() { return evidencias; }
    public void setEvidencias(List<ReporteEvidencia> evidencias) { this.evidencias = evidencias; }
}
