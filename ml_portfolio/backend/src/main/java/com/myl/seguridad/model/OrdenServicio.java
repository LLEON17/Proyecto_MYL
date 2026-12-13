// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Entidad JPA mapeada a la tabla "ordenes_servicio".
 * Gestiona las órdenes técnicas asignadas a un técnico especialista para atender
 * instalaciones, mantenimientos o soportes programados en una fecha y hora específica.
 */
@Entity
@Table(name = "ordenes_servicio")
public class OrdenServicio {

    // Llave primaria autoincremental de la orden de servicio
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Consecutivo único anual asignado (ej. "OS-2026-001")
    @Column(nullable = false, unique = true, length = 30)
    private String numero;

    // Cotización aprobada de la cual se deriva la orden (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cotizacion_id")
    private Cotizacion cotizacion;

    // Cliente beneficiario de la intervención técnica
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Sede o sucursal específica donde se ejecuta el servicio (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    // Usuario técnico responsable de ejecutar la orden en campo o remoto
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tecnico_id", nullable = false)
    private Usuario tecnico;

    // Línea de servicio principal ("CCTV", "Redes", "Mantenimiento PC", "Desarrollo Web")
    @Column(name = "linea_servicio", nullable = false, length = 120)
    private String lineaServicio;

    // Modalidad de ejecución ("Presencial en sitio", "Soporte remoto", "Laboratorio")
    @Column(nullable = false, length = 60)
    private String modalidad;

    // Fecha agendada para iniciar la orden de servicio
    @Column(name = "fecha_programada", nullable = false)
    private LocalDate fechaProgramada;

    // Hora estimada de atención (por defecto 09:00 AM)
    @Column(name = "hora_programada", nullable = false)
    private LocalTime horaProgramada = LocalTime.of(9, 0);

    // Nivel de urgencia asignado ("Baja", "Media", "Alta", "Crítica")
    @Column(nullable = false, length = 20)
    private String prioridad = "Media";

    // Estado de avance operativo ("Programada", "En Proceso", "Cerrada", "Cancelada")
    @Column(nullable = false, length = 30)
    private String estado = "Programada";

    // Detalle del requerimiento técnico, materiales o alcance del trabajo
    @Column(name = "descripcion_trabajo", nullable = false, columnDefinition = "TEXT")
    private String descripcionTrabajo;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public Cotizacion getCotizacion() { return cotizacion; }
    public void setCotizacion(Cotizacion cotizacion) { this.cotizacion = cotizacion; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }

    public Sucursal getSucursal() { return sucursal; }
    public void setSucursal(Sucursal sucursal) { this.sucursal = sucursal; }

    public Usuario getTecnico() { return tecnico; }
    public void setTecnico(Usuario tecnico) { this.tecnico = tecnico; }

    public String getLineaServicio() { return lineaServicio; }
    public void setLineaServicio(String lineaServicio) { this.lineaServicio = lineaServicio; }

    public String getModalidad() { return modalidad; }
    public void setModalidad(String modalidad) { this.modalidad = modalidad; }

    public LocalDate getFechaProgramada() { return fechaProgramada; }
    public void setFechaProgramada(LocalDate fechaProgramada) { this.fechaProgramada = fechaProgramada; }

    public LocalTime getHoraProgramada() { return horaProgramada; }
    public void setHoraProgramada(LocalTime horaProgramada) { this.horaProgramada = horaProgramada; }

    public String getPrioridad() { return prioridad; }
    public void setPrioridad(String prioridad) { this.prioridad = prioridad; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getDescripcionTrabajo() { return descripcionTrabajo; }
    public void setDescripcionTrabajo(String descripcionTrabajo) { this.descripcionTrabajo = descripcionTrabajo; }
}
