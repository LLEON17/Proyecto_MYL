// Paquete de controladores REST para tablas maestras y parametrización
package com.myl.seguridad.controller;

// Entidades maestras (Proveedor, Categoria, MedioPago, ConfiguracionEmpresa)
import com.myl.seguridad.model.*;
// Repositorios Spring Data JPA correspondientes a cada tabla maestra
import com.myl.seguridad.repository.*;
// Clases web de Spring para responder HTTP 200, 204 o 404 según el resultado
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controlador REST de catálogos maestros administrados por el rol Administrador:
 * - Proveedores (usados en precios de referencia y respaldo de garantías)
 * - Categorías de productos y servicios
 * - Medios de pago habilitados
 * - Configuración institucional y tributaria de la empresa M&L
 */
@RestController
@RequestMapping("/api")
public class MaestroController {

    // Repositorios requeridos para gestionar las cuatro tablas maestras
    private final ProveedorRepository proveedorRepo;
    private final CategoriaRepository categoriaRepo;
    private final MedioPagoRepository medioPagoRepo;
    private final ConfiguracionEmpresaRepository configRepo;

    /**
     * Inyección de dependencias por constructor para las cuatro tablas maestras.
     *
     * @param proveedorRepo Repositorio de proveedores.
     * @param categoriaRepo Repositorio de categorías.
     * @param medioPagoRepo Repositorio de medios de pago.
     * @param configRepo Repositorio de configuración general de M&L.
     */
    public MaestroController(
            ProveedorRepository proveedorRepo,
            CategoriaRepository categoriaRepo,
            MedioPagoRepository medioPagoRepo,
            ConfiguracionEmpresaRepository configRepo) {
        this.proveedorRepo = proveedorRepo;
        this.categoriaRepo = categoriaRepo;
        this.medioPagoRepo = medioPagoRepo;
        this.configRepo = configRepo;
    }

    // ==================== GESTIÓN DE PROVEEDORES ====================

    /**
     * Lista todos los proveedores registrados en MySQL.
     *
     * @return Lista completa de proveedores.
     */
    @GetMapping("/proveedores")
    @Transactional(readOnly = true)
    public List<Proveedor> listarProveedores() {
        return proveedorRepo.findAll();
    }

    /**
     * Registra un nuevo proveedor verificando que tenga razón social y ciudad.
     *
     * @param proveedor Objeto Proveedor recibido en JSON.
     * @return Proveedor guardado en MySQL.
     */
    @PostMapping("/proveedores")
    @Transactional
    public ResponseEntity<Proveedor> crearProveedor(@RequestBody Proveedor proveedor) {
        if (proveedor.getRazonSocial() == null || proveedor.getRazonSocial().isBlank()) {
            throw new IllegalArgumentException("La razón social del proveedor es obligatoria.");
        }
        // Si no se especifica ciudad, se asigna valor por defecto para cumplir NOT NULL
        if (proveedor.getCiudad() == null || proveedor.getCiudad().isBlank()) {
            proveedor.setCiudad("Nacional");
        }
        // Normaliza NIT vacío a null para no colisionar con restricción UNIQUE si no tiene NIT
        if (proveedor.getNit() != null && proveedor.getNit().isBlank()) {
            proveedor.setNit(null);
        }
        return ResponseEntity.ok(proveedorRepo.save(proveedor));
    }

