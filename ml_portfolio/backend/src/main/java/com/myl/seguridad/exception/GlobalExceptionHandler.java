// Paquete encargado de la gestión centralizada de errores de la API REST
package com.myl.seguridad.exception;

// Importaciones para capturar excepciones de integridad de MySQL (llaves únicas, foráneas, nulos)
import org.springframework.dao.DataIntegrityViolationException;
// Importaciones HTTP para devolver códigos de estado claros al frontend (400, 404, 409, 500)
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
// Importaciones Spring Web para interceptar excepciones en todos los @RestController
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Utilidades estándar para parseo de fechas y búsquedas sin resultados
import java.time.format.DateTimeParseException;
import java.util.Map;
import java.util.NoSuchElementException;

/**
 * Manejador global de excepciones para todos los controladores REST de M&L.
 * Convierte errores técnicos de Java/JPA/MySQL en respuestas JSON limpias y predecibles
 * con el código de estado HTTP correcto, evitando exponer trazas internas al cliente.
 */
@RestControllerAdvice // Intercepta automáticamente cualquier excepción lanzada por los controladores REST
public class GlobalExceptionHandler {

    /**
     * Captura búsquedas fallidas en base de datos (.orElseThrow()) y responde HTTP 404.
     *
     * @param ex Excepción de elemento no encontrado.
     * @return Respuesta JSON con clave "error" y estado 404 Not Found.
     */
    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(NoSuchElementException ex) {
        // Obtiene el mensaje específico o asigna un texto genérico legible en español
        String message = (ex.getMessage() != null && !ex.getMessage().isBlank())
                ? ex.getMessage()
                : "El registro solicitado no existe en la base de datos.";
        // Retorna estado HTTP 404 junto con el detalle estructurado en JSON
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", message));
    }

    /**
     * Captura datos inválidos, IDs mal formados o fechas con formato incorrecto y responde HTTP 400.
     *
     * @param ex Excepción de validación o conversión de tipos.
     * @return Respuesta JSON descriptiva y estado 400 Bad Request.
     */
    @ExceptionHandler({IllegalArgumentException.class, NumberFormatException.class, DateTimeParseException.class})
    public ResponseEntity<Map<String, String>> handleBadRequest(RuntimeException ex) {
        // Personaliza el mensaje cuando falla la conversión de fecha o número
        String message;
        if (ex instanceof DateTimeParseException) {
            message = "Formato de fecha u hora inválido. Usa AAAA-MM-DD y HH:MM.";
        } else if (ex instanceof NumberFormatException) {
            message = "Valor numérico inválido en la solicitud.";
        } else {
            message = (ex.getMessage() != null && !ex.getMessage().isBlank())
                    ? ex.getMessage()
                    : "Datos de entrada inválidos.";
        }
        // Retorna estado HTTP 400 indicando error en la petición del cliente
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", message));
    }

    /**
     * Captura violaciones de restricciones SQL en MySQL (UNIQUE, NOT NULL o FOREIGN KEY) y responde HTTP 409.
     *
     * @param ex Excepción lanzada por Spring Data / Hibernate al guardar en MySQL.
     * @return Respuesta JSON con estado 409 Conflict.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleConflict(DataIntegrityViolationException ex) {
        // Retorna conflicto de integridad evitando exponer nombres internos de índices SQL
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", "Conflicto de integridad en MySQL: posible código duplicado o relación requerida faltante."));
    }

    /**
     * Respaldo general para excepciones imprevistas del servidor (HTTP 500 controlado).
     *
     * @param ex Cualquier otra excepción no contemplada arriba.
     * @return Mensaje seguro en formato JSON sin stacktrace sensible.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGenericError(Exception ex) {
        // Devuelve mensaje controlado al frontend manteniendo trazabilidad limpia
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error interno procesando la operación en el servidor."));
    }
}
