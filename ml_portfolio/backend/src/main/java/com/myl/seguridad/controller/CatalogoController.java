// Paquete de controladores REST del dominio comercial, técnico y catálogo
package com.myl.seguridad.controller;

// Entidades de catálogo, precios de referencia y cámaras del sitio web público
import com.myl.seguridad.model.*;
// Repositorios JPA para consultar y persistir ítems, cámaras, categorías, proveedores y precios
import com.myl.seguridad.repository.*;
// Utilidades centralizadas para extraer y validar campos de payloads JSON de manera segura
import com.myl.seguridad.util.RequestMapperUtils;
// Anotaciones HTTP y transaccionales de Spring Boot
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

/**
 * Controlador REST del catálogo operativo e inventario comercial:
 * - Ítems cotizables internos y sus precios comparativos por proveedor (RF-27 a RF-32)
 * - Catálogo público de cámaras de seguridad sincronizado entre el portal y index.html (RF-08 a RF-11)
 */
@RestController
@RequestMapping("/api")
public class CatalogoController {

    // Repositorios inyectados mediante constructor
    private final ItemRepository itemRepo;
    private final CamaraRepository camaraRepo;
    private final CategoriaRepository categoriaRepo;
    private final ProveedorRepository proveedorRepo;
    private final PrecioReferenciaRepository precioRepo;

    /**
     * Constructor principal con todas las dependencias de catálogo.
     *
     * @param itemRepo Repositorio de ítems cotizables.
     * @param camaraRepo Repositorio del catálogo público de cámaras.
     * @param categoriaRepo Repositorio de categorías parametrizadas.
     * @param proveedorRepo Repositorio de proveedores comerciales.
     * @param precioRepo Repositorio de precios de referencia históricos.
     */
    public CatalogoController(
            ItemRepository itemRepo,
            CamaraRepository camaraRepo,
            CategoriaRepository categoriaRepo,
            ProveedorRepository proveedorRepo,
            PrecioReferenciaRepository precioRepo) {
        this.itemRepo = itemRepo;
        this.camaraRepo = camaraRepo;
        this.categoriaRepo = categoriaRepo;
        this.proveedorRepo = proveedorRepo;
        this.precioRepo = precioRepo;
    }

    // ==================== GESTIÓN DE ÍTEMS Y PRECIOS DE REFERENCIA ====================

    /**
     * GET /api/items: retorna todos los ítems cotizables junto con su categoría y precios por tienda.
     *
     * @return Lista completa de ítems registrados en MySQL.
     */
    @GetMapping("/items")
    @Transactional(readOnly = true)
    public List<Item> listarItems() {
        return itemRepo.findAll();
    }

    /**
     * POST /api/items: registra un ítem nuevo (producto o servicio) y opcionalmente su primer precio de referencia.
     * Acepta tanto "categoriaId" numérico como "categoriaNombre" textual para máxima flexibilidad.
     *
     * @param body Carga JSON enviada desde el modal de ítem en app.js.
     * @return Ítem guardado con su categoría y precio inicial en MySQL.
     */
    @PostMapping("/items")
    @Transactional
    public ResponseEntity<Item> crearItem(@RequestBody Map<String, Object> body) {
        // Valida que al menos venga el nombre del ítem
        String nombre = RequestMapperUtils.getText(body, "nombre", "");
        if (nombre.isEmpty()) {
            throw new IllegalArgumentException("El nombre del ítem es obligatorio.");
        }

        // Construye la entidad Item normalizando código único y valores monetarios
        Item item = new Item();
        item.setCodigo(RequestMapperUtils.getText(body, "codigo", "ITM-" + System.currentTimeMillis()).toUpperCase());
        item.setNombre(nombre);
        item.setDescripcion(RequestMapperUtils.getText(body, "descripcion", nombre));
        item.setUnidadMedida(RequestMapperUtils.getText(body, "unidadMedida", "unidad"));
        item.setPrecioBase(RequestMapperUtils.parseBigDecimal(body.get("precioBase"), BigDecimal.ZERO));
        item.setEsCamara(Boolean.TRUE.equals(body.get("esCamara")));
        item.setImagenUrl((String) body.get("imagenUrl"));
        item.setActivo(true);

        // Resuelve la categoría por ID numérico, luego por nombre exacto o usa la primera disponible
        Categoria cat = null;
        Long categoriaId = RequestMapperUtils.parseOptionalId(body.get("categoriaId"));
        if (categoriaId != null) {
            cat = categoriaRepo.findById(categoriaId).orElse(null);
        }
        String categoriaNombre = RequestMapperUtils.getText(body, "categoriaNombre", "");
        if (cat == null && !categoriaNombre.isEmpty()) {
            cat = categoriaRepo.findByNombreIgnoreCase(categoriaNombre).orElse(null);
        }
        if (cat == null) {
            cat = categoriaRepo.findAll().stream().findFirst()
                    .orElseThrow(() -> new NoSuchElementException("No existen categorías creadas en MySQL."));
        }
        item.setCategoria(cat);

        // Persiste el ítem principal antes de crear precios de referencia dependientes
        Item guardado = itemRepo.save(item);

        // Si el administrador seleccionó un proveedor inicial, registra automáticamente el precio de referencia
        Long provId = RequestMapperUtils.parseOptionalId(body.get("proveedorId"));
        if (provId != null && item.getPrecioBase().compareTo(BigDecimal.ZERO) >= 0) {
            Proveedor prov = proveedorRepo.findById(provId).orElse(null);
            if (prov != null) {
                PrecioReferencia pr = new PrecioReferencia();
                pr.setItem(guardado);
                pr.setProveedor(prov);
                pr.setValor(item.getPrecioBase());
                pr.setFechaConsulta(LocalDate.now());
                pr.setEsVigente(true);
                precioRepo.save(pr);
            }
        }
        // Recarga la entidad actualizada para incluir la relación de precios en la respuesta JSON
        return ResponseEntity.ok(itemRepo.findById(guardado.getId()).orElse(guardado));
    }

