// Paquete principal raíz del proyecto Spring Boot M&L Seguridad & Telecomunicaciones
package com.myl.seguridad;

// Importación de utilidades de seguridad propias para proteger contraseñas heredadas
import com.myl.seguridad.repository.UsuarioRepository;
import com.myl.seguridad.util.PasswordUtils;
// Anotaciones e infraestructura de arranque de Spring Boot 3
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
// Plantilla JDBC para ejecutar migraciones DDL ligeras de compatibilidad al arrancar
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Clase principal de arranque de la aplicación Spring Boot.
 * @SpringBootApplication habilita la autoconfiguración, el escaneo de componentes
 * (@Controller, @Service, @Repository) y la configuración de JPA/MySQL.
 */
@SpringBootApplication
public class MylBackendApplication {

    /**
     * Punto de entrada principal de la máquina virtual Java (JVM).
     * Inicia el servidor embebido Tomcat (por defecto en el puerto 8080) y carga el contexto de Spring.
     *
     * @param args Argumentos opcionales de línea de comandos (ej. --spring.profiles.active=presentacion).
     */
    public static void main(String[] args) {
        // Arranca el contenedor Spring Boot con toda la configuración definida en application.properties
        SpringApplication.run(MylBackendApplication.class, args);
    }

    /**
     * Bean que se ejecuta automáticamente justo después de iniciar Spring Boot.
     * Garantiza dos mejoras automáticas sobre bases MySQL existentes sin borrar datos previos:
     * 1) Amplía columnas de imágenes a LONGTEXT para soportar capturas en Base64 o URLs largas.
     * 2) Convierte contraseñas antiguas en texto plano de la tabla usuarios a hash SHA-256 seguro.
     *
     * @param jdbc Cliente JDBC directo para ajustar columnas SQL de esquemas previos.
     * @param usuarioRepo Repositorio de usuarios para migrar hashes heredados de forma transparente.
     * @return CommandLineRunner ejecutado una sola vez al encender la aplicación.
     */
    @Bean
    CommandLineRunner ensureSchemaCompatibility(JdbcTemplate jdbc, UsuarioRepository usuarioRepo) {
        return args -> {
            // Intenta ampliar url_imagen en camara_imagenes si fue creada originalmente como TEXT (64 KB)
            try {
                jdbc.execute("ALTER TABLE camara_imagenes MODIFY COLUMN url_imagen LONGTEXT NOT NULL");
            } catch (Exception ignored) {
                // Si la columna ya es LONGTEXT o aún no aplica, se continúa sin interrumpir el arranque
            }
            // Intenta ampliar imagen_url en la tabla items a LONGTEXT
            try {
                jdbc.execute("ALTER TABLE items MODIFY COLUMN imagen_url LONGTEXT");
            } catch (Exception ignored) {
                // Se ignora cualquier error no crítico de alteración idempotente
            }
            // Recorre usuarios existentes para migrar contraseñas heredadas sin hash a SHA-256 con sal
            try {
                usuarioRepo.findAll().forEach(usuario -> {
                    String currentHash = usuario.getClaveHash();
                    // Verifica si la credencial almacenada aún está en texto plano
                    if (currentHash != null && !currentHash.isBlank() && PasswordUtils.needsUpgrade(currentHash)) {
                        // Reemplaza el texto plano por el resumen SHA-256 irreversible
                        usuario.setClaveHash(PasswordUtils.hashPassword(currentHash));
                        // Persiste la actualización segura en MySQL
                        usuarioRepo.save(usuario);
                    }
                });
            } catch (Exception ignored) {
                // Evita detener el servidor si la tabla aún está inicializándose
            }
        };
    }
}
