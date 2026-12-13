// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.time.LocalDate;

/**
 * Entidad JPA mapeada a la tabla "contratos_mantenimiento".
 * Administra los planes periódicos de mantenimiento preventivo pactados con los clientes,
 * permitiendo controlar la fecha de última ejecución y calcular la próxima visita.
 */
@Entity
@Table(name = "contratos_mantenimiento")
public class ContratoMantenimiento {

    // Llave primaria autoincremental del contrato
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Cliente titular del plan de mantenimiento
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Sede o sucursal específica cubierta por el contrato (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    // Frecuencia pactada ("Mensual", "Trimestral", "Semestral", "Anual")
    @Column(nullable = false, length = 30)
    private String periodicidad;

    // Fecha de inicio contractual del mantenimiento preventivo
    @Column(name = "fecha_inicio", nullable = false)
    private LocalDate fechaInicio;

    // Fecha en la que se completó la última visita de mantenimiento
    @Column(name = "fecha_ultima_visita")
    private LocalDate fechaUltimaVisita;

    // Fecha calculada o programada para la siguiente intervención preventiva
    @Column(name = "fecha_proxima_visita", nullable = false)
    private LocalDate fechaProximaVisita;

    // Estado operativo del contrato ("activo", "pausado", "finalizado")
    @Column(nullable = false, length = 30)
    private String estado = "activo";

    // Alcance técnico, equipos incluidos o condiciones del contrato
    @Column(columnDefinition = "TEXT")
    private String detalles;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }

    public Sucursal getSucursal() { return sucursal; }
    public void setSucursal(Sucursal sucursal) { this.sucursal = sucursal; }

    public String getPeriodicidad() { return periodicidad; }
    public void setPeriodicidad(String periodicidad) { this.periodicidad = periodicidad; }

    public LocalDate getFechaInicio() { return fechaInicio; }
    public void setFechaInicio(LocalDate fechaInicio) { this.fechaInicio = fechaInicio; }

    public LocalDate getFechaUltimaVisita() { return fechaUltimaVisita; }
    public void setFechaUltimaVisita(LocalDate fechaUltimaVisita) { this.fechaUltimaVisita = fechaUltimaVisita; }

    public LocalDate getFechaProximaVisita() { return fechaProximaVisita; }
    public void setFechaProximaVisita(LocalDate fechaProximaVisita) { this.fechaProximaVisita = fechaProximaVisita; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getDetalles() { return detalles; }
    public void setDetalles(String detalles) { this.detalles = detalles; }
}
