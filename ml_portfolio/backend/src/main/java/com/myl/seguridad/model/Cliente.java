// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Entidad JPA mapeada a la tabla "clientes".
 * Almacena la información corporativa o personal de los clientes de M&L
 * y mantiene la relación uno-a-muchos hacia sus múltiples sedes o sucursales.
 */
@Entity
@Table(name = "clientes")
public class Cliente {

    // Llave primaria autoincremental
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Tipo de identificación fiscal o personal ("NIT", "C.C.")
    @Column(name = "tipo_documento", nullable = false, length = 20)
    private String tipoDocumento = "NIT";

    // Número de documento único que impide clientes duplicados en MySQL
    @Column(name = "nit_cedula", nullable = false, unique = true, length = 40)
    private String nitCedula;

    // Nombre completo de la persona natural o razón social de la empresa
    @Column(name = "razon_social", nullable = false, length = 180)
    private String razonSocial;

    // Segmento comercial ("empresa", "hogar", "comercio", etc.)
    @Column(name = "tipo_cliente", nullable = false, length = 50)
    private String tipoCliente;

    // Ciudad o municipio de cobertura principal
    @Column(nullable = false, length = 100)
    private String ciudad;

    // Dirección física principal del cliente
    @Column(name = "direccion_principal", nullable = false, length = 200)
    private String direccionPrincipal;

    // Teléfono o línea WhatsApp de contacto directo
    @Column(nullable = false, length = 40)
    private String telefono;

    // Correo electrónico para envío de cotizaciones y actas
    @Column(nullable = false, length = 150)
    private String correo;

    // Nombre del contacto o encargado administrativo
    @Column(name = "persona_contacto", length = 150)
    private String personaContacto;

    // Bandera lógica para activar o archivar al cliente sin perder historial documental
    @Column(nullable = false)
    private Boolean activo = true;

    // Fecha en la que ingresó el cliente al CRM
    @Column(name = "fecha_registro", nullable = false)
    private LocalDate fechaRegistro = LocalDate.now();

    // Lista 1:N de sucursales/sedes donde M&L presta servicios técnicos
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Sucursal> sedes = new ArrayList<>();

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTipoDocumento() { return tipoDocumento; }
    public void setTipoDocumento(String tipoDocumento) { this.tipoDocumento = tipoDocumento; }

    public String getNitCedula() { return nitCedula; }
    public void setNitCedula(String nitCedula) { this.nitCedula = nitCedula; }

    public String getRazonSocial() { return razonSocial; }
    public void setRazonSocial(String razonSocial) { this.razonSocial = razonSocial; }

    public String getTipoCliente() { return tipoCliente; }
    public void setTipoCliente(String tipoCliente) { this.tipoCliente = tipoCliente; }

    public String getCiudad() { return ciudad; }
    public void setCiudad(String ciudad) { this.ciudad = ciudad; }

    public String getDireccionPrincipal() { return direccionPrincipal; }
    public void setDireccionPrincipal(String direccionPrincipal) { this.direccionPrincipal = direccionPrincipal; }

    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }

    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }

    public String getPersonaContacto() { return personaContacto; }
    public void setPersonaContacto(String personaContacto) { this.personaContacto = personaContacto; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }

    public LocalDate getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDate fechaRegistro) { this.fechaRegistro = fechaRegistro; }

    public List<Sucursal> getSedes() { return sedes; }
    public void setSedes(List<Sucursal> sedes) { this.sedes = sedes; }
}
