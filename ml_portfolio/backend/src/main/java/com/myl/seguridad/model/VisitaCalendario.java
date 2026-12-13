// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Entidad JPA mapeada a la tabla "visitas_calendario".
 * Almacena la programación de agenda técnica en fechas y franjas horarias,
 * pudiendo vincularse automáticamente a una orden de servicio existente.
 */
@Entity
@Table(name = "visitas_calendario")
public class VisitaCalendario {

    // Llave primaria autoincremental de la visita agendada
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Orden de servicio asociada a esta cita técnica (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "orden_servicio_id")
    private OrdenServicio ordenServicio;

    // Cliente visitado o atendido en la cita
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Sucursal o sede específica donde se llevará a cabo la visita (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    // Técnico asignado en el calendario operativo
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tecnico_id", nullable = false)
    private Usuario tecnico;

    // Título resumido mostrado en la tarjeta de agenda
    @Column(nullable = false, length = 180)
    private String titulo;

    // Día calendario programado para la visita
    @Column(nullable = false)
    private LocalDate fecha;

    // Hora de inicio estimada
    @Column(name = "hora_inicio", nullable = false)
    private LocalTime horaInicio;

    // Hora estimada de finalización (opcional)
    @Column(name = "hora_fin")
    private LocalTime horaFin;

    // Estado operativo de la cita ("Programada", "En Proceso", "Completada", "Cancelada")
    @Column(nullable = false, length = 30)
    private String estado = "Programada";

    // Notas logísticas, requisitos de ingreso o herramientas necesarias
    @Column(columnDefinition = "TEXT")
    private String notas;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public OrdenServicio getOrdenServicio() { return ordenServicio; }
    public void setOrdenServicio(OrdenServicio ordenServicio) { this.ordenServicio = ordenServicio; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }

    public Sucursal getSucursal() { return sucursal; }
    public void setSucursal(Sucursal sucursal) { this.sucursal = sucursal; }

    public Usuario getTecnico() { return tecnico; }
    public void setTecnico(Usuario tecnico) { this.tecnico = tecnico; }

    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }

    public LocalDate getFecha() { return fecha; }
    public void setFecha(LocalDate fecha) { this.fecha = fecha; }

    public LocalTime getHoraInicio() { return horaInicio; }
    public void setHoraInicio(LocalTime horaInicio) { this.horaInicio = horaInicio; }

    public LocalTime getHoraFin() { return horaFin; }
    public void setHoraFin(LocalTime horaFin) { this.horaFin = horaFin; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getNotas() { return notas; }
    public void setNotas(String notas) { this.notas = notas; }
}