    /**
     * POST /api/items/{id}/precios: agrega un nuevo precio de referencia comparado por proveedor (RF-29).
     *
     * @param id Identificador del ítem al cual se asocia el precio.
     * @param body JSON con proveedorId, valor, fechaConsulta opcional y urlReferencia.
     * @return Registro de PrecioReferencia creado o HTTP 404 si el ítem no existe.
     */
    @PostMapping("/items/{id}/precios")
    @Transactional
    public ResponseEntity<PrecioReferencia> agregarPrecioReferencia(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        Item item = itemRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("No se encontró el ítem con ID " + id));

        // Valida proveedor obligatorio y valor monetario positivo
        Long provId = RequestMapperUtils.requireId(body, "proveedorId", "Proveedor");
        Proveedor prov = proveedorRepo.findById(provId)
                .orElseThrow(() -> new NoSuchElementException("No existe el proveedor con ID " + provId));

        BigDecimal valor = RequestMapperUtils.parseBigDecimal(body.get("valor"), BigDecimal.ZERO);
        if (valor.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("El valor de referencia debe ser mayor a cero.");
        }

        // Crea la fila en precios_referencia con fecha actual si no fue enviada
        PrecioReferencia pr = new PrecioReferencia();
        pr.setItem(item);
        pr.setProveedor(prov);
        pr.setValor(valor);
        pr.setFechaConsulta(RequestMapperUtils.parseDate(body.get("fechaConsulta"), LocalDate.now()));
        pr.setUrlReferencia(RequestMapperUtils.truncate(RequestMapperUtils.getText(body, "urlReferencia", ""), 255));
        pr.setEsVigente(true);

