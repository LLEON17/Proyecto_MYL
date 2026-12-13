// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "categorias".
 * Clasifica los ítems cotizables en grupos administrables dinámicamente (Cámaras, Cableado, Mano de Obra, etc.).
 */
@Entity
@Table(name = "categorias")
public class Categoria {

    // Identificador único autoincremental
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Código corto único de referencia (ejemplo: "CAT-CAM")
    @Column(nullable = false, unique = true, length = 30)
    private String codigo;

    // Nombre único visible de la categoría
    @Column(nullable = false, unique = true, length = 100)
    private String nombre;

    // Descripción explicativa opcional para el equipo técnico/comercial
    @Column(length = 255)
    private String descripcion;

    // Clasificación general de la categoría ("PRODUCTO" o "SERVICIO")
    @Column(nullable = false, length = 30)
    private String tipo = "PRODUCTO";

    // Estado habilitado o inactivo en selectores del portal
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

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }
}
