// Paquete de lógica de negocio (servicios Spring) del sistema M&L
package com.myl.seguridad.service;

// Entidad JPA que persiste los contadores anuales en la tabla consecutivos_anuales
import com.myl.seguridad.model.ConsecutivoAnual;
// Repositorio JPA para consultar y actualizar el contador por tipo de documento y año
import com.myl.seguridad.repository.ConsecutivoAnualRepository;
// Anotación de servicio administrado por el contenedor IoC de Spring
import org.springframework.stereotype.Service;
// Control de transacciones SQL en MySQL (garantiza atomicidad ante concurrencia)
import org.springframework.transaction.annotation.Transactional;

// Clase moderna de Java para obtener el año calendario actual sin librerías legadas
import java.time.Year;

/**
 * Servicio de negocio encargado de generar y previsualizar consecutivos documentales
 * oficiales de M&L con reinicio automático a 001 cuando cambia el año calendario.
 * Formato generado: PREFIJO-AAAA-NNN (ejemplos: ML-2026-028, ML-2027-001, OS-2026-042).
 */
@Service
public class ConsecutivoService {

    // Repositorio inyectado por constructor para acceder a la tabla consecutivos_anuales
    private final ConsecutivoAnualRepository consecutivoRepo;

    /**
     * Inyección de dependencias por constructor (buena práctica recomendada por Spring).
     *
     * @param consecutivoRepo Repositorio JPA de consecutivos anuales.
     */
    public ConsecutivoService(ConsecutivoAnualRepository consecutivoRepo) {
        this.consecutivoRepo = consecutivoRepo;
    }

    /**
     * Calcula cuál sería el siguiente código SIN incrementar ni guardar cambios en MySQL.
     * Se utiliza en el frontend para mostrar una vista previa en los formularios de creación.
     *
     * @param tipoDocumento Clave lógica del documento (COTIZACION, CUENTA_COBRO, ORDEN_SERVICIO, REPORTE_TECNICO).
     * @param prefijo Prefijo institucional visible en el código (ML, CC, OS, RT).
     * @return Código previsualizado en formato PREFIJO-AAAA-NNN.
     */
    @Transactional(readOnly = true) // Transacción de solo lectura: optimiza rendimiento en MySQL
    public String previsualizarSiguiente(String tipoDocumento, String prefijo) {
        // Obtiene el año actual del servidor (ejemplo: 2026 o 2027)
        int anioActual = Year.now().getValue();
        // Si existe registro para ese tipo y año suma 1; si empezó un nuevo año inicia en 1
        int siguiente = consecutivoRepo
                .findByTipoDocumentoAndAnio(tipoDocumento, anioActual)
                .map(c -> c.getUltimoNumero() + 1)
                .orElse(1);
        // Formatea el número entero a 3 dígitos con ceros a la izquierda (%03d)
        return String.format("%s-%d-%03d", prefijo, anioActual, siguiente);
    }

    /**
     * Genera y confirma en MySQL el siguiente consecutivo oficial para un documento guardado.
     * Cuando cambia de año (por ejemplo de 2026 a 2027), no encuentra fila para el nuevo año,
     * crea automáticamente un nuevo contador en cero e inicia el año con 001.
     *
     * @param tipoDocumento Tipo de documento a numerar.
     * @param prefijo Prefijo del documento (ML, CC, OS, RT).
     * @return Consecutivo oficial único asignado y persistido en base de datos.
     */
    @Transactional // Asegura commit atómico: si falla el guardado del documento, hace rollback
    public String generarSiguiente(String tipoDocumento, String prefijo) {
        // Toma el año vigente del sistema
        int anioActual = Year.now().getValue();
        // Busca el contador del año actual; si no existe (año nuevo), instancia uno nuevo en 0
        ConsecutivoAnual consecutivo = consecutivoRepo
                .findByTipoDocumentoAndAnio(tipoDocumento, anioActual)
                .orElseGet(() -> {
                    ConsecutivoAnual nuevo = new ConsecutivoAnual();
                    nuevo.setTipoDocumento(tipoDocumento);
                    nuevo.setPrefijo(prefijo);
                    nuevo.setAnio(anioActual);
                    nuevo.setUltimoNumero(0);
                    return nuevo;
                });

        // Incrementa en 1 el último número entregado
        int siguiente = consecutivo.getUltimoNumero() + 1;
        // Actualiza la propiedad en la entidad antes de persistir
        consecutivo.setUltimoNumero(siguiente);
        // Guarda o actualiza el registro en consecutivos_anuales dentro de MySQL
        consecutivoRepo.save(consecutivo);

        // Devuelve el consecutivo formateado oficialmente (ej. ML-2027-001)
        return String.format("%s-%d-%03d", consecutivo.getPrefijo(), anioActual, siguiente);
    }
}