        return ResponseEntity.ok(precioRepo.save(pr));
    }

    // ==================== CATÁLOGO PÚBLICO DE CÁMARAS ====================

    /**
     * GET /api/camaras: lista todas las cámaras (activas y ocultas) para el panel de administración.
     *
     * @return Lista completa de cámaras en MySQL.
     */
    @GetMapping("/camaras")
    @Transactional(readOnly = true)
    public List<Camara> listarCamaras() {
        return camaraRepo.findAll();
    }

    /**
     * GET /api/catalogo-publico: devuelve exclusivamente cámaras activas para renderizar index.html.
     *
     * @return Lista filtrada de cámaras con activaEnCatalogo = true.
     */
    @GetMapping("/catalogo-publico")
    @Transactional(readOnly = true)
    public List<Camara> listarCatalogoPublico() {
        return camaraRepo.findByActivaEnCatalogoTrue();
    }

    /**
     * POST /api/camaras: crea o actualiza una cámara web, su Item maestro vinculado (FK NOT NULL),
     * sus imágenes en galería y sus requisitos técnicos recomendados.
     *
     * @param body JSON recibido desde el formulario #form-camara en app.js.
     * @return Cámara persistida en MySQL lista para mostrarse en web pública e inventario.
     */
    @PostMapping("/camaras")
    @Transactional
    public ResponseEntity<Camara> crearOActualizarCamara(@RequestBody Map<String, Object> body) {
        // Si viene un ID numérico válido recupera la cámara para edición; de lo contrario crea una nueva
        Long existingId = RequestMapperUtils.parseOptionalId(body.get("id"));
        Camara camara = (existingId != null)
                ? camaraRepo.findById(existingId).orElseGet(Camara::new)
                : new Camara();

        String modelo = RequestMapperUtils.getText(body, "modelo", "Cámara Web");
        String imgPrincipal = RequestMapperUtils.getText(body, "imagenPrincipal", "");
        String descComercial = RequestMapperUtils.getText(body, "descripcionComercial", "");

        // Si enviaron itemId explícito intenta enlazarlo
        Long itemId = RequestMapperUtils.parseOptionalId(body.get("itemId"));
        if (itemId != null) {
            itemRepo.findById(itemId).ifPresent(camara::setItem);
        }

        // Garantiza que camaras.item_id NOT NULL tenga siempre un ítem maestro asociado
        if (camara.getItem() == null) {
            Categoria catCam = categoriaRepo.findByNombreIgnoreCase("Cámaras")
                    .orElseGet(() -> categoriaRepo.findAll().stream().findFirst()
                            .orElseThrow(() -> new NoSuchElementException("Debe existir al menos una categoría registrada.")));
            Item linkedItem = new Item();
            linkedItem.setCodigo("CAM-WEB-" + (System.currentTimeMillis() % 1000000));
            linkedItem.setCategoria(catCam);
            linkedItem.setNombre(RequestMapperUtils.truncate(modelo, 180));
            linkedItem.setDescripcion(descComercial);
            linkedItem.setUnidadMedida("unidad");
            linkedItem.setPrecioBase(BigDecimal.ZERO);
            linkedItem.setEsCamara(true);
            linkedItem.setImagenUrl(imgPrincipal);
            linkedItem.setActivo(true);
            camara.setItem(itemRepo.save(linkedItem));
        } else if (!imgPrincipal.isEmpty()) {
            // Sincroniza la imagen principal actualizada en el ítem enlazado
            camara.getItem().setImagenUrl(imgPrincipal);
            itemRepo.save(camara.getItem());
        }

        // Asigna especificaciones técnicas visibles en las tarjetas del catálogo
        camara.setModelo(RequestMapperUtils.truncate(modelo, 160));
        camara.setUbicacion(RequestMapperUtils.getText(body, "ubicacion", "interior"));
        camara.setTecnologia(RequestMapperUtils.getText(body, "tecnologia", "IP"));
        camara.setResolucion(RequestMapperUtils.getText(body, "resolucion", "Full HD 1080p"));
        camara.setConectividadWifi(RequestMapperUtils.getText(body, "conectividadWifi", ""));
        camara.setVisionNocturna(RequestMapperUtils.getText(body, "visionNocturna", ""));
        camara.setEspacioRecomendado(RequestMapperUtils.getText(body, "espacioRecomendado", ""));
        camara.setDescripcionComercial(descComercial);

        // Determina visibilidad en la web pública (por defecto activa = true)
        Object activeFlag = body.get("activaEnCatalogo");
        camara.setActivaEnCatalogo(activeFlag == null || Boolean.parseBoolean(activeFlag.toString()));

        // Reemplaza limpiamente las imágenes hijas aprovechando orphanRemoval=true en JPA
        camara.getImagenes().clear();
        Object imgsObj = body.get("imagenes");
        if (imgsObj instanceof List<?> imgList && !imgList.isEmpty()) {
            int order = 1;
            for (Object u : imgList) {
                if (u == null || u.toString().isBlank()) continue;
                CamaraImagen ci = new CamaraImagen();
                ci.setCamara(camara);
                ci.setUrlImagen(u.toString().trim());
                ci.setOrdenVisual(order);
                ci.setEsPrincipal(order == 1);
                camara.getImagenes().add(ci);
                order++;
            }
        } else if (!imgPrincipal.isEmpty()) {
            CamaraImagen ci = new CamaraImagen();
            ci.setCamara(camara);
            ci.setUrlImagen(imgPrincipal);
            ci.setOrdenVisual(1);
            ci.setEsPrincipal(true);
            camara.getImagenes().add(ci);
        }

        // Reemplaza la lista normalizada 1FN de requisitos de instalación/uso
        camara.getRequisitos().clear();
        Object reqsObj = body.get("requisitosUso");
        if (reqsObj instanceof List<?> reqList) {
            for (Object r : reqList) {
                if (r == null || r.toString().isBlank()) continue;
                CamaraRequisito cr = new CamaraRequisito();
                cr.setCamara(camara);
                cr.setDescripcionRequisito(RequestMapperUtils.truncate(r.toString(), 255));
                cr.setIncluidoEnCaja(false);
                camara.getRequisitos().add(cr);
            }
        }

        // Guarda en cascada cámara, imágenes y requisitos dentro de MySQL
        return ResponseEntity.ok(camaraRepo.save(camara));
    }

    /**
     * PATCH /api/camaras/{id}/estado: activa u oculta una cámara del catálogo público sin borrarla.
     *
     * @param id Identificador único de la cámara.
     * @param body Mapa opcional con "activaEnCatalogo"; si se omite, invierte el estado actual.
     * @return Cámara actualizada o HTTP 404 si no existe.
     */
    @PatchMapping("/camaras/{id}/estado")
    @Transactional
    public ResponseEntity<Camara> alternarEstadoCamara(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body) {
        return camaraRepo.findById(id).map(c -> {
            if (body != null && body.containsKey("activaEnCatalogo")) {
                c.setActivaEnCatalogo(Boolean.parseBoolean(String.valueOf(body.get("activaEnCatalogo"))));
            } else {
                c.setActivaEnCatalogo(!Boolean.TRUE.equals(c.getActivaEnCatalogo()));
            }
            return ResponseEntity.ok(camaraRepo.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }
}
