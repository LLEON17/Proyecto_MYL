// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Entidad JPA mapeada a la tabla "pagos_abonos".
 * Registra cada abono parcial o pago total recibido sobre una cuenta de cobro,
 * especificando medio de pago, referencia bancaria y soporte adjunto.
 */
@Entity
@Table(name = "pagos_abonos")
public class PagoAbono {

    // Llave primaria autoincremental del pago o abono
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación N:1 hacia la cuenta de cobro padre (@JsonIgnore evita ciclos JSON)
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cuenta_cobro_id", nullable = false)
    private CuentaCobro cuentaCobro;

    // Medio de pago utilizado para efectuar el recaudo
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "medio_pago_id", nullable = false)
    private MedioPago medioPago;

    // Fecha real en la que ingresó el pago o abono
    @Column(name = "fecha_pago", nullable = false)
    private LocalDate fechaPago;

    // Valor monetario abonado a la cuenta de cobro
    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal valor;

    // Código de aprobación o comprobante bancario
    @Column(name = "numero_referencia", length = 100)
    private String numeroReferencia;

    // Ruta o URL al comprobante digital del abono
    @Column(name = "comprobante_url", length = 255)
    private String comprobanteUrl;

    // Observaciones contables o aclaraciones del pago
    @Column(length = 255)
    private String notas;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public CuentaCobro getCuentaCobro() { return cuentaCobro; }
    public void setCuentaCobro(CuentaCobro cuentaCobro) { this.cuentaCobro = cuentaCobro; }

    public MedioPago getMedioPago() { return medioPago; }
    public void setMedioPago(MedioPago medioPago) { this.medioPago = medioPago; }

    public LocalDate getFechaPago() { return fechaPago; }
    public void setFechaPago(LocalDate fechaPago) { this.fechaPago = fechaPago; }

    public BigDecimal getValor() { return valor; }
    public void setValor(BigDecimal valor) { this.valor = valor; }

    public String getNumeroReferencia() { return numeroReferencia; }
    public void setNumeroReferencia(String numeroReferencia) { this.numeroReferencia = numeroReferencia; }

    public String getComprobanteUrl() { return comprobanteUrl; }
    public void setComprobanteUrl(String comprobanteUrl) { this.comprobanteUrl = comprobanteUrl; }

    public String getNotas() { return notas; }
    public void setNotas(String notas) { this.notas = notas; }
}
