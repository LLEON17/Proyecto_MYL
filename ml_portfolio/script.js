document.addEventListener('DOMContentLoaded', () => {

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
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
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
                alert('Por favor ingresa tu nombre o empresa para estructurar la cotización.');
                return;
            }

            const message = buildQuoteSummary();
            const phoneNumber = '573164104104'; // M&L WhatsApp Phone Number
            const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
            
            window.open(whatsappUrl, '_blank');
        });
    }

    // Copiar al Portapapeles
    if (btnCopyQuote) {
        btnCopyQuote.addEventListener('click', () => {
            const textToCopy = buildQuoteSummary();
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                const originalText = btnCopyQuote.innerHTML;
                btnCopyQuote.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> ¡Copiado!`;
                btnCopyQuote.style.backgroundColor = 'var(--color-success)';
                btnCopyQuote.style.borderColor = 'var(--color-success)';
                
                setTimeout(() => {
                    btnCopyQuote.innerHTML = originalText;
                    btnCopyQuote.style.backgroundColor = '';
                    btnCopyQuote.style.borderColor = '';
                }, 2000);
            }).catch(err => {
                console.error('Error al copiar texto: ', err);
            });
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
       6. Contact Form Submission Simulation (Email/API)
       ========================================================================== */
    const contactForm = document.getElementById('contact-direct-form');
    const formFeedback = document.getElementById('form-feedback');
    const btnSubmitForm = document.getElementById('btn-submit-form');

    if (contactForm && formFeedback && btnSubmitForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const clientName = document.getElementById('contact-name').value.trim();
            const clientEmail = document.getElementById('contact-email').value.trim();
            
            // UI Visual Feedback
            btnSubmitForm.disabled = true;
            const originalButtonText = btnSubmitForm.textContent;
            btnSubmitForm.textContent = 'Enviando solicitud...';
            
            // Simulate API request delay
            setTimeout(() => {
                // Success message
                formFeedback.style.display = 'block';
                formFeedback.className = 'form-feedback-message success mt-3';
                formFeedback.innerHTML = `<strong>¡Gracias, ${clientName}!</strong> Tu requerimiento ha sido registrado con éxito. Te responderemos al correo <em>${clientEmail}</em> en menos de 24 horas.`;
                
                // Clear Form
                contactForm.reset();
                btnSubmitForm.disabled = false;
                btnSubmitForm.textContent = originalButtonText;

                // Scroll feedback into view
                formFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

                // Hide success message after 8 seconds
                setTimeout(() => {
                    formFeedback.style.opacity = '0';
                    setTimeout(() => {
                        formFeedback.style.display = 'none';
                        formFeedback.style.opacity = '1';
                    }, 500);
                }, 8000);
            }, 1500);
        });
    }

    /* ==========================================================================
       7. Scroll Reveal Animations (Intersection Observer)
       ========================================================================== */
    // Add reveal-element class to elements we want to animate on scroll
    const selectorsToReveal = [
        '.section-header',
        '.about-card',
        '.stats-bar',
        '.process-step',
        '.not-do-card',
        '.service-card',
        '.digital-solutions-banner',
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

    const revealObserverOptions = {
        root: null,
        threshold: 0.15, // trigger when 15% of element is in view
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // only animate once
            }
        });
    }, revealObserverOptions);

    document.querySelectorAll('.reveal-element').forEach(el => {
        revealObserver.observe(el);
    });
});
