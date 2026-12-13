// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "configuracion_empresa".
 * Almacena los datos institucionales, tributarios, de contacto y parámetros operativos
 * que identifican a M&L en todos los PDFs, cotizaciones, reportes y cuentas de cobro.
 */
@Entity
@Table(name = "configuracion_empresa")
public class ConfiguracionEmpresa {

    // Identificador único autoincremental de la configuración
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Nombre comercial visible en encabezados y portal web
    @Column(name = "nombre_comercial", nullable = false, length = 150)
    private String nombreComercial;

    // Razón social jurídica o denominación formal de la empresa
    @Column(name = "razon_social", nullable = false, length = 200)
    private String razonSocial;

    // Nombre completo del prestador del servicio o representante legal
    @Column(name = "nombre_prestador", nullable = false, length = 150)
    private String nombrePrestador;

    // Tipo de documento del prestador ("C.C.", "NIT")
    @Column(name = "tipo_documento", nullable = false, length = 20)
    private String tipoDocumento = "C.C.";

    // Número de identificación tributaria o cédula del prestador
    @Column(name = "numero_documento", nullable = false, length = 40)
    private String numeroDocumento;

    // Régimen fiscal aplicable en facturación y cuentas de cobro
    @Column(name = "regimen_tributario", nullable = false, length = 180)
    private String regimenTributario;

    // Dirección física oficial de la sede de M&L
    @Column(nullable = false, length = 200)
    private String direccion;

    // Teléfono fijo o celular corporativo
    @Column(nullable = false, length = 30)
    private String telefono;

    // Número oficial de WhatsApp para enlace directo con clientes
    @Column(nullable = false, length = 30)
    private String whatsapp;

    // Correo electrónico institucional para notificaciones y documentos
    @Column(nullable = false, length = 150)
    private String correo;

    // Horario de atención al público
    @Column(nullable = false, length = 120)
    private String horario;

    // Días de vigencia predeterminados al crear nuevas cotizaciones
    @Column(name = "validez_cotizacion_dias", nullable = false)
    private Integer validezCotizacionDias = 15;

    // Días máximos antes de alertar vencimiento de precios de proveedor
    @Column(name = "alerta_precios_dias", nullable = false)
    private Integer alertaPreciosDias = 30;

    // Texto descriptivo con cuentas bancarias o instrucciones de pago en cuentas de cobro
    @Column(name = "datos_bancarios_texto", columnDefinition = "TEXT")
    private String datosBancariosTexto;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombreComercial() { return nombreComercial; }
    public void setNombreComercial(String nombreComercial) { this.nombreComercial = nombreComercial; }

    public String getRazonSocial() { return razonSocial; }
    public void setRazonSocial(String razonSocial) { this.razonSocial = razonSocial; }

    public String getNombrePrestador() { return nombrePrestador; }
    public void setNombrePrestador(String nombrePrestador) { this.nombrePrestador = nombrePrestador; }

    public String getTipoDocumento() { return tipoDocumento; }
    public void setTipoDocumento(String tipoDocumento) { this.tipoDocumento = tipoDocumento; }

    public String getNumeroDocumento() { return numeroDocumento; }
    public void setNumeroDocumento(String numeroDocumento) { this.numeroDocumento = numeroDocumento; }

    public String getRegimenTributario() { return regimenTributario; }
    public void setRegimenTributario(String regimenTributario) { this.regimenTributario = regimenTributario; }

    public String getDireccion() { return direccion; }
    public void setDireccion(String direccion) { this.direccion = direccion; }

    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }

    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String whatsapp) { this.whatsapp = whatsapp; }

    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }

    public String getHorario() { return horario; }
    public void setHorario(String horario) { this.horario = horario; }

    public Integer getValidezCotizacionDias() { return validezCotizacionDias; }
    public void setValidezCotizacionDias(Integer validezCotizacionDias) { this.validezCotizacionDias = validezCotizacionDias; }

    public Integer getAlertaPreciosDias() { return alertaPreciosDias; }
    public void setAlertaPreciosDias(Integer alertaPreciosDias) { this.alertaPreciosDias = alertaPreciosDias; }

    public String getDatosBancariosTexto() { return datosBancariosTexto; }
    public void setDatosBancariosTexto(String datosBancariosTexto) { this.datosBancariosTexto = datosBancariosTexto; }
}
