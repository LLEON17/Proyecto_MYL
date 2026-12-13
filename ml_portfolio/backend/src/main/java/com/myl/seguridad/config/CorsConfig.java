// Paquete de configuración web del servidor backend
package com.myl.seguridad.config;

// Anotaciones de configuración de Spring para registrar beans administrados
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
// Interfaces MVC de Spring Web para CORS, archivos estáticos del frontend y ruta raíz "/"
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Configuración global de CORS (Cross-Origin Resource Sharing) y servicio web estático.
 * Permite que el frontend funcione tanto al abrirse desde archivos locales (file:// o Live Server)
 * como al servirse directamente desde Spring Boot en http://localhost:8080/ o mediante un JAR portable.
 */
@Configuration
public class CorsConfig {

    /**
     * Define las reglas de acceso HTTP entre dominios y publica la carpeta frontend/.
     *
     * @return Implementación personalizada de WebMvcConfigurer.
     */
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {

            /**
             * Habilita peticiones REST desde el navegador hacia /api/** sin bloqueos CORS.
             *
             * @param registry Registro central de reglas CORS de Spring MVC.
             */
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                // Aplica CORS únicamente a las rutas de la API REST
                registry.addMapping("/api/**")
                        // Permite peticiones desde file://, localhost u otro puerto en la red local
                        .allowedOriginPatterns("*")
                        // Métodos HTTP autorizados por la arquitectura REST del proyecto
                        .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                        // Permite encabezados estándar como Content-Type y Authorization
                        .allowedHeaders("*")
                        // No requiere cookies de sesión entre orígenes distintos
                        .allowCredentials(false);
            }

            /**
             * Publica los archivos HTML, CSS, JS e imágenes de la carpeta frontend/ en la raíz web.
             * Busca en varias ubicaciones relativas para soportar ejecución desde el IDE, terminal o JAR.
             *
             * @param registry Registro de manejadores de recursos estáticos.
             */
            @Override
            public void addResourceHandlers(ResourceHandlerRegistry registry) {
                // Mapea todas las rutas no-API para entregar archivos estáticos del frontend
                registry.addResourceHandler("/**")
                        // 1) Si el backend se ejecuta desde la raíz del proyecto
                        // 2) Si se ejecuta dentro de backend/ (ej. mvn spring-boot:run o IDE)
                        // 3) Si se empaquetó en un JAR portable (classpath:/static/)
                        .addResourceLocations(
                                "file:./frontend/",
                                "file:../frontend/",
                                "classpath:/static/"
                        );
            }

            /**
             * Redirige internamente la ruta raíz "/" hacia la página pública "index.html".
             *
             * @param registry Registro de controladores simples de vistas.
             */
            @Override
            public void addViewControllers(ViewControllerRegistry registry) {
                // Al entrar a http://localhost:8080/ muestra directamente index.html
                registry.addViewController("/").setViewName("forward:/index.html");
            }
        };
    }
}
