// Paquete de utilidades reutilizables transversales al backend
package com.myl.seguridad.util;

// Tipos numéricos exactos y clases modernas de fecha/hora para Java 17
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Utilidad centralizada para extraer, validar y convertir de forma segura campos
 * recibidos en cuerpos JSON dinámicos (Map<String, Object>) desde los controladores REST.
 * Evita código duplicado (principio DRY) y previene excepciones NullPointerException.
 */
public final class RequestMapperUtils {

    // Expresión regular precompilada para detectar enteros positivos sin usar Regex en cada llamada
    private static final Pattern DIGITS_PATTERN = Pattern.compile("^\\d+$");

    // Constructor privado porque todos los métodos son estáticos
    private RequestMapperUtils() {
    }

    /**
     * Convierte un objeto genérico en Long positivo si es numérico; retorna null si falta o no aplica.
     *
     * @param rawValue Valor extraído del mapa JSON (puede ser Integer, Long, String o null).
     * @return Long válido o null si está vacío o no es numérico.
     */
    public static Long parseOptionalId(Object rawValue) {
        if (rawValue == null) {
            return null;
        }
        String text = rawValue.toString().trim();
        // Verifica que solo contenga dígitos antes de convertir a Long
        if (text.isEmpty() || !DIGITS_PATTERN.matcher(text).matches()) {
            return null;
        }
        return Long.valueOf(text);
    }

    /**
     * Exige un identificador numérico obligatorio dentro del cuerpo JSON; lanza 400 si falta.
     *
     * @param body Mapa JSON recibido en la petición HTTP.
     * @param key Nombre de la clave esperada (ejemplo: "clienteId").
     * @param label Etiqueta legible para mostrar en el mensaje de error si falta.
     * @return Identificador Long válido.
     */
    public static Long requireId(Map<String, Object> body, String key, String label) {
        // Verifica que el mapa no sea nulo y contenga un ID numérico válido
        Long id = (body != null) ? parseOptionalId(body.get(key)) : null;
        if (id == null) {
            throw new IllegalArgumentException("El campo obligatorio '" + label + "' es inválido o no fue enviado.");
        }
        return id;
    }

    /**
     * Obtiene un texto limpio (trim) desde el JSON o devuelve un valor por defecto si viene nulo/vacío.
     *
     * @param body Mapa JSON recibido.
     * @param key Clave a consultar.
     * @param defaultValue Valor alternativo cuando la clave es nula o está en blanco.
     * @return Cadena normalizada.
     */
    public static String getText(Map<String, Object> body, String key, String defaultValue) {
        if (body == null || body.get(key) == null) {
            return defaultValue;
        }
        String text = body.get(key).toString().trim();
        return text.isEmpty() ? defaultValue : text;
    }

    /**
     * Convierte un valor JSON a BigDecimal o usa el respaldo indicado si falta.
     *
     * @param rawValue Valor numérico o cadena.
     * @param defaultValue Valor por defecto cuando el dato no viene presente.
     * @return Instancia de BigDecimal para cálculos financieros precisos.
     */
    public static BigDecimal parseBigDecimal(Object rawValue, BigDecimal defaultValue) {
        if (rawValue == null || rawValue.toString().isBlank()) {
            return defaultValue;
        }
        return new BigDecimal(rawValue.toString().trim());
    }

    /**
     * Parsea una fecha ISO (AAAA-MM-DD) o retorna una fecha de respaldo.
     *
     * @param rawValue Objeto fecha recibido del frontend.
     * @param defaultValue Fecha alternativa si no se envió valor.
     * @return LocalDate parseada.
     */
    public static LocalDate parseDate(Object rawValue, LocalDate defaultValue) {
        if (rawValue == null || rawValue.toString().isBlank()) {
            return defaultValue;
        }
        return LocalDate.parse(rawValue.toString().trim());
    }

    /**
     * Parsea una hora (HH:MM) o retorna la hora por defecto.
     *
     * @param rawValue Cadena de hora del frontend.
     * @param defaultValue Hora de respaldo.
     * @return LocalTime parseada.
     */
    public static LocalTime parseTime(Object rawValue, LocalTime defaultValue) {
        if (rawValue == null || rawValue.toString().isBlank()) {
            return defaultValue;
        }
        return LocalTime.parse(rawValue.toString().trim());
    }

    /**
     * Parsea un entero con valor por defecto seguro cuando el campo viene vacío o nulo.
     *
     * @param rawValue Valor numérico o String.
     * @param defaultValue Entero de respaldo.
     * @return Entero convertido.
     */
    public static int parseInt(Object rawValue, int defaultValue) {
        if (rawValue == null || rawValue.toString().isBlank()) {
            return defaultValue;
        }
        return Integer.parseInt(rawValue.toString().trim());
    }

    /**
     * Recorta de forma segura un texto para ajustarlo al límite de una columna VARCHAR en MySQL.
     *
     * @param text Cadena original.
     * @param maxLength Longitud máxima permitida por la columna SQL.
     * @return Cadena truncada o vacía si es nula.
     */
    public static String truncate(String text, int maxLength) {
        if (text == null) {
            return "";
        }
        String trimmed = text.trim();
        return trimmed.length() > maxLength ? trimmed.substring(0, maxLength) : trimmed;
    }
}
