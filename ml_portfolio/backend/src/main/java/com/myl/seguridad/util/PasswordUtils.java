// Paquete de utilidades reutilizables transversales al backend
package com.myl.seguridad.util;

// Codificación UTF-8 estándar para convertir contraseñas en bytes antes de cifrar
import java.nio.charset.StandardCharsets;
// Proveedor criptográfico de Java para calcular resúmenes SHA-256 sin dependencias externas
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * Utilidad criptográfica para el manejo seguro de contraseñas de usuarios en M&L.
 * Implementa hash SHA-256 con sal de aplicación ("ml_2026_auth:") y comparación en
 * tiempo constante para mitigar ataques de temporización y evitar texto plano en MySQL.
 */
public final class PasswordUtils {

    // Sal de aplicación sincronizada con el algoritmo SHA-256 de respaldo del cliente
    private static final String AUTH_SALT = "ml_2026_auth:";

    // Constructor privado para impedir instanciar una clase puramente utilitaria
    private PasswordUtils() {
    }

    /**
     * Calcula el resumen SHA-256 en hexadecimal de una contraseña en texto plano con sal.
     *
     * @param rawPassword Contraseña ingresada por el usuario.
     * @return Cadena hexadecimal de 64 caracteres representando el hash SHA-256.
     */
    public static String hashPassword(String rawPassword) {
        // Si llega nula se normaliza a cadena vacía antes de concatenar la sal
        String safeInput = rawPassword == null ? "" : rawPassword;
        // Se antepone la sal institucional antes de aplicar SHA-256
        String saltedInput = AUTH_SALT + safeInput;
        try {
            // Obtiene la instancia del algoritmo SHA-256 de la máquina virtual Java
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            // Calcula el arreglo binario del resumen criptográfico en UTF-8
            byte[] encodedHash = digest.digest(saltedInput.getBytes(StandardCharsets.UTF_8));
            // Convierte cada byte a dos dígitos hexadecimales
            StringBuilder hexBuilder = new StringBuilder(encodedHash.length * 2);
            for (byte b : encodedHash) {
                // Enmascara con 0xff para tratar el byte como entero sin signo
                String hex = Integer.toHexString(0xff & b);
                // Rellena con cero a la izquierda si el byte ocupa un solo carácter
                if (hex.length() == 1) {
                    hexBuilder.append('0');
                }
                hexBuilder.append(hex);
            }
            // Retorna los 64 caracteres hexadecimales del digest SHA-256
            return hexBuilder.toString();
        } catch (NoSuchAlgorithmException e) {
            // SHA-256 es obligatorio en toda JVM estándar; se envuelve como error de estado
            throw new IllegalStateException("Algoritmo SHA-256 no disponible en la JVM.", e);
        }
    }

    /**
     * Determina si un valor almacenado ya corresponde a un hash SHA-256 hexadecimal válido (64 chars).
     *
     * @param storedValue Valor guardado en la columna clave_hash de MySQL.
     * @return true si tiene formato hexadecimal SHA-256 de 64 caracteres.
     */
    public static boolean isSha256Hex(String storedValue) {
        // Comprueba longitud exacta de 64 caracteres hexadecimales en minúscula o mayúscula
        return storedValue != null && storedValue.matches("^[0-9a-fA-F]{64}$");
    }

    /**
     * Indica si el registro en MySQL sigue en texto plano y requiere actualización automática a SHA-256.
     *
     * @param storedValue Valor actual de clave_hash.
     * @return true si NO es aún un hash SHA-256 de 64 caracteres.
     */
    public static boolean needsUpgrade(String storedValue) {
        return !isSha256Hex(storedValue);
    }

    /**
     * Verifica si la contraseña ingresada coincide con el valor almacenado en MySQL.
     * Soporta contraseñas ya hasheadas en SHA-256 y, de forma retrocompatible, registros
     * semilla previos en texto plano para no bloquear bases ya creadas antes de migrar.
     *
     * @param rawPassword Contraseña escrita por el usuario al iniciar sesión.
     * @param storedHash Valor almacenado en usuarios.clave_hash.
     * @return true si las credenciales son válidas.
     */
    public static boolean matches(String rawPassword, String storedHash) {
        // Rechaza inmediatamente si alguno de los dos valores es nulo o está vacío
        if (rawPassword == null || storedHash == null || storedHash.isBlank()) {
            return false;
        }
        // Calcula el hash esperado de la contraseña ingresada
        String computedDigest = hashPassword(rawPassword);
        // Si en MySQL ya está almacenado como SHA-256 de 64 caracteres, compara bytes en tiempo constante
        if (isSha256Hex(storedHash)) {
            return MessageDigest.isEqual(
                    computedDigest.toLowerCase().getBytes(StandardCharsets.UTF_8),
                    storedHash.toLowerCase().getBytes(StandardCharsets.UTF_8)
            );
        }
        // Compatibilidad temporal con filas antiguas en texto plano usando comparación en tiempo constante
        return MessageDigest.isEqual(
                rawPassword.getBytes(StandardCharsets.UTF_8),
                storedHash.getBytes(StandardCharsets.UTF_8)
        );
    }
}
