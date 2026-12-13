// Paquete de controladores REST de la aplicación
package com.myl.seguridad.controller;

// Entidades Cliente y Sucursal (relación uno a muchos normalizada en MySQL)
import com.myl.seguridad.model.Cliente;
import com.myl.seguridad.model.Sucursal;
// Repositorios JPA para clientes y sus sedes/sucursales
import com.myl.seguridad.repository.ClienteRepository;
import com.myl.seguridad.repository.SucursalRepository;
// Utilidades HTTP y transaccionales de Spring Framework
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST del módulo CRM de Clientes y Sucursales (RF-19 a RF-26).
 * Expone endpoints bajo /api/clientes para consultar, crear, editar y añadir sedes.
 */
@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    // Repositorios inyectados mediante constructor
    private final ClienteRepository clienteRepo;
    private final SucursalRepository sucursalRepo;

    /**
     * Constructor para inyección de dependencias de Cliente y Sucursal.
     *
     * @param clienteRepo Repositorio principal de clientes.
     * @param sucursalRepo Repositorio de sedes asociadas a clientes.
     */
    public ClienteController(ClienteRepository clienteRepo, SucursalRepository sucursalRepo) {
        this.clienteRepo = clienteRepo;
        this.sucursalRepo = sucursalRepo;
    }

    /**
     * GET /api/clientes: lista todos los clientes junto con sus sucursales cargadas en sesión.
     *
     * @return Lista completa de clientes registrados en MySQL.
     */
    @GetMapping
    @Transactional(readOnly = true) // Mantiene abierta la sesión Hibernate al serializar sedes lazy/eager
    public List<Cliente> listarClientes() {
        return clienteRepo.findAll();
    }

    /**
     * POST /api/clientes: registra un cliente nuevo verificando que no exista duplicidad de NIT/Cédula.
     * Si el cliente incluye sucursales hijas, vincula la referencia bidireccional antes de guardar.
     *
     * @param cliente Entidad Cliente enviada desde el formulario del portal.
     * @return HTTP 200 con cliente guardado o HTTP 409 Conflict si el documento ya existe.
     */
    @PostMapping
    @Transactional
    public ResponseEntity<?> crearCliente(@RequestBody Cliente cliente) {
        // Verifica datos esenciales antes de consultar o insertar en MySQL
        if (cliente.getNitCedula() == null || cliente.getNitCedula().isBlank()
                || cliente.getRazonSocial() == null || cliente.getRazonSocial().isBlank()) {
            throw new IllegalArgumentException("El NIT/Cédula y la Razón Social del cliente son obligatorios.");
        }
        // Impide duplicados de documento retornando código HTTP 409 Conflict (RF-21)
        if (clienteRepo.findByNitCedula(cliente.getNitCedula().trim()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Ya existe un cliente registrado con el NIT/Cédula " + cliente.getNitCedula()));
        }
        // Asigna el padre Cliente a cada sucursal hija para respetar la FK cliente_id en MySQL
        if (cliente.getSedes() != null) {
            cliente.getSedes().forEach(s -> s.setCliente(cliente));
        }
        return ResponseEntity.ok(clienteRepo.save(cliente));
    }

    /**
     * PUT /api/clientes/{id}: actualiza la información de contacto, dirección y estado de un cliente.
     *
     * @param id Identificador único del cliente.
     * @param req Objeto con los campos actualizados.
     * @return HTTP 200 con cliente actualizado o HTTP 404 si no existe.
     */
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<Cliente> actualizarCliente(@PathVariable Long id, @RequestBody Cliente req) {
        return clienteRepo.findById(id).map(c -> {
            // Actualiza únicamente atributos modificables manteniendo el nitCedula histórico
            c.setRazonSocial(req.getRazonSocial());
            c.setTipoCliente(req.getTipoCliente());
            c.setCiudad(req.getCiudad());
            c.setDireccionPrincipal(req.getDireccionPrincipal());
            c.setTelefono(req.getTelefono());
            c.setCorreo(req.getCorreo());
            c.setPersonaContacto(req.getPersonaContacto());
            if (req.getActivo() != null) {
                c.setActivo(req.getActivo());
            }
            return ResponseEntity.ok(clienteRepo.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * POST /api/clientes/{id}/sedes: agrega una nueva sucursal o punto de trabajo a un cliente.
     *
     * @param id Identificador del cliente propietario de la sede.
     * @param sede Datos de la sucursal a crear.
     * @return Sucursal guardada en MySQL o HTTP 404 si el cliente no existe.
     */
    @PostMapping("/{id}/sedes")
    @Transactional
    public ResponseEntity<Sucursal> agregarSede(@PathVariable Long id, @RequestBody Sucursal sede) {
        return clienteRepo.findById(id).map(cli -> {
            // Enlaza la sede al cliente padre encontrado
            sede.setCliente(cli);
            return ResponseEntity.ok(sucursalRepo.save(sede));
        }).orElse(ResponseEntity.notFound().build());
    }
}
