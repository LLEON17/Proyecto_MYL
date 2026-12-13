// Paquete de entidades JPA que representan las tablas normalizadas en MySQL
package com.myl.seguridad.model;

// Controla la visibilidad JSON para evitar exponer datos sensibles en respuestas HTTP
import com.fasterxml.jackson.annotation.JsonProperty;
// Anotaciones estándar JPA (Jakarta Persistence) para mapeo objeto-relacional
import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Entidad JPA mapeada a la tabla "usuarios".
 * Cumple 3FN al referenciar un registro independiente en la tabla "roles" mediante rol_id.
 * Protege claveHash y cedula con WRITE_ONLY para no filtrarlos en respuestas GET públicas o del portal.
 */
@Entity
@Table(name = "usuarios")
public class Usuario {

    // Llave primaria autoincremental generada por MySQL
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación muchos-a-uno hacia la tabla roles (muchos usuarios comparten un mismo rol)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "rol_id", nullable = false)
    private Rol rol;

    // Nombre completo del administrador o técnico operativo
    @Column(nullable = false, length = 150)
    private String nombre;

    // Correo corporativo único utilizado como identificador de inicio de sesión
    @Column(nullable = false, unique = true, length = 150)
    private String correo;

    // Hash SHA-256 de la contraseña: solo acepta escritura (deserialización), nunca se envía en JSON de salida
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(name = "clave_hash", nullable = false, length = 255)
    private String claveHash;

    // Cargo desempeñado dentro de M&L
    @Column(length = 120)
    private String cargo;

    // Cédula del colaborador: protegida en salida JSON por privacidad de datos (Ley 1581)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false, length = 30)
    private String cedula;

    // Número celular de contacto operativo
    @Column(length = 30)
    private String telefono;

    // Firma digital SVG o imagen en Base64 para estampar en PDFs oficiales
    @Lob
    @Column(name = "firma_url", columnDefinition = "LONGTEXT")
    private String firmaUrl;

    // Indica si el usuario tiene permiso vigente para ingresar al sistema
    @Column(nullable = false)
    private Boolean activo = true;

    // Marca temporal automática del momento de creación del usuario
    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    // --- Métodos Getter y Setter requeridos por JPA/Hibernate y Jackson ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Rol getRol() { return rol; }
    public void setRol(Rol rol) { this.rol = rol; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }

    public String getClaveHash() { return claveHash; }
    public void setClaveHash(String claveHash) { this.claveHash = claveHash; }

    public String getCargo() { return cargo; }
    public void setCargo(String cargo) { this.cargo = cargo; }

    public String getCedula() { return cedula; }
    public void setCedula(String cedula) { this.cedula = cedula; }

    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }

    public String getFirmaUrl() { return firmaUrl; }
    public void setFirmaUrl(String firmaUrl) { this.firmaUrl = firmaUrl; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }

    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
    public void setFechaCreacion(LocalDateTime fechaCreacion) { this.fechaCreacion = fechaCreacion; }
}
