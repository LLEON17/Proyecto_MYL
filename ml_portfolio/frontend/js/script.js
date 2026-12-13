document.addEventListener('DOMContentLoaded', async () => {

    /* ==========================================================================
       1. Mobile Navigation Menu Toggle
       ========================================================================== */
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    /* ==========================================================================
       2. Sticky Header and Scroll Spy (Active Links)
       ========================================================================== */
    const header = document.querySelector('.header');
    const sections = document.querySelectorAll('section');

    const handleScroll = () => {
        // Sticky header class
        if (header) {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        // Active link scroll spy
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120; // offset header height
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        if (currentSectionId) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentSectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger initial call on load

    /* ==========================================================================
       3. Interactive Formateo Checklist Tracker (SRV-01)
       ========================================================================== */
    const checklistBoxes = document.querySelectorAll('.checklist-box');
    const progressBarFill = document.getElementById('checklist-progress');
    const progressPercentText = document.getElementById('progress-percent');
    const resetChecklistBtn = document.getElementById('reset-checklist');

    const updateChecklistProgress = () => {
        const total = checklistBoxes.length;
        if (total === 0) return;

        const checkedCount = Array.from(checkboxesTarget()).filter(box => box.checked).length;
        const percentage = Math.round((checkedCount / total) * 100);

        if (progressBarFill && progressPercentText) {
            progressBarFill.style.width = `${percentage}%`;
            progressPercentText.textContent = `${percentage}%`;
        }
    };

    function checkboxesTarget() {
        return checklistBoxes;
    }

    // Attach listeners to checkboxes
    checkBoxesTarget().forEach(box => {
        box.addEventListener('change', updateChecklistProgress);
    });

    // Reset Checklist to Default Initial Values
    if (resetChecklistBtn) {
        resetChecklistBtn.addEventListener('click', () => {
            checkBoxesTarget().forEach((box, index) => {
                // Default: First 2 checked (as placeholder defaults), rest unchecked
                box.checked = (index < 2);
            });
            updateChecklistProgress();
        });
    }

    function checkBoxesTarget() {
        return checklistBoxes;
    }

    // Initialize progress bar on load
    updateChecklistProgress();

    /* ==========================================================================
       4. Interactive Budget Estimator (Cotizador Form -> WhatsApp)
       ========================================================================== */
    const quoteForm = document.getElementById('quote-form');
    const clientNameInput = document.getElementById('client-name');
    const clientSectorSelect = document.getElementById('client-sector');
    const quoteDescTextarea = document.getElementById('quote-desc');
    const previewTextDiv = document.getElementById('quote-preview-text');
    const btnSendWhatsapp = document.getElementById('btn-send-whatsapp');
    const btnCopyQuote = document.getElementById('btn-copy-quote');

    // Helper to extract checked services
    const getSelectedServices = () => {
        const checkedServices = [];
        const checkedBoxes = document.querySelectorAll('input[name="services"]:checked');
        checkedBoxes.forEach(box => {
            checkedServices.push(box.value);
        });
        return checkedServices;
    };

    // Helper to get checked radio value
    const getSelectedModality = () => {
        const checkedRadio = document.querySelector('input[name="modality"]:checked');
        return checkedRadio ? checkedRadio.value : 'Por Proyecto';
    };

    // Build the quote summary string
    const buildQuoteSummary = () => {
        const clientName = clientNameInput.value.trim() || '[Tu Nombre o Empresa]';
        const sector = clientSectorSelect.value;
        const modality = getSelectedModality();
        const services = getSelectedServices();
        const details = quoteDescTextarea.value.trim();

        let summary = `*M&L · SOLICITUD DE DIAGNÓSTICO*\n`;
        summary += `----------------------------------------\n`;
        summary += `*Cliente:* ${clientName}\n`;
        summary += `*Sector:* ${sector}\n`;
        summary += `*Modalidad:* ${modality}\n\n`;

        if (services.length > 0) {
            summary += `*Servicios requeridos:*\n`;
            services.forEach(srv => {
                summary += `- ${srv}\n`;
            });
        } else {
            summary += `*Servicios requeridos:* [Ninguno seleccionado]\n`;
        }

        if (details) {
            summary += `\n*Detalles del caso:*\n${details}\n`;
        } else {
            summary += `\n*Detalles del caso:* Visita inicial para levantamiento e informe técnico.\n`;
        }
        
        summary += `----------------------------------------\n`;
        summary += `Generado desde el cotizador web de M&L`;

        return summary;
    };

    // Update live preview block
    const updateQuotePreview = () => {
        if (previewTextDiv) {
            previewTextDiv.textContent = buildQuoteSummary();
        }
    };

    // Event listeners to form inputs for live update
    const formInputs = [
        clientNameInput,
        clientSectorSelect,
        quoteDescTextarea
    ];

    formInputs.forEach(input => {
        if (input) input.addEventListener('input', updateQuotePreview);
    });

    // Checkboxes
    document.querySelectorAll('input[name="services"]').forEach(box => {
        box.addEventListener('change', updateQuotePreview);
    });

    // Radios
    document.querySelectorAll('input[name="modality"]').forEach(radio => {
        radio.addEventListener('change', updateQuotePreview);
    });

    // Initial call to setup preview
    updateQuotePreview();

    // Enviar a WhatsApp
    if (btnSendWhatsapp) {
        btnSendWhatsapp.addEventListener('click', () => {
            if (!clientNameInput.value.trim()) {
                clientNameInput.focus();
                clientNameInput.style.borderColor = '#ef4444';
                clientNameInput.placeholder = 'Ingresa tu nombre o empresa aquí primero';
                setTimeout(() => { clientNameInput.style.borderColor = ''; }, 2500);
                return;
            }

            const message = buildQuoteSummary();
            const phoneNumber = '573164104104'; // M&L WhatsApp Phone Number
            const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
            
            window.open(whatsappUrl, '_blank');
        });
    }

    // Copiar al Portapapeles (con respaldo para orígenes file://)
    if (btnCopyQuote) {
        const showCopySuccess = () => {
            const originalText = btnCopyQuote.innerHTML;
            btnCopyQuote.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> ¡Copiado!`;
            btnCopyQuote.style.backgroundColor = 'var(--color-success)';
            btnCopyQuote.style.borderColor = 'var(--color-success)';

            setTimeout(() => {
                btnCopyQuote.innerHTML = originalText;
                btnCopyQuote.style.backgroundColor = '';
                btnCopyQuote.style.borderColor = '';
            }, 2000);
        };

        btnCopyQuote.addEventListener('click', () => {
            const textToCopy = buildQuoteSummary();

            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(textToCopy).then(showCopySuccess).catch(() => {
                    const ta = document.createElement('textarea');
                    ta.value = textToCopy;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    document.body.removeChild(ta);
                    showCopySuccess();
                });
            } else {
                const ta = document.createElement('textarea');
                ta.value = textToCopy;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                showCopySuccess();
            }
        });
    }

    /* ==========================================================================
       5. Digital Solutions Banner Integration
       ========================================================================== */
    const btnSelectWeb = document.getElementById('btn-select-web');
    if (btnSelectWeb) {
        btnSelectWeb.addEventListener('click', (e) => {
            e.preventDefault();
            // Scroll to form section
            const cotizadorSection = document.getElementById('cotizador');
            if (cotizadorSection) {
                cotizadorSection.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Check the WEB checkbox
            const webCheckbox = document.querySelector('input[value="Soluciones Digitales: Páginas Web"]');
            if (webCheckbox) {
                webCheckbox.checked = true;
                // Dispatch event to update preview
                webCheckbox.dispatchEvent(new Event('change'));
            }
        });
    }

    /* ==========================================================================
       6. Catálogo Público de Cámaras (RF-06 a RF-13)
       ========================================================================== */
    const camerasGrid = document.getElementById('cameras-catalog-grid');
    const cameraSearchInput = document.getElementById('camera-search-input');
    const locationFilters = document.getElementById('location-filters');
    const techFilters = document.getElementById('tech-filters');
    const emptyState = document.getElementById('catalog-empty-state');
    const btnResetFilters = document.getElementById('btn-reset-camera-filters');
    const contactCameraSelect = document.getElementById('contact-camera');

    // Estado actual de filtros
    let currentFilter = {
        ubicacion: 'todas',
        tecnologia: 'todas',
        search: ''
    };

    // Función para poblar el dropdown de cámaras en el formulario de contacto
    const populateContactCamerasDropdown = () => {
        if (!contactCameraSelect || typeof DB === 'undefined') return;
        const cameras = DB.get('catalogoCamaras').filter(c => c.activo);
        
        // Limpiar opciones manteniendo la primera
        contactCameraSelect.innerHTML = '<option value="">-- Ninguna / Consulta general --</option>';
        cameras.forEach(cam => {
            const opt = document.createElement('option');
            opt.value = cam.modelo;
            opt.textContent = `${cam.modelo} (${cam.ubicacion === 'interior' ? 'Interior' : 'Exterior'} - ${cam.tecnologia})`;
            contactCameraSelect.appendChild(opt);
        });
    };

    // Renderizar tarjetas de cámaras (RF-06, RF-10: SIN PRECIOS)
    const renderCamerasCatalog = () => {
        if (!camerasGrid || typeof DB === 'undefined') return;

        const allCameras = DB.get('catalogoCamaras').filter(c => c.activo);
        
        // Aplicar filtros
        const filtered = allCameras.filter(cam => {
            const matchUbicacion = currentFilter.ubicacion === 'todas' || cam.ubicacion === currentFilter.ubicacion;
            const matchTech = currentFilter.tecnologia === 'todas' || (cam.tecnologia || '').toLowerCase() === currentFilter.tecnologia.toLowerCase();
            const searchLower = currentFilter.search.toLowerCase().trim();
            const matchSearch = !searchLower || 
                (cam.modelo || '').toLowerCase().includes(searchLower) ||
                (cam.resolucion || '').toLowerCase().includes(searchLower) ||
                (cam.wifi || '').toLowerCase().includes(searchLower) ||
                (cam.descripcion || '').toLowerCase().includes(searchLower);

            return matchUbicacion && matchTech && matchSearch;
        });

        // Mostrar u ocultar estado vacío (RF-07)
        if (filtered.length === 0) {
            camerasGrid.innerHTML = '';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        camerasGrid.innerHTML = filtered.map(cam => `
            <div class="camera-card glass-card">
                <div class="camera-image-wrap">
                    <img src="${cam.imagenPrincipal}" alt="${cam.modelo}" loading="lazy">
                    <div class="camera-tags-overlay">
                        <span class="tag-badge tag-tech">${cam.tecnologia}</span>
                        <span class="tag-badge tag-location ${cam.ubicacion === 'exterior' ? 'exterior' : ''}">
                            ${cam.ubicacion === 'exterior' ? 'Exterior' : 'Interior'}
                        </span>
                    </div>
                </div>
                <div class="camera-card-body">
                    <h3 class="camera-title">${cam.modelo}</h3>
                    <ul class="camera-specs-list">
                        <li>
                            <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                            <span>${cam.resolucion}</span>
                        </li>
                        <li>
                            <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 3C6.95 3 3.15 4.85 0 7.23L12 22 24 7.25C20.85 4.87 17.05 3 12 3z"/></svg>
                            <span>${cam.wifi}</span>
                        </li>
                        <li>
                            <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
                            <span>${cam.visionNocturna}</span>
                        </li>
                    </ul>
                    <div class="camera-card-actions">
                        <button type="button" class="btn btn-secondary btn-sm btn-open-cam-detail" data-cam-id="${cam.id}">
                            Ficha Técnica
                        </button>
                        <button type="button" class="btn btn-primary btn-sm btn-cam-whatsapp" data-cam-model="${cam.modelo}">
                            <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M12.03 21.496c-1.637 0-3.238-.43-4.646-1.248l-.333-.198-3.456.906.922-3.37-.217-.346C3.42 15.82 2.93 13.98 2.93 12.067c0-5.01 4.076-9.086 9.1-9.086 2.43 0 4.717.948 6.438 2.67 1.722 1.72 2.67 4.008 2.67 6.44-.002 5.01-4.078 9.086-9.1 9.086h-.008zm6.39-12.23c-.328-.163-1.936-.955-2.235-1.063-.3-.11-.517-.163-.734.163-.217.327-.843 1.064-1.033 1.282-.19.217-.38.244-.707.08-1.037-.52-2.03-1.037-2.77-2.318-.58-.997-.843-1.614-1.018-1.984-.176-.37-.018-.57.147-.73.14-.14.327-.38.49-.57.164-.19.217-.327.327-.544.11-.217.054-.407-.027-.57-.08-.164-.734-1.77-.1-2.097-.282-.69-.553-1.332-.734-1.742-.164-.37-.35-.37-.517-.37h-.407c-.49 0-1.28.18-1.96.932-.68.75-2.586 2.53-2.586 6.17s2.64 7.155 3.01 7.647c.37.49 5.2 7.94 12.59 11.134 1.76.76 3.13 1.214 4.2 1.554 1.765.56 3.37.48 4.637.29 1.413-.21 2.937-.842 3.35-1.66.413-.817.413-1.52.29-1.66-.123-.14-.457-.22-.786-.383z"/></svg>
                            Preguntar
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Listeners para botones de tarjeta
        document.querySelectorAll('.btn-open-cam-detail').forEach(btn => {
            btn.addEventListener('click', () => openCameraDetailModal(btn.dataset.camId));
        });

        document.querySelectorAll('.btn-cam-whatsapp').forEach(btn => {
            btn.addEventListener('click', () => sendCameraWhatsApp(btn.dataset.camModel));
        });
    };

    // Filtros de ubicación y tecnología (RF-07)
    if (locationFilters) {
        locationFilters.querySelectorAll('.filter-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                locationFilters.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                currentFilter.ubicacion = pill.dataset.filterValue;
                renderCamerasCatalog();
            });
        });
    }

    if (techFilters) {
        techFilters.querySelectorAll('.filter-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                techFilters.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                currentFilter.tecnologia = pill.dataset.filterValue;
                renderCamerasCatalog();
            });
        });
    }

    if (cameraSearchInput) {
        cameraSearchInput.addEventListener('input', (e) => {
            currentFilter.search = e.target.value;
            renderCamerasCatalog();
        });
    }

    if (btnResetFilters) {
        btnResetFilters.addEventListener('click', () => {
            currentFilter = { ubicacion: 'todas', tecnologia: 'todas', search: '' };
            if (cameraSearchInput) cameraSearchInput.value = '';
            locationFilters?.querySelectorAll('.filter-pill').forEach((p, idx) => p.classList.toggle('active', idx === 0));
            techFilters?.querySelectorAll('.filter-pill').forEach((p, idx) => p.classList.toggle('active', idx === 0));
            renderCamerasCatalog();
        });
    }

    // RF-11: Preguntar por cámara vía WhatsApp
    const sendCameraWhatsApp = (cameraModel) => {
        const message = `Hola M&L Seguridad & Telecomunicaciones, vi en su catálogo la cámara *${cameraModel}* y me gustaría recibir asesoría técnica y una cotización formal para mi instalación.`;
        const phone = '573164104104';
        window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`, '_blank');
    };

    // ==========================================================================
    // 7. Modal Detalle de Cámara (RF-08, RF-09, RF-10, RF-11)
    // ==========================================================================
    const cameraModal = document.getElementById('camera-detail-modal');
    const cameraModalBody = document.getElementById('camera-detail-body');
    const btnCloseCameraModal = document.getElementById('btn-close-camera-modal');

    const openCameraDetailModal = (camId) => {
        if (!cameraModal || !cameraModalBody || typeof DB === 'undefined') return;
        const cam = DB.getById('catalogoCamaras', camId);
        if (!cam) return;

        const mainImg = cam.imagenes && cam.imagenes.length > 0 ? cam.imagenes[0] : cam.imagenPrincipal;
        const thumbs = cam.imagenes || [cam.imagenPrincipal];

        cameraModalBody.innerHTML = `
            <div class="camera-detail-gallery">
                <div class="detail-gallery-main">
                    <img id="detail-main-img" src="${mainImg}" alt="${cam.modelo}">
                </div>
                <div class="detail-gallery-thumbs">
                    ${thumbs.map((img, i) => `
                        <div class="thumb-item ${i === 0 ? 'active' : ''}" data-img-src="${img}">
                            <img src="${img}" alt="Miniatura ${i+1}">
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="camera-detail-info">
                <div class="detail-tags-row">
                    <span class="tag-badge tag-tech">${cam.tecnologia}</span>
                    <span class="tag-badge tag-location ${cam.ubicacion === 'exterior' ? 'exterior' : ''}">
                        Uso en ${cam.ubicacion === 'exterior' ? 'Exterior (Protegido)' : 'Interior'}
                    </span>
                </div>
                <h2>${cam.modelo}</h2>
                <p class="detail-desc">${cam.descripcion}</p>

                <div class="detail-specs-table">
                    <div class="spec-entry">
                        <span class="spec-lbl">Resolución</span>
                        <span class="spec-val">${cam.resolucion}</span>
                    </div>
                    <div class="spec-entry">
                        <span class="spec-lbl">Conectividad</span>
                        <span class="spec-val">${cam.wifi}</span>
                    </div>
                    <div class="spec-entry">
                        <span class="spec-lbl">Visión Nocturna</span>
                        <span class="spec-val">${cam.visionNocturna}</span>
                    </div>
                    <div class="spec-entry">
                        <span class="spec-lbl">Monitoreo Móvil</span>
                        <span class="spec-val">App Android / iOS</span>
                    </div>
                </div>

                <div class="detail-recommended-box">
                    <strong>Espacio Recomendado:</strong>
                    ${cam.espacioRecomendado}
                </div>

                <!-- RF-09: Requisitos de uso obligatorios destacados -->
                <div class="camera-req-box">
                    <div class="req-head">
                        <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                        <span>Requisitos de Funcionamiento (No incluidos):</span>
                    </div>
                    <ul class="req-list">
                        ${(cam.requisitosUso || ['Instalación recomendada por personal técnico M&L.']).map(req => `<li>${req}</li>`).join('')}
                    </ul>
                </div>

                <!-- RF-11: Botones de contacto con modelo precargado -->
                <div class="detail-actions-row">
                    <button type="button" class="btn btn-secondary" id="btn-modal-quote-form" data-cam-model="${cam.modelo}">
                        Cotizar por Formulario
                    </button>
                    <button type="button" class="btn btn-primary" id="btn-modal-whatsapp" data-cam-model="${cam.modelo}">
                        <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12.03 21.496c-1.637 0-3.238-.43-4.646-1.248l-.333-.198-3.456.906.922-3.37-.217-.346C3.42 15.82 2.93 13.98 2.93 12.067c0-5.01 4.076-9.086 9.1-9.086 2.43 0 4.717.948 6.438 2.67 1.722 1.72 2.67 4.008 2.67 6.44-.002 5.01-4.078 9.086-9.1 9.086h-.008zm6.39-12.23c-.328-.163-1.936-.955-2.235-1.063-.3-.11-.517-.163-.734.163-.217.327-.843 1.064-1.033 1.282-.19.217-.38.244-.707.08-1.037-.52-2.03-1.037-2.77-2.318-.58-.997-.843-1.614-1.018-1.984-.176-.37-.018-.57.147-.73.14-.14.327-.38.49-.57.164-.19.217-.327.327-.544.11-.217.054-.407-.027-.57-.08-.164-.734-1.77-.1-2.097-.282-.69-.553-1.332-.734-1.742-.164-.37-.35-.37-.517-.37h-.407c-.49 0-1.28.18-1.96.932-.68.75-2.586 2.53-2.586 6.17s2.64 7.155 3.01 7.647c.37.49 5.2 7.94 12.59 11.134 1.76.76 3.13 1.214 4.2 1.554 1.765.56 3.37.48 4.637.29 1.413-.21 2.937-.842 3.35-1.66.413-.817.413-1.52.29-1.66-.123-.14-.457-.22-.786-.383z"/></svg>
                        Preguntar por WhatsApp
                    </button>
                </div>
            </div>
        `;

        // Miniaturas de galería
        const mainImgEl = document.getElementById('detail-main-img');
        cameraModalBody.querySelectorAll('.thumb-item').forEach(thumb => {
            thumb.addEventListener('click', () => {
                cameraModalBody.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
                if (mainImgEl) mainImgEl.src = thumb.dataset.imgSrc;
            });
        });

        // Botón WhatsApp
        document.getElementById('btn-modal-whatsapp')?.addEventListener('click', (e) => {
            sendCameraWhatsApp(e.currentTarget.dataset.camModel);
        });

        // Botón cotizar formulario
        document.getElementById('btn-modal-quote-form')?.addEventListener('click', (e) => {
            const model = e.currentTarget.dataset.camModel;
            closeModal(cameraModal);
            
            // Llevar al formulario y preseleccionar
            const contactSection = document.getElementById('contacto');
            contactSection?.scrollIntoView({ behavior: 'smooth' });
            
            if (contactCameraSelect) {
                contactCameraSelect.value = model;
            }
            const serviceSelect = document.getElementById('contact-service');
            if (serviceSelect) {
                serviceSelect.value = 'SRV-04 · Seguridad electrónica';
            }
        });

        openModal(cameraModal);
    };

    // ==========================================================================
    // 8. Formulario de Contacto Oficial (RF-14, RF-15, RF-16, RF-17, RF-18)
    // ==========================================================================
    const contactForm = document.getElementById('contact-direct-form');
    const formFeedback = document.getElementById('form-feedback');
    const btnSubmitForm = document.getElementById('btn-submit-form');
    const habeasCheckbox = document.getElementById('contact-habeas');
    const captchaCheckbox = document.getElementById('contact-captcha');
    const footerYearEl = document.getElementById('footer-year');

    if (footerYearEl) {
        footerYearEl.textContent = new Date().getFullYear();
    }

    if (habeasCheckbox) {
        habeasCheckbox.addEventListener('change', () => {
            const box = habeasCheckbox.closest('.legal-box');
            if (box) box.classList.toggle('is-checked', habeasCheckbox.checked);
            if (habeasCheckbox.checked) {
                const err = document.getElementById('err-contact-habeas');
                if (err) err.textContent = '';
            }
        });
    }

    if (captchaCheckbox) {
        captchaCheckbox.addEventListener('change', () => {
            const card = captchaCheckbox.closest('.captcha-card');
            if (card) card.classList.toggle('is-checked', captchaCheckbox.checked);
            if (captchaCheckbox.checked) {
                const err = document.getElementById('err-contact-captcha');
                if (err) err.textContent = '';
            }
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Limpiar errores previos
            document.querySelectorAll('.field-error').forEach(el => el.textContent = '');

            const name = document.getElementById('contact-name')?.value.trim();
            const phone = document.getElementById('contact-phone')?.value.trim();
            const email = document.getElementById('contact-email')?.value.trim();
            const service = document.getElementById('contact-service')?.value;
            const camera = document.getElementById('contact-camera')?.value || '';
            const message = document.getElementById('contact-message')?.value.trim();
            const habeasData = document.getElementById('contact-habeas')?.checked;
            const captcha = document.getElementById('contact-captcha')?.checked;

            let hasErrors = false;

            if (!name || name.length < 3) {
                document.getElementById('err-contact-name').textContent = 'Ingresa un nombre o razón social válido.';
                hasErrors = true;
            }
            if (!phone || phone.length < 7) {
                document.getElementById('err-contact-phone').textContent = 'Ingresa un teléfono o WhatsApp de contacto válido.';
                hasErrors = true;
            }
            if (!email || !email.includes('@') || !email.includes('.')) {
                document.getElementById('err-contact-email').textContent = 'Ingresa un correo electrónico corporativo o personal válido.';
                hasErrors = true;
            }
            if (!service) {
                document.getElementById('err-contact-service').textContent = 'Selecciona la línea de servicio requerida.';
                hasErrors = true;
            }
            if (!message || message.length < 10) {
                document.getElementById('err-contact-message').textContent = 'Por favor detalla tu necesidad o falla (mínimo 10 caracteres).';
                hasErrors = true;
            }
            // RF-15: Obligatoriedad de autorización Ley 1581
            if (!habeasData) {
                document.getElementById('err-contact-habeas').textContent = 'Debes autorizar el tratamiento de datos personales conforme a la Ley 1581 de 2012 para enviar la solicitud.';
                hasErrors = true;
            }
            // RF-16: Verificación anti-bot
            if (!captcha) {
                document.getElementById('err-contact-captcha').textContent = 'Por favor marca la casilla de verificación «No soy un robot».';
                hasErrors = true;
            }

            if (hasErrors) return;

            // Enviar y Registrar en Base de Datos MySQL (RF-17)
            btnSubmitForm.disabled = true;
            btnSubmitForm.innerHTML = '<span>Registrando solicitud...</span>';

            try {
                const now = new Date();
                const fechaStr = now.toISOString().split('T')[0] + ' ' + now.toTimeString().split(' ')[0].substring(0, 5);
                let synced = null;

                if (typeof DB !== 'undefined') {
                    synced = await DB.syncBackend('/solicitudes', 'POST', {
                        nombreContacto: name,
                        telefono: phone,
                        correo: email,
                        lineaServicio: service,
                        camaraInteresTexto: camera,
                        mensaje: message,
                        estado: 'Nueva',
                        autorizaLey1581: true
                    });
                    if (!synced && !DB.apiAvailable) {
                        DB.insert('solicitudes', {
                            fecha: fechaStr,
                            nombre: name,
                            telefono: phone,
                            correo: email,
                            servicio: service,
                            camaraInteres: camera,
                            mensaje: message,
                            estado: 'Nueva'
                        });
                    }
                }

                // RF-18: Mensaje de éxito
                if (formFeedback) {
                    formFeedback.style.display = 'block';
                    formFeedback.className = 'form-feedback-message success mt-3';
                    formFeedback.innerHTML = `
                        <strong>¡Solicitud Registrada con Éxito!</strong><br>
                        Estimado(a) <strong>${name}</strong>, tu caso ha sido ingresado al sistema operativo de M&L${synced && synced.id ? ` (Ref #${synced.id})` : ''}.
                        Te responderemos al correo <em>${email}</em> o al WhatsApp <em>${phone}</em> en nuestro horario laboral.
                    `;
                }

                contactForm.reset();
                habeasCheckbox?.closest('.legal-box')?.classList.remove('is-checked');
                captchaCheckbox?.closest('.captcha-card')?.classList.remove('is-checked');
            } finally {
                btnSubmitForm.disabled = false;
                btnSubmitForm.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg> <span>Enviar Solicitud Técnica</span>';
            }
        });
    }

    // ==========================================================================
    // 9. Modal de Autenticación y Acceso al Portal Interno (RF-76 a RF-79)
    // ==========================================================================
    const loginModal = document.getElementById('login-modal');
    const btnOpenLogin = document.getElementById('btn-open-login');
    const btnCloseLogin = document.getElementById('btn-close-login-modal');
    const loginForm = document.getElementById('login-form');
    const loginEmailInput = document.getElementById('login-email');
    const loginPassInput = document.getElementById('login-password');
    const loginErrorMsg = document.getElementById('login-error-msg');
    const btnQuickAdmin = document.getElementById('btn-quick-admin');
    const btnQuickTech = document.getElementById('btn-quick-tech');

    if (btnOpenLogin) {
        btnOpenLogin.addEventListener('click', (e) => {
            e.preventDefault();
            openModal(loginModal);
        });
    }

    if (btnCloseLogin) {
        btnCloseLogin.addEventListener('click', () => closeModal(loginModal));
    }

    // Selección rápida de correo (sin exponer contraseñas en código cliente)
    if (btnQuickAdmin) {
        btnQuickAdmin.addEventListener('click', () => {
            if (loginEmailInput) loginEmailInput.value = 'admin@myl.com';
            if (loginPassInput) {
                loginPassInput.value = '';
                loginPassInput.focus();
            }
            if (loginErrorMsg) loginErrorMsg.style.display = 'none';
        });
    }

    if (btnQuickTech) {
        btnQuickTech.addEventListener('click', () => {
            if (loginEmailInput) loginEmailInput.value = 'tecnico@myl.com';
            if (loginPassInput) {
                loginPassInput.value = '';
                loginPassInput.focus();
            }
            if (loginErrorMsg) loginErrorMsg.style.display = 'none';
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = loginEmailInput.value.trim();
            const pass = loginPassInput.value.trim();
            await executeLogin(email, pass);
        });
    }

    const executeLogin = async (email, pass) => {
        if (typeof DB === 'undefined') return;
        const user = await DB.authenticate(email, pass);

        if (user) {
            window.location.href = 'app.html';
        } else {
            // RF-76: Mensaje general de error sin dar pistas específicas
            if (loginErrorMsg) {
                loginErrorMsg.style.display = 'block';
                loginErrorMsg.textContent = 'Credenciales incorrectas o usuario inactivo. Verifique su correo y contraseña.';
            }
        }
    };

    // Funciones genéricas de modales
    function openModal(modal) {
        if (!modal) return;
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    // Cerrar al dar click fuera del modal
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-backdrop')) {
            closeModal(e.target);
        }
    });

    if (btnCloseCameraModal) {
        btnCloseCameraModal.addEventListener('click', () => closeModal(cameraModal));
    }

    // ==========================================================================
    // 10. Inicializaciones Generales (sincroniza catálogo público desde MySQL)
    // ==========================================================================
    populateContactCamerasDropdown();
    renderCamerasCatalog();

    if (typeof DB !== 'undefined' && DB.loadPublicCatalog) {
        await DB.loadPublicCatalog();
        populateContactCamerasDropdown();
        renderCamerasCatalog();
    }

    /* ==========================================================================
       11. Scroll Reveal Animations (Intersection Observer)
       ========================================================================== */
    const selectorsToReveal = [
        '.section-header',
        '.about-card',
        '.stats-bar',
        '.process-step',
        '.not-do-card',
        '.service-card',
        '.digital-solutions-banner',
        '.catalog-notice-card',
        '.catalog-controls',
        '.camera-card',
        '.checklist-interactive',
        '.sector-card',
        '.quote-builder-container',
        '.contact-info-panel',
        '.contact-form-panel'
    ];

    selectorsToReveal.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('reveal-element');
        });
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { root: null, threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal-element').forEach(el => {
        revealObserver.observe(el);
    });
});

