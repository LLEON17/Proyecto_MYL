// Paquete de controladores REST encargados de exponer los endpoints HTTP /api/...
package com.myl.seguridad.controller;

// Entidades de dominio involucradas en autenticación, roles y trazabilidad de accesos
import com.myl.seguridad.model.AuditoriaLog;
import com.myl.seguridad.model.Rol;
import com.myl.seguridad.model.Usuario;
// Repositorios JPA para consultar usuarios, roles y guardar eventos de auditoría
import com.myl.seguridad.repository.AuditoriaLogRepository;
import com.myl.seguridad.repository.RolRepository;
import com.myl.seguridad.repository.UsuarioRepository;
// Utilidad criptográfica SHA-256 con sal para validar credenciales de manera segura
import com.myl.seguridad.util.PasswordUtils;
// Clases HTTP y anotaciones Spring Web para definir rutas REST
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST encargado de la autenticación al portal interno, administración de roles
 * independientes (3FN) y consulta segura del personal técnico/administrativo.
 */
@RestController // Indica que cada método devuelve JSON directamente en el cuerpo HTTP
@RequestMapping("/api") // Prefijo común para todos los endpoints de este controlador
public class AuthController {

    // Dependencias inmutables inyectadas por constructor
    private final UsuarioRepository usuarioRepo;
    private final RolRepository rolRepo;
    private final AuditoriaLogRepository auditoriaRepo;

    /**
     * Constructor principal con inyección de repositorios JPA.
     *
     * @param usuarioRepo Repositorio de usuarios del sistema.
     * @param rolRepo Repositorio de roles parametrizados.
     * @param auditoriaRepo Repositorio de bitácora de auditoría.
     */
    public AuthController(UsuarioRepository usuarioRepo, RolRepository rolRepo, AuditoriaLogRepository auditoriaRepo) {
        this.usuarioRepo = usuarioRepo;
        this.rolRepo = rolRepo;
        this.auditoriaRepo = auditoriaRepo;
    }

    /**
     * Endpoint POST /api/auth/login: valida correo, estado activo y contraseña SHA-256.
     * No devuelve claveHash ni cédula al navegador (principio de mínimo privilegio en respuestas).
     *
     * @param credentials Mapa JSON con "correo" y "clave".
     * @return HTTP 200 con perfil sanitizado si es válido, o HTTP 401 genérico si falla.
     */
    @PostMapping("/auth/login")
    @Transactional // Permite actualizar automáticamente hashes heredados y guardar auditoría
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        // Extrae correo y clave de forma nula-segura eliminando espacios laterales
        String correo = credentials != null ? credentials.getOrDefault("correo", "").trim() : "";
        String clave = credentials != null ? credentials.getOrDefault("clave", "").trim() : "";

        // Busca al usuario por correo sin importar mayúsculas, verifica activo=true y valida clave
        return usuarioRepo.findByCorreoIgnoreCase(correo)
                .filter(u -> Boolean.TRUE.equals(u.getActivo()) && PasswordUtils.matches(clave, u.getClaveHash()))
                .<ResponseEntity<?>>map(user -> {
                    // Si el usuario provenía de un dato semilla sin hashear, lo migra a SHA-256 ahora mismo
                    if (PasswordUtils.needsUpgrade(user.getClaveHash())) {
                        user.setClaveHash(PasswordUtils.hashPassword(clave));
                        usuarioRepo.save(user);
                    }

                    // Obtiene el código de rol de forma segura evitando NullPointerException
                    String rolCodigo = (user.getRol() != null && user.getRol().getCodigo() != null)
                            ? user.getRol().getCodigo()
                            : "ADMIN";

                    // Registra el acceso exitoso en la tabla auditoria (RF-78)
                    AuditoriaLog log = new AuditoriaLog();
                    log.setUsuario(user);
                    log.setUsuarioNombre(user.getNombre());
                    log.setAccion("Inicio de sesión");
                    log.setModulo("Seguridad");
                    log.setDetalle("Acceso autorizado con rol " + rolCodigo);
                    auditoriaRepo.save(log);

                    // Retorna solo los campos seguros necesarios para la sesión del portal interno
                    return ResponseEntity.ok(Map.of(
                            "id", user.getId(),
                            "nombre", user.getNombre(),
                            "correo", user.getCorreo(),
                            "rol", rolCodigo.equalsIgnoreCase("TECNICO") ? "tecnico" : "admin",
                            "cargo", user.getCargo() != null ? user.getCargo() : "",
                            "firmaUrl", user.getFirmaUrl() != null ? user.getFirmaUrl() : ""
                    ));
                })
                // Mensaje uniforme de error para no revelar si falló el correo o la contraseña (RF-76)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Credenciales incorrectas o usuario inactivo.")));
    }

    /**
     * Endpoint GET /api/roles: lista los roles configurados en la tabla independiente roles (3FN).
     *
     * @return Lista completa de roles registrados en MySQL.
     */
    @GetMapping("/roles")
    @Transactional(readOnly = true)
    public List<Rol> listarRoles() {
        return rolRepo.findAll();
    }

    /**
     * Endpoint POST /api/roles: crea un nuevo rol operativo parametrizable.
     *
     * @param rol Objeto JSON mapeado a la entidad Rol.
     * @return Rol persistido con su ID generado.
     */
    @PostMapping("/roles")
    @Transactional
    public ResponseEntity<Rol> crearRol(@RequestBody Rol rol) {
        // Valida campos mínimos antes de guardar en MySQL
        if (rol.getCodigo() == null || rol.getCodigo().isBlank() || rol.getNombre() == null || rol.getNombre().isBlank()) {
            throw new IllegalArgumentException("El código y el nombre del rol son obligatorios.");
        }
        // Normaliza el código del rol a mayúsculas para consistencia en consultas
        rol.setCodigo(rol.getCodigo().trim().toUpperCase());
        return ResponseEntity.ok(rolRepo.save(rol));
    }

    /**
     * Endpoint GET /api/usuarios: devuelve el listado de usuarios sin exponer claveHash ni cédula.
     *
     * @return Lista de entidades Usuario (con campos sensibles bloqueados por @JsonProperty).
     */
    @GetMapping("/usuarios")
    @Transactional(readOnly = true)
    public List<Usuario> listarUsuarios() {
        return usuarioRepo.findAll();
    }

    /**
     * Endpoint GET /api/usuarios/tecnicos: filtra únicamente los usuarios con rol TECNICO.
     *
     * @return Lista de técnicos disponibles para asignar en órdenes de servicio y visitas.
     */
    @GetMapping("/usuarios/tecnicos")
    @Transactional(readOnly = true)
    public List<Usuario> listarTecnicos() {
        return usuarioRepo.findByRolCodigoIgnoreCase("TECNICO");
    }
}
