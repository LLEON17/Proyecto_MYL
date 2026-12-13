// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla independiente "roles".
 * Normaliza en Tercera Forma Normal (3FN) los perfiles de acceso de los usuarios
 * ("ADMIN", "TECNICO", etc.) separando su código, nombre legible y descripción.
 */
@Entity
@Table(name = "roles")
public class Rol {

    // Llave primaria autoincremental del rol
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Código único de control usado en autorizaciones y filtros ("ADMIN", "TECNICO")
    @Column(nullable = false, unique = true, length = 30)
    private String codigo;

    // Nombre descriptivo mostrado en la interfaz ("Administrador General", "Técnico Especialista")
    @Column(nullable = false, length = 80)
    private String nombre;

    // Alcance de permisos y responsabilidades del perfil
    @Column(length = 255)
    private String descripcion;

    // Estado lógico que permite habilitar o deshabilitar el rol sin eliminar integridad
    @Column(nullable = false)
    private Boolean activo = true;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }
}
