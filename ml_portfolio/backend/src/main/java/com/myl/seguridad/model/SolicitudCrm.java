// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Entidad JPA mapeada a la tabla "solicitudes_crm".
 * Almacena los prospectos o leads recibidos desde el formulario público web,
 * registrando el equipo de interés, autorización Ley 1581 y estado comercial.
 */
@Entity
@Table(name = "solicitudes_crm")
public class SolicitudCrm {

    // Llave primaria autoincremental de la solicitud CRM
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Fecha y hora exacta de recepción de la solicitud desde la web
    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro = LocalDateTime.now();

    // Nombre completo de la persona o empresa que solicita información
    @Column(name = "nombre_contacto", nullable = false, length = 150)
    private String nombreContacto;

    // Teléfono o WhatsApp ingresado por el prospecto
    @Column(nullable = false, length = 40)
    private String telefono;

    // Correo electrónico de respuesta del prospecto
    @Column(nullable = false, length = 150)
    private String correo;

    // Línea de servicio solicitada ("CCTV", "Redes", "Mantenimiento", etc.)
    @Column(name = "linea_servicio", nullable = false, length = 150)
    private String lineaServicio;

    // Referencia directa al modelo de cámara seleccionado desde el catálogo público (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "camara_interes_id")
    private Camara camaraInteres;

    // Nombre en texto de la cámara de interés para conservación histórica o ingreso libre
    @Column(name = "camara_interes_texto", length = 150)
    private String camaraInteresTexto;

    // Descripción de la necesidad o proyecto enviada por el cliente
    @Column(nullable = false, columnDefinition = "TEXT")
    private String mensaje;

    // Estado de gestión comercial ("Nueva", "Contactada", "Cotizada", "Cerrada")
    @Column(nullable = false, length = 40)
    private String estado = "Nueva";

    // Notas internas registradas por el equipo comercial durante el seguimiento
    @Column(name = "notas_seguimiento", columnDefinition = "TEXT")
    private String notasSeguimiento;

    // Confirmación de autorización de tratamiento de datos personales (Ley 1581 de 2012)
    @Column(name = "autoriza_ley1581", nullable = false)
    private Boolean autorizaLey1581 = true;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }

    public String getNombreContacto() { return nombreContacto; }
    public void setNombreContacto(String nombreContacto) { this.nombreContacto = nombreContacto; }

    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }

    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }

    public String getLineaServicio() { return lineaServicio; }
    public void setLineaServicio(String lineaServicio) { this.lineaServicio = lineaServicio; }

    public Camara getCamaraInteres() { return camaraInteres; }
    public void setCamaraInteres(Camara camaraInteres) { this.camaraInteres = camaraInteres; }

    public String getCamaraInteresTexto() { return camaraInteresTexto; }
    public void setCamaraInteresTexto(String camaraInteresTexto) { this.camaraInteresTexto = camaraInteresTexto; }

    public String getMensaje() { return mensaje; }
    public void setMensaje(String mensaje) { this.mensaje = mensaje; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getNotasSeguimiento() { return notasSeguimiento; }
    public void setNotasSeguimiento(String notasSeguimiento) { this.notasSeguimiento = notasSeguimiento; }

    public Boolean getAutorizaLey1581() { return autorizaLey1581; }
    public void setAutorizaLey1581(Boolean autorizaLey1581) { this.autorizaLey1581 = autorizaLey1581; }
}
