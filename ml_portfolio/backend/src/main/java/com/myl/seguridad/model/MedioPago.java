// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "medios_pago".
 * Define los canales habilitados para recaudar pagos y abonos de cuentas de cobro
 * (Nequi, Bancolombia, Daviplata, Efectivo, Transferencia, etc.).
 */
@Entity
@Table(name = "medios_pago")
public class MedioPago {

    // Llave primaria autoincremental del medio de pago
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Nombre único del canal o banco utilizado al registrar recaudos
    @Column(nullable = false, unique = true, length = 100)
    private String nombre;

    // Entidad financiera o plataforma receptora
    @Column(length = 100)
    private String entidad;

    // Tipo de producto bancario ("Ahorros", "Corriente", "Billetera Digital", "Efectivo")
    @Column(name = "tipo_cuenta", length = 60)
    private String tipoCuenta;

    // Número de cuenta o teléfono asociado para consignaciones
    @Column(name = "numero_cuenta", length = 80)
    private String numeroCuenta;

    // Nombre del titular receptor de los fondos
    @Column(length = 150)
    private String titular;

    // Indica si el canal está disponible en los selectores del formulario de abonos
    @Column(nullable = false)
    private Boolean activo = true;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getEntidad() { return entidad; }
    public void setEntidad(String entidad) { this.entidad = entidad; }

    public String getTipoCuenta() { return tipoCuenta; }
    public void setTipoCuenta(String tipoCuenta) { this.tipoCuenta = tipoCuenta; }

    public String getNumeroCuenta() { return numeroCuenta; }
    public void setNumeroCuenta(String numeroCuenta) { this.numeroCuenta = numeroCuenta; }

    public String getTitular() { return titular; }
    public void setTitular(String titular) { this.titular = titular; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }
}
