// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "sucursales".
 * Representa las diferentes sedes o ubicaciones físicas asociadas a un cliente,
 * cumpliendo la normalización 1:N para soportar empresas multi-sede.
 */
@Entity
@Table(name = "sucursales")
public class Sucursal {

    // Llave primaria autoincremental de la sede
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Cliente propietario de la sucursal (@JsonIgnore corta bucles infinitos al serializar)
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Nombre identificativo de la sede (ej. "Sede Principal", "Bodega Norte")
    @Column(name = "nombre_sede", nullable = false, length = 150)
    private String nombreSede;

    // Dirección exacta donde se realizan instalaciones o mantenimientos
    @Column(nullable = false, length = 200)
    private String direccion;

    // Ciudad o municipio de la sede
    @Column(nullable = false, length = 100)
    private String ciudad;

    // Encargado o responsable en sitio de esta sucursal
    @Column(name = "persona_contacto", length = 150)
    private String personaContacto;

    // Teléfono de contacto directo en la sede
    @Column(length = 40)
    private String telefono;

    // Indica si corresponde a la sede principal del cliente
    @Column(name = "es_principal", nullable = false)
    private Boolean esPrincipal = false;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }

    public String getNombreSede() { return nombreSede; }
    public void setNombreSede(String nombreSede) { this.nombreSede = nombreSede; }

    public String getDireccion() { return direccion; }
    public void setDireccion(String direccion) { this.direccion = direccion; }

    public String getCiudad() { return ciudad; }
    public void setCiudad(String ciudad) { this.ciudad = ciudad; }

    public String getPersonaContacto() { return personaContacto; }
    public void setPersonaContacto(String personaContacto) { this.personaContacto = personaContacto; }

    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }

    public Boolean getEsPrincipal() { return esPrincipal; }
    public void setEsPrincipal(Boolean esPrincipal) { this.esPrincipal = esPrincipal; }
}
