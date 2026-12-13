// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

// Anotaciones estándar de persistencia Jakarta JPA
import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Entidad JPA mapeada a la tabla "auditoria".
 * Registra la trazabilidad histórica de acciones relevantes realizadas en el portal
 * (inicios de sesión, creación de cotizaciones, registro de pagos y cambios de catálogo).
 */
@Entity
@Table(name = "auditoria")
public class AuditoriaLog {

    // Llave primaria autoincremental en MySQL
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Fecha y hora exacta en la que ocurrió la acción auditada
    @Column(name = "fecha_hora", nullable = false)
    private LocalDateTime fechaHora = LocalDateTime.now();

    // Relación opcional hacia el usuario que originó el evento (puede ser null si es acción del sistema)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    // Copia del nombre visible del usuario al momento del evento para conservar histórico
    @Column(name = "usuario_nombre", nullable = false, length = 150)
    private String usuarioNombre;

    // Título corto de la operación ejecutada (ej. "Inicio de sesión", "Nueva orden")
    @Column(nullable = false, length = 120)
    private String accion;

    // Módulo operativo donde sucedió el evento (Seguridad, Comercial, Operación)
    @Column(nullable = false, length = 80)
    private String modulo = "Sistema";

    // Descripción completa de los cambios realizados
    @Column(nullable = false, columnDefinition = "TEXT")
    private String detalle;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDateTime getFechaHora() { return fechaHora; }
    public void setFechaHora(LocalDateTime fechaHora) { this.fechaHora = fechaHora; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public String getUsuarioNombre() { return usuarioNombre; }
    public void setUsuarioNombre(String usuarioNombre) { this.usuarioNombre = usuarioNombre; }

    public String getAccion() { return accion; }
    public void setAccion(String accion) { this.accion = accion; }

    public String getModulo() { return modulo; }
    public void setModulo(String modulo) { this.modulo = modulo; }

    public String getDetalle() { return detalle; }
    public void setDetalle(String detalle) { this.detalle = detalle; }
}