    /**
     * Actualiza los datos comerciales y de contacto de un proveedor existente.
     *
     * @param id Identificador único del proveedor.
     * @param req Nuevos datos enviados desde el formulario modal.
     * @return HTTP 200 con proveedor actualizado o HTTP 404 si no existe.
     */
    @PutMapping("/proveedores/{id}")
    @Transactional
    public ResponseEntity<Proveedor> actualizarProveedor(@PathVariable Long id, @RequestBody Proveedor req) {
        return proveedorRepo.findById(id).map(p -> {
            // Actualiza cada campo editable manteniendo el ID original
            p.setNit((req.getNit() != null && req.getNit().isBlank()) ? null : req.getNit());
            p.setRazonSocial(req.getRazonSocial());
            p.setCiudad((req.getCiudad() != null && !req.getCiudad().isBlank()) ? req.getCiudad() : p.getCiudad());
            p.setContactoNombre(req.getContactoNombre());
            p.setTelefono(req.getTelefono());
            p.setCorreo(req.getCorreo());
            p.setDireccion(req.getDireccion());
            p.setEnlaceWeb(req.getEnlaceWeb());
            p.setCategoriaSuministro(req.getCategoriaSuministro());
            if (req.getActivo() != null) {
                p.setActivo(req.getActivo());
            }
            return ResponseEntity.ok(proveedorRepo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Elimina un proveedor por ID siempre que exista en MySQL.
     *
     * @param id ID del proveedor a eliminar.
     * @return HTTP 204 No Content si se eliminó o HTTP 404 si no existe.
     */
    @DeleteMapping("/proveedores/{id}")
    @Transactional
    public ResponseEntity<Void> eliminarProveedor(@PathVariable Long id) {
        if (!proveedorRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        proveedorRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== GESTIÓN DE CATEGORÍAS ====================

    /**
     * Lista las categorías de productos y servicios disponibles para ítems cotizables.
     *
     * @return Lista de categorías en MySQL.
     */
    @GetMapping("/categorias")
    @Transactional(readOnly = true)
    public List<Categoria> listarCategorias() {
        return categoriaRepo.findAll();
    }

    /**
     * Crea una nueva categoría normalizando su código a mayúsculas.
     *
     * @param categoria Entidad recibida en JSON.
     * @return Categoría creada.
     */
    @PostMapping("/categorias")
    @Transactional
    public ResponseEntity<Categoria> crearCategoria(@RequestBody Categoria categoria) {
        if (categoria.getNombre() == null || categoria.getNombre().isBlank()
                || categoria.getCodigo() == null || categoria.getCodigo().isBlank()) {
            throw new IllegalArgumentException("El código y nombre de la categoría son obligatorios.");
        }
        categoria.setCodigo(categoria.getCodigo().trim().toUpperCase());
        return ResponseEntity.ok(categoriaRepo.save(categoria));
    }

    /**
     * Modifica una categoría existente por ID.
     *
     * @param id ID de la categoría.
     * @param req Datos actualizados.
     * @return HTTP 200 con la categoría modificada o HTTP 404.
     */
    @PutMapping("/categorias/{id}")
    @Transactional
    public ResponseEntity<Categoria> actualizarCategoria(@PathVariable Long id, @RequestBody Categoria req) {
        return categoriaRepo.findById(id).map(c -> {
            c.setCodigo(req.getCodigo() != null ? req.getCodigo().trim().toUpperCase() : c.getCodigo());
            c.setNombre(req.getNombre());
            c.setDescripcion(req.getDescripcion());
            c.setTipo(req.getTipo());
            if (req.getActivo() != null) {
                c.setActivo(req.getActivo());
            }
            return ResponseEntity.ok(categoriaRepo.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ==================== MEDIOS DE PAGO ====================

    /**
     * Lista los medios de pago registrados (Nequi, Bancolombia, BBVA, Efectivo).
     *
     * @return Lista de medios de pago.
     */
    @GetMapping("/medios-pago")
    @Transactional(readOnly = true)
    public List<MedioPago> listarMediosPago() {
        return medioPagoRepo.findAll();
    }

    /**
     * Registra un nuevo medio de pago disponible para abonos.
     *
     * @param mp Entidad MedioPago.
     * @return Medio de pago almacenado en MySQL.
     */
    @PostMapping("/medios-pago")
    @Transactional
    public MedioPago crearMedioPago(@RequestBody MedioPago mp) {
        return medioPagoRepo.save(mp);
    }

    // ==================== CONFIGURACIÓN DE EMPRESA ====================

    /**
     * Obtiene el registro único de configuración empresarial y tributaria (Código 49 RUT).
     *
     * @return Configuración encontrada o 404 si la tabla aún está vacía.
     */
    @GetMapping("/configuracion")
    @Transactional(readOnly = true)
    public ResponseEntity<ConfiguracionEmpresa> obtenerConfiguracion() {
        return configRepo.findAll().stream().findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Actualiza los datos legales y de contacto usados en membretes de cotizaciones y cuentas de cobro.
     *
     * @param id ID de la fila de configuración.
     * @param req Nuevos parámetros corporativos.
     * @return Configuración actualizada o HTTP 404 si no existe.
     */
    @PutMapping("/configuracion/{id}")
    @Transactional
    public ResponseEntity<ConfiguracionEmpresa> actualizarConfiguracion(
            @PathVariable Long id, @RequestBody ConfiguracionEmpresa req) {
        return configRepo.findById(id).map(cfg -> {
            cfg.setNombreComercial(req.getNombreComercial());
            cfg.setNombrePrestador(req.getNombrePrestador());
            cfg.setNumeroDocumento(req.getNumeroDocumento());
            cfg.setRegimenTributario(req.getRegimenTributario());
            cfg.setDireccion(req.getDireccion());
            cfg.setTelefono(req.getTelefono());
            return ResponseEntity.ok(configRepo.save(cfg));
        }).orElse(ResponseEntity.notFound().build());
    }
}
