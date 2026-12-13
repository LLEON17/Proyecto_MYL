// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "proveedores".
 * Consolida la base de distribuidores y mayoristas de equipos electrónicos, redes y software
 * utilizados para comparar precios de referencia y gestionar garantías de fábrica.
 */
@Entity
@Table(name = "proveedores")
public class Proveedor {

    // Llave primaria autoincremental del proveedor
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // NIT tributario único del proveedor (opcional)
    @Column(unique = true, length = 40)
    private String nit;

    // Nombre comercial o razón social del distribuidor
    @Column(name = "razon_social", nullable = false, length = 160)
    private String razonSocial;

    // Ciudad principal donde opera el proveedor
    @Column(nullable = false, length = 100)
    private String ciudad;

    // Nombre del asesor comercial asignado
    @Column(name = "contacto_nombre", length = 140)
    private String contactoNombre;

    // Línea telefónica o WhatsApp del proveedor
    @Column(length = 40)
    private String telefono;

    // Correo electrónico comercial para solicitar cotizaciones o RMA
    @Column(length = 150)
    private String correo;

    // Dirección física de bodega o punto de venta
    @Column(length = 200)
    private String direccion;

    // URL del portal B2B o sitio web del proveedor
    @Column(name = "enlace_web", length = 255)
    private String enlaceWeb;

    // Especialidad o línea de suministro principal ("CCTV", "Redes", "General", etc.)
    @Column(name = "categoria_suministro", length = 100)
    private String categoriaSuministro = "General";

    // Bandera que indica si el proveedor está habilitado para nuevas compras
    @Column(nullable = false)
    private Boolean activo = true;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNit() { return nit; }
    public void setNit(String nit) { this.nit = nit; }

    public String getRazonSocial() { return razonSocial; }
    public void setRazonSocial(String razonSocial) { this.razonSocial = razonSocial; }

    public String getCiudad() { return ciudad; }
    public void setCiudad(String ciudad) { this.ciudad = ciudad; }

    public String getContactoNombre() { return contactoNombre; }
    public void setContactoNombre(String contactoNombre) { this.contactoNombre = contactoNombre; }

    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }

    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }

    public String getDireccion() { return direccion; }
    public void setDireccion(String direccion) { this.direccion = direccion; }

    public String getEnlaceWeb() { return enlaceWeb; }
    public void setEnlaceWeb(String enlaceWeb) { this.enlaceWeb = enlaceWeb; }

    public String getCategoriaSuministro() { return categoriaSuministro; }
    public void setCategoriaSuministro(String categoriaSuministro) { this.categoriaSuministro = categoriaSuministro; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }
}
