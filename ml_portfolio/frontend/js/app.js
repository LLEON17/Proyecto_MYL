/**
 * M&L SEGURIDAD & TELECOMUNICACIONES
 * CONTROLADOR PRINCIPAL DEL PANEL DE GESTIÓN (app.js)
 * Proyecto Formativo SENA ADSO - Luisa Fernanda León Bayter
 * Ficha: 3234206
 */

document.addEventListener('DOMContentLoaded', async () => {

    // ==========================================================================
    // 1. GESTIÓN DE SESIÓN Y ROLES (RF-76 a RF-79)
    // ==========================================================================
    let currentUser = DB.getCurrentUser();

    const updateSyncBadge = () => {
        const badge = document.getElementById('db-sync-badge');
        if (!badge) return;
        if (DB.apiAvailable) {
            badge.className = 'db-sync-pill online';
            badge.textContent = 'MySQL Conectado';
            badge.title = `Sincronizado en tiempo real con ${API_BASE_URL}`;
        } else {
            badge.className = 'db-sync-pill offline';
            badge.textContent = 'Modo Offline';
            badge.title = 'Inicia MylBackendApplication para guardar cambios en MySQL';
        }
    };

    const getActiveUserFull = () => {
        const usuarios = DB.get('usuarios');
        return usuarios.find(u => String(u.id) === String(currentUser?.id) || (u.correo && u.correo.toLowerCase() === String(currentUser?.correo || '').toLowerCase()))
            || usuarios.find(u => u.rol === (currentUser?.rol || 'admin'))
            || currentUser;
    };

    if (!currentUser) {
        const admins = DB.get('usuarios').filter(u => u.rol === 'admin');
        const defaultAdmin = admins.length > 0 ? admins[0] : { id: 1, nombre: 'Luisa Fernanda León Bayter', rol: 'admin', correo: 'admin@myl.com' };
        currentUser = DB.setCurrentUser(defaultAdmin);
    }

    const applyUserRole = (user) => {
        const body = document.body;
        const nameEl = document.getElementById('current-user-name');
        const roleEl = document.getElementById('current-user-role');
        const avatarEl = document.getElementById('current-user-avatar');
        const switchEl = document.getElementById('role-quick-switch');

        if (nameEl) nameEl.textContent = user.nombre;
        if (roleEl) roleEl.textContent = user.rol === 'admin' ? 'ADMINISTRADOR' : 'TÉCNICO';
        if (avatarEl) {
            const initials = user.nombre.split(' ').map(n => n[0]).slice(0, 2).join('');
            avatarEl.textContent = initials;
        }
        if (switchEl) switchEl.value = user.rol;

        // RF-64, RF-77: Aplicar clase CSS para ocultar módulos no autorizados al técnico
        if (user.rol === 'tecnico') {
            body.classList.add('role-tecnico');
            const currentView = document.querySelector('.app-view.active');
            if (currentView && currentView.id !== 'view-ordenes' && currentView.id !== 'view-reportes') {
                navigateToView('view-ordenes');
            }
        } else {
            body.classList.remove('role-tecnico');
        }
    };

    // Selector rápido de rol (para demostración de instructores SENA)
    const roleQuickSwitch = document.getElementById('role-quick-switch');
    if (roleQuickSwitch) {
        roleQuickSwitch.addEventListener('change', (e) => {
            const newRole = e.target.value;
            const targetUser = DB.get('usuarios').find(u => u.rol === newRole);
            if (targetUser) {
                currentUser = DB.setCurrentUser(targetUser);
                applyUserRole(targetUser);
                refreshCurrentView();
            }
        });
    }

    // Notificaciones Toast no intrusivas (reemplaza alert())
    const showToast = (message, type = 'success') => {
        let container = document.getElementById('app-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'app-toast-container';
            container.className = 'app-toast-container';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = `app-toast toast-${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 250);
        }, 3500);
    };

    const escapeHtmlAttr = (str) => String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    // Sincronización automática de selectores globales (Proveedores y Categorías)
    const syncDynamicSelectors = () => {
        const categorias = DB.get('categorias').filter(c => c.activo !== false);
        const proveedores = DB.get('proveedores').filter(p => p.activo !== false);

        const filterCat = document.getElementById('filter-item-categoria');
        if (filterCat) {
            const prev = filterCat.value;
            filterCat.innerHTML = '<option value="todas">Todas las Categorías</option>' +
                categorias.map(c => `<option value="${escapeHtmlAttr(c.nombre)}">${escapeHtmlAttr(c.nombre)}</option>`).join('');
            if (prev && [...filterCat.options].some(o => o.value === prev)) filterCat.value = prev;
        }

        const itemCatSelect = document.getElementById('item-new-categoria');
        if (itemCatSelect) {
            const prev = itemCatSelect.value;
            itemCatSelect.innerHTML = categorias.map(c => `<option value="${escapeHtmlAttr(c.nombre)}">${escapeHtmlAttr(c.nombre)}</option>`).join('');
            if (prev && [...itemCatSelect.options].some(o => o.value === prev)) itemCatSelect.value = prev;
            if (itemCatSelect.selectedIndex === -1 && itemCatSelect.options.length > 0) itemCatSelect.selectedIndex = 0;
        }

        const provSelectors = [
            document.getElementById('item-new-tienda'),
            document.getElementById('precio-ref-proveedor'),
            document.getElementById('eq-proveedor-select')
        ];
        provSelectors.forEach(sel => {
            if (!sel) return;
            const prev = sel.value;
            sel.innerHTML = proveedores.map(p => `<option value="${escapeHtmlAttr(p.id)}" data-nombre="${escapeHtmlAttr(p.nombre)}">${escapeHtmlAttr(p.nombre)}${p.ciudad ? ' (' + escapeHtmlAttr(p.ciudad) + ')' : ''}</option>`).join('');
            if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
            if (sel.selectedIndex === -1 && sel.options.length > 0) sel.selectedIndex = 0;
        });
    };

    // Cerrar Sesión (RF-79)
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            if (confirm('¿Deseas cerrar la sesión activa?')) {
                DB.logout();
                window.location.href = 'index.html';
            }
        });
    }

    // ==========================================================================
    // 2. ENRUTADOR DE VISTAS Y NAVEGACIÓN
    // ==========================================================================
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const appViews = document.querySelectorAll('.app-view');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const appSidebar = document.getElementById('app-sidebar');

    const navigateToView = (viewId) => {
        appViews.forEach(v => v.classList.remove('active'));
        const targetView = document.getElementById(viewId);
        if (targetView) targetView.classList.add('active');

        sidebarLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.view === viewId);
        });

        // Refrescar datos de la vista correspondiente
        refreshViewData(viewId);

        // En pantallas móviles cerrar sidebar al hacer clic
        if (window.innerWidth <= 768 && appSidebar) {
            appSidebar.classList.remove('mobile-open');
        }
    };

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToView(link.dataset.view);
        });
    });

    // Clicks en KPI cards para saltar a sus módulos (RF-70)
    document.querySelectorAll('.kpi-card.clickable').forEach(card => {
        card.addEventListener('click', () => {
            if (card.dataset.goto) navigateToView(card.dataset.goto);
        });
    });

    if (sidebarToggle && appSidebar) {
        sidebarToggle.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                appSidebar.classList.toggle('mobile-open');
            } else {
                appSidebar.classList.toggle('collapsed');
            }
        });
    }

    const btnNotifications = document.getElementById('btn-notifications');
    if (btnNotifications) {
        btnNotifications.addEventListener('click', () => {
            navigateToView('view-dashboard');
            setTimeout(() => {
                const alertsSection = document.getElementById('dashboard-alerts-grid');
                if (alertsSection) {
                    alertsSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 100);
        });
    }

    // ==========================================================================
    // 3. MÓDULO 1: DASHBOARD EJECUTIVO (RF-70 a RF-75)
    // ==========================================================================
    const renderDashboard = () => {
        const solicitudes = DB.get('solicitudes');
        const cotizaciones = DB.get('cotizaciones');
        const cuentasCobro = DB.get('cuentasCobro');
        const contratos = DB.get('contratosMantenimiento');
        const equipos = DB.get('equiposInstalados');
        const items = DB.get('items');

        // 1. KPIs
        const nuevasSolicitudes = solicitudes.filter(s => s.estado === 'Nueva').length;
        document.getElementById('kpi-solicitudes').textContent = nuevasSolicitudes;
        const badgeSolicitudes = document.getElementById('badge-solicitudes-nuevas');
        if (badgeSolicitudes) badgeSolicitudes.textContent = nuevasSolicitudes;

        const cotizacionesAbiertas = cotizaciones.filter(c => c.estado === 'Borrador' || c.estado === 'Enviada');
        const montoCotizacionesAbiertas = cotizacionesAbiertas.reduce((acc, c) => acc + (c.totalNeto || 0), 0);
        document.getElementById('kpi-cotizaciones-activas').textContent = cotizacionesAbiertas.length;
        document.getElementById('kpi-cotizaciones-monto').textContent = formatCOP(montoCotizacionesAbiertas);

        const cuentasPendientes = cuentasCobro.filter(cc => cc.estado === 'Pendiente' || cc.estado === 'Pagada parcialmente');
        const saldoCobrar = cuentasPendientes.reduce((acc, cc) => acc + (cc.saldoPendiente || 0), 0);
        document.getElementById('kpi-saldo-cobrar').textContent = formatCOP(saldoCobrar);
        document.getElementById('kpi-cuentas-pendientes-count').textContent = `${cuentasPendientes.length} cuentas con saldo`;

        // Ingresos totales recaudados
        let totalIngresos = 0;
        const metodosPagoMap = {};
        cuentasCobro.forEach(cc => {
            if (cc.pagos) {
                cc.pagos.forEach(p => {
                    totalIngresos += p.valor;
                    const medio = p.medio || 'Otros';
                    metodosPagoMap[medio] = (metodosPagoMap[medio] || 0) + p.valor;
                });
            }
        });
        document.getElementById('kpi-ingresos-mes').textContent = formatCOP(totalIngresos);

        // 2. Cotizaciones por Estado (RF-71)
        const chartQuotesContainer = document.getElementById('chart-quotes-status');
        if (chartQuotesContainer) {
            const estados = ['Borrador', 'Enviada', 'Aprobada', 'Rechazada', 'Vencida'];
            const colores = {
                'Borrador': 'var(--color-text-dim)',
                'Enviada': 'var(--color-primary)',
                'Aprobada': 'var(--color-success)',
                'Rechazada': '#ef4444',
                'Vencida': 'var(--color-warning)'
            };
            const totalCot = cotizaciones.length || 1;

            chartQuotesContainer.innerHTML = estados.map(est => {
                const count = cotizaciones.filter(c => c.estado === est).length;
                const pct = Math.round((count / totalCot) * 100);
                return `
                    <div class="status-bar-row">
                        <div class="status-bar-labels">
                            <span class="status-bar-name">${est}</span>
                            <span class="status-bar-count">${count} (${pct}%)</span>
                        </div>
                        <div class="status-bar-track">
                            <div class="status-bar-fill" style="width: ${pct}%; background-color: ${colores[est]};"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 3. Antigüedad Cuentas por Cobrar (RF-72)
        const agingContainer = document.getElementById('aging-buckets-container');
        if (agingContainer) {
            const now = new Date();
            let b0_15 = { count: 0, monto: 0 };
            let b16_30 = { count: 0, monto: 0 };
            let b30_plus = { count: 0, monto: 0 };

            cuentasPendientes.forEach(cc => {
                const fEmision = cc.fechaEmision ? new Date(cc.fechaEmision) : null;
                const diffDays = (fEmision && !isNaN(fEmision.getTime())) ? Math.floor((now - fEmision) / (1000 * 60 * 60 * 24)) : 0;
                if (diffDays <= 15) {
                    b0_15.count++;
                    b0_15.monto += cc.saldoPendiente;
                } else if (diffDays <= 30) {
                    b16_30.count++;
                    b16_30.monto += cc.saldoPendiente;
                } else {
                    b30_plus.count++;
                    b30_plus.monto += cc.saldoPendiente;
                }
            });

            agingContainer.innerHTML = `
                <div class="aging-bucket-item">
                    <div>
                        <div class="aging-bucket-title">0 a 15 días (Al día)</div>
                        <div class="aging-bucket-count">${b0_15.count} cuenta(s)</div>
                    </div>
                    <span class="aging-bucket-amount">${formatCOP(b0_15.monto)}</span>
                </div>
                <div class="aging-bucket-item">
                    <div>
                        <div class="aging-bucket-title">16 a 30 días (Vencimiento próximo)</div>
                        <div class="aging-bucket-count">${b16_30.count} cuenta(s)</div>
                    </div>
                    <span class="aging-bucket-amount text-amber">${formatCOP(b16_30.monto)}</span>
                </div>
                <div class="aging-bucket-item severe">
                    <div>
                        <div class="aging-bucket-title">Más de 30 días (Atrasadas)</div>
                        <div class="aging-bucket-count">${b30_plus.count} cuenta(s) requeridas</div>
                    </div>
                    <span class="aging-bucket-amount" style="color: #ef4444;">${formatCOP(b30_plus.monto)}</span>
                </div>
            `;
        }

        // 4. Ingresos por Medio de Pago (RF-73)
        const paymentMethodsContainer = document.getElementById('payment-methods-container');
        if (paymentMethodsContainer) {
            const keys = Object.keys(metodosPagoMap);
            if (keys.length === 0) {
                paymentMethodsContainer.innerHTML = '<span class="text-muted-sm">No hay pagos registrados aún.</span>';
            } else {
                paymentMethodsContainer.innerHTML = keys.map(k => `
                    <div class="method-row">
                        <span class="method-name">${k}</span>
                        <span class="method-amount">${formatCOP(metodosPagoMap[k])}</span>
                    </div>
                `).join('');
            }
        }

        // 5. Vencimientos y Alertas (RF-74)
        const alertsGrid = document.getElementById('dashboard-alerts-grid');
        let totalAlertsCount = 0;

        if (alertsGrid) {
            // Precios desactualizados (>30 días)
            const hoy = new Date();
            const preciosDesactualizados = [];
            items.forEach(it => {
                it.preciosReferencia?.forEach(p => {
                    const fConsulta = new Date(p.fecha);
                    const diff = Math.floor((hoy - fConsulta) / (1000 * 60 * 60 * 24));
                    if (diff > 30) {
                        preciosDesactualizados.push({ item: it.codigo, tienda: p.tiendaNombre, dias: diff });
                    }
                });
            });

            // Garantías próximas a vencer (<30 días)
            const garantiasProximas = equipos.filter(eq => {
                const fVence = new Date(eq.fechaVenceGarantia);
                const diff = Math.floor((fVence - hoy) / (1000 * 60 * 60 * 24));
                return diff >= 0 && diff <= 30;
            });

            // Mantenimientos próximos (<7 días)
            const mantenimientosProximos = contratos.filter(cnt => {
                const fProx = new Date(cnt.fechaProximaVisita);
                const diff = Math.floor((fProx - hoy) / (1000 * 60 * 60 * 24));
                return diff >= -5 && diff <= 7;
            });

            totalAlertsCount = preciosDesactualizados.length + garantiasProximas.length + mantenimientosProximos.length;

            alertsGrid.innerHTML = `
                <div class="alert-box">
                    <h4>
                        <svg viewBox="0 0 24 24" width="16" height="16" color="var(--color-accent)"><path fill="currentColor" d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
                        Mantenimientos de la Semana (${mantenimientosProximos.length})
                    </h4>
                    <ul class="alert-items-list">
                        ${mantenimientosProximos.map(m => `
                            <li>
                                <span>${m.clienteNombre}</span>
                                <strong class="text-amber">${m.fechaProximaVisita}</strong>
                            </li>
                        `).join('') || '<li><span class="text-muted-sm">Sin visitas pendientes inmediatas</span></li>'}
                    </ul>
                </div>

                <div class="alert-box">
                    <h4>
                        <svg viewBox="0 0 24 24" width="16" height="16" color="var(--color-warning)"><path fill="currentColor" d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
                        Garantías por Vencer (${garantiasProximas.length})
                    </h4>
                    <ul class="alert-items-list">
                        ${garantiasProximas.map(g => `
                            <li>
                                <span>${g.modelo} (${g.serial})</span>
                                <strong style="color: #ef4444;">${g.fechaVenceGarantia}</strong>
                            </li>
                        `).join('') || '<li><span class="text-muted-sm">Todas las garantías vigentes</span></li>'}
                    </ul>
                </div>

                <div class="alert-box">
                    <h4>
                        <svg viewBox="0 0 24 24" width="16" height="16" color="#ef4444"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                        Precios Desactualizados (${preciosDesactualizados.length})
                    </h4>
                    <ul class="alert-items-list">
                        ${preciosDesactualizados.map(p => `
                            <li>
                                <span>${p.item} (${p.tienda})</span>
                                <span class="text-amber">${p.dias} días</span>
                            </li>
                        `).join('') || '<li><span class="text-muted-sm">Precios de referencia al día</span></li>'}
                    </ul>
                </div>
            `;
        }

        const alertsBadge = document.getElementById('alerts-count-badge');
        if (alertsBadge) alertsBadge.textContent = totalAlertsCount;
    };

    document.getElementById('dashboard-period-filter')?.addEventListener('change', () => renderDashboard());

    // ==========================================================================
    // 4. MÓDULO 2: BANDEJA DE SOLICITUDES CRM (RF-17 a RF-20)
    // ==========================================================================
    const renderSolicitudes = () => {
        const tbody = document.getElementById('solicitudes-table-body');
        if (!tbody) return;

        const solicitudes = DB.get('solicitudes');
        const filterEstado = document.getElementById('filter-solicitud-estado')?.value || 'todos';
        const filterServicio = document.getElementById('filter-solicitud-servicio')?.value || 'todos';
        const searchVal = document.getElementById('search-solicitudes')?.value.toLowerCase().trim() || '';

        const filtered = solicitudes.filter(s => {
            const matchEst = filterEstado === 'todos' || s.estado === filterEstado;
            const matchSrv = filterServicio === 'todos' || (s.servicio || '').includes(filterServicio);
            const matchSearch = !searchVal || 
                (s.nombre || '').toLowerCase().includes(searchVal) ||
                (s.correo || '').toLowerCase().includes(searchVal) ||
                (s.telefono || '').toLowerCase().includes(searchVal);
            return matchEst && matchSrv && matchSearch;
        });

        const statusClasses = {
            'Nueva': 'pill-cyan',
            'En contacto': 'pill-blue',
            'Visita programada': 'pill-amber',
            'Cotizada': 'pill-green',
            'Cerrada': 'pill-gray',
            'Descartada': 'pill-red'
        };

        tbody.innerHTML = filtered.map(s => `
            <tr>
                <td style="font-family: monospace; white-space: nowrap;">${s.fecha}</td>
                <td>
                    <strong>${s.nombre}</strong><br>
                    <small style="color: var(--color-text-dim);">${s.correo}</small>
                </td>
                <td>
                    <a href="https://api.whatsapp.com/send?phone=57${s.telefono.replace(/\D/g,'')}" target="_blank" style="color: var(--color-accent); text-decoration: none;">
                        ${s.telefono} ↗
                    </a>
                </td>
                <td><small>${s.servicio}</small></td>
                <td><small>${s.camaraInteres || '<span style="color: var(--color-text-dim);">N/A</span>'}</small></td>
                <td>
                    <select class="form-select-xs status-selector" data-sol-id="${s.id}">
                        ${['Nueva', 'En contacto', 'Visita programada', 'Cotizada', 'Cerrada', 'Descartada'].map(opt => `
                            <option value="${opt}" ${s.estado === opt ? 'selected' : ''}>${opt}</option>
                        `).join('')}
                    </select>
                </td>
                <td>
                    <div class="action-btns-group">
                        <button class="btn-icon-action btn-convert-client" data-sol-id="${s.id}" title="Convertir en Cliente (RF-20)">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                        </button>
                        <button class="btn-icon-action btn-convert-quote" data-sol-id="${s.id}" title="Crear Cotización (RF-20)">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Listeners para cambio de estado
        tbody.querySelectorAll('.status-selector').forEach(sel => {
            sel.addEventListener('change', async (e) => {
                const solId = e.target.dataset.solId;
                const newEst = e.target.value;
                DB.update('solicitudes', solId, { estado: newEst });
                if (DB.apiAvailable && /^\d+$/.test(String(solId))) {
                    try {
                        await DB.apiRequest(`/solicitudes/${solId}/estado`, 'PATCH', { estado: newEst });
                    } catch (err) {
                        showToast(`No se pudo actualizar en MySQL: ${err.message}`, 'error');
                    }
                }
                DB.logActivity('Cambio estado solicitud', `Solicitud ${solId} cambió a ${newEst}`, currentUser.nombre);
                renderDashboard();
            });
        });

        // Convertir a Cliente (RF-20)
        tbody.querySelectorAll('.btn-convert-client').forEach(btn => {
            btn.addEventListener('click', () => {
                const sol = DB.getById('solicitudes', btn.dataset.solId);
                if (sol) {
                    navigateToView('view-clientes');
                    openNewClientModal({
                        nombre: sol.nombre,
                        correo: sol.correo,
                        telefono: sol.telefono,
                        contacto: sol.nombre
                    });
                }
            });
        });

        // Convertir a Cotización (RF-20)
        tbody.querySelectorAll('.btn-convert-quote').forEach(btn => {
            btn.addEventListener('click', () => {
                const sol = DB.getById('solicitudes', btn.dataset.solId);
                if (sol) {
                    navigateToView('view-cotizaciones');
                    openNewQuoteModal(null, sol);
                }
            });
        });
    };

    document.getElementById('filter-solicitud-estado')?.addEventListener('change', renderSolicitudes);
    document.getElementById('filter-solicitud-servicio')?.addEventListener('change', renderSolicitudes);
    document.getElementById('search-solicitudes')?.addEventListener('input', renderSolicitudes);

    // ==========================================================================
    // 5. MÓDULO 3: GESTIÓN DE CLIENTES & EXPEDIENTES (RF-21 a RF-25)
    // ==========================================================================
    const renderClientes = () => {
        const tbody = document.getElementById('clientes-table-body');
        if (!tbody) return;

        const clientes = DB.get('clientes');
        const filterTipo = document.getElementById('filter-cliente-tipo')?.value || 'todos';
        const searchVal = document.getElementById('search-clientes')?.value.toLowerCase().trim() || '';

        const filtered = clientes.filter(c => {
            const matchTipo = filterTipo === 'todos' || c.tipo === filterTipo;
            const matchSearch = !searchVal || 
                (c.nombre || '').toLowerCase().includes(searchVal) ||
                (c.nit || '').toLowerCase().includes(searchVal) ||
                (c.ciudad || '').toLowerCase().includes(searchVal);
            return matchTipo && matchSearch;
        });

        tbody.innerHTML = filtered.map(c => `
            <tr>
                <td>
                    <strong style="color: #fff;">${c.nombre}</strong><br>
                    <small style="color: var(--color-text-dim);">${c.contacto || 'Sin contacto directo'}</small>
                </td>
                <td style="font-family: monospace;">${c.nit}</td>
                <td><span class="status-pill pill-cyan">${c.tipo}</span></td>
                <td>${c.ciudad}</td>
                <td>${c.telefono}</td>
                <td><span class="menu-badge" style="background: rgba(0, 242, 254, 0.2); color: var(--color-accent);">${c.sedes?.length || 1} sedes</span></td>
                <td>
                    <div class="action-btns-group">
                        <button class="btn-icon-action btn-view-expediente" data-cli-id="${c.id}" title="Ver Expediente Completo (RF-25)">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Listener Expediente
        tbody.querySelectorAll('.btn-view-expediente').forEach(btn => {
            btn.addEventListener('click', () => openExpedienteModal(btn.dataset.cliId));
        });
    };

    document.getElementById('filter-cliente-tipo')?.addEventListener('change', renderClientes);
    document.getElementById('search-clientes')?.addEventListener('input', renderClientes);

    // Modal Nuevo / Editar Cliente (RF-21, RF-23, RF-24)
    const modalCliente = document.getElementById('modal-cliente');
    const openNewClientModal = (initialData = null) => {
        if (!modalCliente) return;
        document.getElementById('cli-id').value = '';
        document.getElementById('cli-nombre').value = initialData?.nombre || '';
        document.getElementById('cli-nit').value = '';
        document.getElementById('cli-ciudad').value = 'Bucaramanga';
        document.getElementById('cli-telefono').value = initialData?.telefono || '';
        document.getElementById('cli-correo').value = initialData?.correo || '';
        document.getElementById('cli-contacto').value = initialData?.contacto || '';
        document.getElementById('cli-direccion').value = '';
        const errNit = document.getElementById('err-cli-nit');
        if (errNit) errNit.textContent = '';
        openModal(modalCliente);
    };

    document.getElementById('btn-open-new-client')?.addEventListener('click', () => openNewClientModal());
    document.getElementById('btn-close-modal-cliente')?.addEventListener('click', () => closeModal(modalCliente));
    document.getElementById('btn-cancel-cliente')?.addEventListener('click', () => closeModal(modalCliente));

    document.getElementById('form-cliente')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nit = document.getElementById('cli-nit').value.trim();
        const cliId = document.getElementById('cli-id').value;

        // RF-23: Control de duplicados por NIT o cédula
        const clientes = DB.get('clientes');
        const duplicado = clientes.find(c => (c.nit || '').toLowerCase() === nit.toLowerCase() && String(c.id) !== String(cliId));
        if (duplicado) {
            const errNit = document.getElementById('err-cli-nit');
            if (errNit) errNit.textContent = `Ya existe un cliente con este NIT/Cédula: "${duplicado.nombre}". Abre su expediente o edita sus datos.`;
            return;
        }

        const nombreVal = document.getElementById('cli-nombre').value.trim();
        const tipoVal = document.getElementById('cli-tipo').value;
        const ciudadVal = document.getElementById('cli-ciudad').value.trim();
        const dirVal = document.getElementById('cli-direccion').value.trim();
        const telVal = document.getElementById('cli-telefono').value.trim();
        const correoVal = document.getElementById('cli-correo').value.trim();
        const contactoVal = document.getElementById('cli-contacto').value.trim();

        const nuevoCliente = {
            id: cliId || 'cli-' + Date.now(),
            nombre: nombreVal,
            nit: nit,
            tipo: tipoVal,
            ciudad: ciudadVal,
            direccionPrincipal: dirVal,
            telefono: telVal,
            correo: correoVal,
            contacto: contactoVal,
            activo: true,
            fechaRegistro: new Date().toISOString().split('T')[0],
            sedes: [
                {
                    id: 'sed-' + Date.now(),
                    nombre: 'Sede Principal',
                    direccion: dirVal,
                    ciudad: ciudadVal,
                    contacto: contactoVal
                }
            ]
        };

        if (DB.apiAvailable) {
            try {
                const payload = {
                    tipoDocumento: nit.includes('-') ? 'NIT' : 'C.C.',
                    nitCedula: nit,
                    razonSocial: nombreVal,
                    tipoCliente: tipoVal,
                    ciudad: ciudadVal,
                    direccionPrincipal: dirVal,
                    telefono: telVal,
                    correo: correoVal,
                    personaContacto: contactoVal,
                    activo: true,
                    sedes: cliId ? undefined : [{
                        nombreSede: 'Sede Principal',
                        direccion: dirVal,
                        ciudad: ciudadVal,
                        personaContacto: contactoVal,
                        telefono: telVal,
                        esPrincipal: true
                    }]
                };
                if (cliId && /^\d+$/.test(String(cliId))) {
                    await DB.apiRequest(`/clientes/${cliId}`, 'PUT', payload);
                } else {
                    await DB.apiRequest('/clientes', 'POST', payload);
                }
                await DB.refreshCollection('clientes', '/clientes', c => DB._mapClienteFromApi(c));
            } catch (err) {
                showToast(`Error guardando cliente en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            if (cliId) DB.update('clientes', cliId, nuevoCliente);
            else DB.insert('clientes', nuevoCliente);
        }

        DB.logActivity(cliId ? 'Edición de cliente' : 'Registro de cliente', `${cliId ? 'Se actualizó' : 'Nuevo cliente registrado:'} ${nombreVal}`, currentUser.nombre);
        closeModal(modalCliente);
        renderClientes();
        showToast(`Cliente "${nombreVal}" guardado con éxito.`);
    });

    // Modal Nuevo Ítem (RF-26, RF-27)
    const modalItem = document.getElementById('modal-nuevo-item');
    document.getElementById('btn-open-new-item')?.addEventListener('click', () => {
        document.getElementById('form-nuevo-item')?.reset();
        syncDynamicSelectors();
        openModal(modalItem);
    });
    document.getElementById('btn-close-modal-item')?.addEventListener('click', () => closeModal(modalItem));
    document.getElementById('btn-cancel-item')?.addEventListener('click', () => closeModal(modalItem));

    document.getElementById('form-nuevo-item')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const codigo = document.getElementById('item-new-codigo').value.trim().toUpperCase();
        const nombre = document.getElementById('item-new-nombre').value.trim();
        const categoria = document.getElementById('item-new-categoria').value;
        const unidad = document.getElementById('item-new-unidad').value;
        const precio = parseFloat(document.getElementById('item-new-precio').value) || 0;
        const tiendaSelect = document.getElementById('item-new-tienda');
        const tiendaId = tiendaSelect?.value || '';
        const tiendaNombre = tiendaSelect?.options[tiendaSelect.selectedIndex]?.dataset?.nombre || 'Proveedor';
        const todayStr = new Date().toISOString().split('T')[0];

        if (DB.apiAvailable) {
            try {
                const catObj = DB.get('categorias').find(c => c.nombre === categoria);
                await DB.apiRequest('/items', 'POST', {
                    codigo,
                    nombre,
                    descripcion: nombre,
                    unidadMedida: unidad,
                    precioBase: precio,
                    esCamara: categoria.toLowerCase().includes('cámara') || categoria.toLowerCase().includes('camara'),
                    categoriaId: catObj && /^\d+$/.test(String(catObj.id)) ? Number(catObj.id) : null,
                    categoriaNombre: categoria,
                    proveedorId: /^\d+$/.test(String(tiendaId)) ? Number(tiendaId) : null
                });
                await DB.refreshCollection('items', '/items', i => DB._mapItemFromApi(i));
            } catch (err) {
                showToast(`Error creando ítem en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            DB.insert('items', {
                id: 'it-' + Date.now(),
                codigo,
                nombre,
                categoria,
                unidad,
                estado: 'activo',
                descripcion: nombre,
                preciosReferencia: [{ tiendaId, tiendaNombre, valor: precio, fecha: todayStr }]
            });
        }

        DB.logActivity('Creación de ítem', `Nuevo ítem agregado: ${codigo} - ${nombre}`, currentUser.nombre);
        closeModal(modalItem);
        renderItems();
        showToast(`Ítem "${codigo}" creado exitosamente.`);
    });

    // Expediente del Cliente (RF-25)
    const modalExpediente = document.getElementById('modal-expediente-cliente');
    const openExpedienteModal = (cliId) => {
        const cliente = DB.getById('clientes', cliId);
        if (!cliente || !modalExpediente) return;

        const cotizaciones = DB.get('cotizaciones').filter(c => String(c.clienteId) === String(cliId));
        const cuentasCobro = DB.get('cuentasCobro').filter(cc => String(cc.clienteId) === String(cliId));
        const reportes = DB.get('reportesTecnicos').filter(r => String(r.clienteId) === String(cliId));
        const equipos = DB.get('equiposInstalados').filter(e => String(e.clienteId) === String(cliId));
        const solicitudes = DB.get('solicitudes').filter(s => (s.nombre || '').toLowerCase().includes((cliente.nombre || '').toLowerCase()));

        // Calcular balances financieros
        const totalFacturado = cuentasCobro.reduce((acc, cc) => acc + cc.valorTotal, 0);
        const saldoPendiente = cuentasCobro.reduce((acc, cc) => acc + cc.saldoPendiente, 0);
        const totalPagado = totalFacturado - saldoPendiente;

        // Encabezado
        document.getElementById('expediente-client-head').innerHTML = `
            <h3>${cliente.nombre}</h3>
            <p class="modal-subhead">NIT/C.C.: ${cliente.nit} | ${cliente.ciudad} | Tel: ${cliente.telefono} | Correo: ${cliente.correo}</p>
        `;

        // Barra de Balance
        document.getElementById('expediente-balance-bar').innerHTML = `
            <div class="balance-item">
                <span>Total Facturado:</span>
                <strong style="color: #fff;">${formatCOP(totalFacturado)}</strong>
            </div>
            <div class="balance-item">
                <span>Total Pagado:</span>
                <strong style="color: var(--color-success);">${formatCOP(totalPagado)}</strong>
            </div>
            <div class="balance-item">
                <span>Saldo Pendiente:</span>
                <strong style="color: var(--color-warning);">${formatCOP(saldoPendiente)}</strong>
            </div>
        `;

        // Pestañas del Expediente
        const container = document.getElementById('expediente-tab-container');
        const renderExpTab = (tabName) => {
            if (tabName === 'exp-cotizaciones') {
                container.innerHTML = cotizaciones.length === 0 ? '<p class="text-muted-sm">Sin cotizaciones registradas.</p>' : `
                    <table class="data-table">
                        <thead><tr><th>Número</th><th>Fecha</th><th>Sede</th><th>Total Neto</th><th>Estado</th></tr></thead>
                        <tbody>
                            ${cotizaciones.map(c => `<tr><td><strong>${c.numero}</strong></td><td>${c.fechaEmision}</td><td>${c.sedeNombre}</td><td>${formatCOP(c.totalNeto)}</td><td><span class="status-pill pill-cyan">${c.estado}</span></td></tr>`).join('')}
                        </tbody>
                    </table>
                `;
            } else if (tabName === 'exp-cobros') {
                container.innerHTML = cuentasCobro.length === 0 ? '<p class="text-muted-sm">Sin cuentas de cobro emitidas.</p>' : `
                    <table class="data-table">
                        <thead><tr><th>Número</th><th>Emisión</th><th>Concepto</th><th>Total</th><th>Saldo</th><th>Estado</th></tr></thead>
                        <tbody>
                            ${cuentasCobro.map(cc => `<tr><td><strong>${cc.numero}</strong></td><td>${cc.fechaEmision}</td><td>${cc.conceptoGeneral}</td><td>${formatCOP(cc.valorTotal)}</td><td>${formatCOP(cc.saldoPendiente)}</td><td><span class="status-pill pill-green">${cc.estado}</span></td></tr>`).join('')}
                        </tbody>
                    </table>
                `;
            } else if (tabName === 'exp-reportes') {
                container.innerHTML = reportes.length === 0 ? '<p class="text-muted-sm">Sin reportes técnicos asociados.</p>' : `
                    <table class="data-table">
                        <thead><tr><th>Acta</th><th>Fecha</th><th>Técnico</th><th>Servicio</th><th>Resultado</th></tr></thead>
                        <tbody>
                            ${reportes.map(r => `<tr><td><strong>${r.numero}</strong></td><td>${r.fechaServicio}</td><td>${r.tecnicoNombre}</td><td>${r.tipoServicio}</td><td>${r.resultado}</td></tr>`).join('')}
                        </tbody>
                    </table>
                `;
            } else if (tabName === 'exp-equipos') {
                container.innerHTML = equipos.length === 0 ? '<p class="text-muted-sm">Sin equipos con garantía registrados.</p>' : `
                    <table class="data-table">
                        <thead><tr><th>Equipo</th><th>Serial</th><th>Instalado</th><th>Vence Garantía</th><th>Estado</th></tr></thead>
                        <tbody>
                            ${equipos.map(e => `<tr><td><strong>${e.modelo}</strong></td><td>${e.serial}</td><td>${e.fechaInstalacion}</td><td>${e.fechaVenceGarantia}</td><td><span class="status-pill pill-green">${e.estado}</span></td></tr>`).join('')}
                        </tbody>
                    </table>
                `;
            } else if (tabName === 'exp-solicitudes') {
                container.innerHTML = solicitudes.length === 0 ? '<p class="text-muted-sm">No hay consultas web asociadas.</p>' : `
                    <table class="data-table">
                        <thead><tr><th>Fecha</th><th>Servicio</th><th>Mensaje</th><th>Estado</th></tr></thead>
                        <tbody>
                            ${solicitudes.map(s => `<tr><td>${s.fecha}</td><td>${s.servicio}</td><td>${s.mensaje}</td><td>${s.estado}</td></tr>`).join('')}
                        </tbody>
                    </table>
                `;
            }
        };

        // Tab click listeners
        modalExpediente.querySelectorAll('.tab-btn').forEach(btn => {
            btn.onclick = () => {
                modalExpediente.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderExpTab(btn.dataset.expTab);
            };
        });

        renderExpTab('exp-cotizaciones');
        openModal(modalExpediente);
    };

    document.getElementById('btn-close-expediente')?.addEventListener('click', () => closeModal(modalExpediente));

    // ==========================================================================
    // 6. MÓDULO 4: ÍTEMS, PRECIOS, PROVEEDORES, CATEGORÍAS & CÁMARAS WEB
    // ==========================================================================
    // Control de pestañas del Módulo 4
    document.querySelectorAll('[data-items-tab]').forEach(tabBtn => {
        tabBtn.addEventListener('click', () => {
            document.querySelectorAll('[data-items-tab]').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.items-tab-panel').forEach(p => p.classList.remove('active'));
            tabBtn.classList.add('active');
            document.getElementById(tabBtn.dataset.itemsTab)?.classList.add('active');
        });
    });

    const modalPrecioRef = document.getElementById('modal-actualizar-precio');
    const openUpdatePriceModal = (itemId) => {
        const item = DB.getById('items', itemId);
        if (!item || !modalPrecioRef) return;
        syncDynamicSelectors();
        document.getElementById('precio-item-id').value = item.id;
        document.getElementById('precio-item-subhead').textContent = `${item.codigo} · ${item.nombre}`;
        document.getElementById('precio-ref-valor').value = '';
        document.getElementById('precio-ref-fecha').value = new Date().toISOString().split('T')[0];
        document.getElementById('precio-ref-url').value = '';
        openModal(modalPrecioRef);
    };

    document.getElementById('btn-close-modal-precio')?.addEventListener('click', () => closeModal(modalPrecioRef));
    document.getElementById('btn-cancel-precio')?.addEventListener('click', () => closeModal(modalPrecioRef));

    document.getElementById('form-actualizar-precio')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const itemId = document.getElementById('precio-item-id').value;
        const item = DB.getById('items', itemId);
        if (!item) return;

        const provSelect = document.getElementById('precio-ref-proveedor');
        const tiendaId = provSelect.value;
        const tiendaNombre = provSelect.options[provSelect.selectedIndex]?.dataset?.nombre || 'Proveedor';
        const valor = parseFloat(document.getElementById('precio-ref-valor').value) || 0;
        const fecha = document.getElementById('precio-ref-fecha').value;
        const url = document.getElementById('precio-ref-url').value.trim();

        if (DB.apiAvailable && /^\d+$/.test(String(item.id)) && /^\d+$/.test(String(tiendaId))) {
            try {
                await DB.apiRequest(`/items/${item.id}/precios`, 'POST', {
                    proveedorId: Number(tiendaId),
                    valor,
                    fechaConsulta: fecha,
                    urlReferencia: url
                });
                await DB.refreshCollection('items', '/items', i => DB._mapItemFromApi(i));
            } catch (err) {
                showToast(`Error guardando precio en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            if (!item.preciosReferencia) item.preciosReferencia = [];
            item.preciosReferencia.unshift({ tiendaId, tiendaNombre, valor, fecha, url });
            DB.update('items', item.id, { preciosReferencia: item.preciosReferencia });
        }
        DB.logActivity('Actualización precio referencia', `Precio ${formatCOP(valor)} en ${tiendaNombre} para ${item.codigo}`, currentUser.nombre);

        closeModal(modalPrecioRef);
        renderItems();
        renderDashboard();
        showToast(`Precio actualizado para ${item.codigo} en ${tiendaNombre}.`);
    });

    const renderProveedores = () => {
        const tbody = document.getElementById('proveedores-table-body');
        if (!tbody) return;
        const proveedores = DB.get('proveedores');
        tbody.innerHTML = proveedores.map(p => `
            <tr>
                <td style="font-family: monospace;">${p.nit || 'S/N'}</td>
                <td><strong>${p.nombre}</strong></td>
                <td>${p.ciudad || '-'}</td>
                <td>${p.contacto || '-'}</td>
                <td><small>${p.telefono || '-'}<br>${p.correo || ''}</small></td>
                <td><span class="status-pill pill-cyan">${p.categoriaSuministro || 'General'}</span></td>
                <td>
                    <div class="action-btns-group">
                        <button class="btn btn-secondary btn-xs btn-edit-prov" data-prov-id="${p.id}">Editar</button>
                    </div>
                </td>
            </tr>
        `).join('');

        tbody.querySelectorAll('.btn-edit-prov').forEach(btn => {
            btn.addEventListener('click', () => openProveedorModal(DB.getById('proveedores', btn.dataset.provId)));
        });
    };

    const modalProveedor = document.getElementById('modal-proveedor');
    const openProveedorModal = (prov = null) => {
        if (!modalProveedor) return;
        document.getElementById('form-proveedor')?.reset();
        if (prov) {
            document.getElementById('modal-proveedor-title').textContent = `Editar Proveedor: ${prov.nombre}`;
            document.getElementById('prov-id').value = prov.id;
            document.getElementById('prov-nit').value = prov.nit || '';
            document.getElementById('prov-nombre').value = prov.nombre || '';
            document.getElementById('prov-ciudad').value = prov.ciudad || '';
            document.getElementById('prov-categoria').value = prov.categoriaSuministro || '';
            document.getElementById('prov-contacto').value = prov.contacto || '';
            document.getElementById('prov-telefono').value = prov.telefono || '';
            document.getElementById('prov-correo').value = prov.correo || '';
            document.getElementById('prov-enlace').value = prov.enlace || '';
        } else {
            document.getElementById('modal-proveedor-title').textContent = 'Registrar Nuevo Proveedor';
            document.getElementById('prov-id').value = '';
        }
        openModal(modalProveedor);
    };

    document.getElementById('btn-open-new-proveedor')?.addEventListener('click', () => openProveedorModal());
    document.getElementById('btn-close-modal-proveedor')?.addEventListener('click', () => closeModal(modalProveedor));
    document.getElementById('btn-cancel-proveedor')?.addEventListener('click', () => closeModal(modalProveedor));

    document.getElementById('form-proveedor')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('prov-id').value;
        const nombreVal = document.getElementById('prov-nombre').value.trim();
        const nitVal = document.getElementById('prov-nit').value.trim();
        const ciudadVal = document.getElementById('prov-ciudad').value.trim();
        const catSum = document.getElementById('prov-categoria').value.trim() || 'General';
        const contactoVal = document.getElementById('prov-contacto').value.trim();
        const telefonoVal = document.getElementById('prov-telefono').value.trim();
        const correoVal = document.getElementById('prov-correo').value.trim();
        const enlaceVal = document.getElementById('prov-enlace').value.trim();

        if (DB.apiAvailable) {
            try {
                const payload = {
                    nit: nitVal || null,
                    razonSocial: nombreVal,
                    ciudad: ciudadVal,
                    categoriaSuministro: catSum,
                    contactoNombre: contactoVal,
                    telefono: telefonoVal,
                    correo: correoVal,
                    enlaceWeb: enlaceVal,
                    activo: true
                };
                if (id && /^\d+$/.test(String(id))) {
                    await DB.apiRequest(`/proveedores/${id}`, 'PUT', payload);
                } else {
                    await DB.apiRequest('/proveedores', 'POST', payload);
                }
                await DB.refreshCollection('proveedores', '/proveedores', p => DB._mapProveedorFromApi(p));
            } catch (err) {
                showToast(`Error guardando proveedor en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            const provObj = {
                id: id || 'prov-' + Date.now(),
                nit: nitVal,
                nombre: nombreVal,
                ciudad: ciudadVal,
                categoriaSuministro: catSum,
                contacto: contactoVal,
                telefono: telefonoVal,
                correo: correoVal,
                enlace: enlaceVal,
                activo: true
            };
            if (id) DB.update('proveedores', id, provObj);
            else DB.insert('proveedores', provObj);
        }

        DB.logActivity(id ? 'Edición proveedor' : 'Nuevo proveedor', `Proveedor guardado: ${nombreVal}`, currentUser.nombre);
        closeModal(modalProveedor);
        syncDynamicSelectors();
        renderProveedores();
        showToast(`Proveedor "${nombreVal}" guardado en MySQL y sincronizado.`);
    });

    const renderCategorias = () => {
        const tbody = document.getElementById('categorias-table-body');
        if (!tbody) return;
        const categorias = DB.get('categorias');
        tbody.innerHTML = categorias.map(c => `
            <tr>
                <td style="font-family: monospace; color: var(--color-accent); font-weight: bold;">${c.codigo}</td>
                <td><strong>${c.nombre}</strong></td>
                <td><span class="status-pill ${c.tipo === 'SERVICIO' ? 'pill-blue' : 'pill-cyan'}">${c.tipo}</span></td>
                <td><small>${c.descripcion || '-'}</small></td>
                <td><span class="status-pill pill-green">${c.activo !== false ? 'Activa' : 'Inactiva'}</span></td>
                <td>
                    <button class="btn btn-secondary btn-xs btn-edit-cat" data-cat-id="${c.id}">Editar</button>
                </td>
            </tr>
        `).join('');

        tbody.querySelectorAll('.btn-edit-cat').forEach(btn => {
            btn.addEventListener('click', () => openCategoriaModal(DB.getById('categorias', btn.dataset.catId)));
        });
    };

    const modalCategoria = document.getElementById('modal-categoria');
    const openCategoriaModal = (cat = null) => {
        if (!modalCategoria) return;
        document.getElementById('form-categoria')?.reset();
        if (cat) {
            document.getElementById('modal-categoria-title').textContent = `Editar Categoría: ${cat.nombre}`;
            document.getElementById('cat-id').value = cat.id;
            document.getElementById('cat-codigo').value = cat.codigo;
            document.getElementById('cat-tipo').value = cat.tipo || 'PRODUCTO';
            document.getElementById('cat-nombre').value = cat.nombre;
            document.getElementById('cat-descripcion').value = cat.descripcion || '';
        } else {
            document.getElementById('modal-categoria-title').textContent = 'Crear Nueva Categoría';
            document.getElementById('cat-id').value = '';
        }
        openModal(modalCategoria);
    };

    document.getElementById('btn-open-new-categoria')?.addEventListener('click', () => openCategoriaModal());
    document.getElementById('btn-close-modal-categoria')?.addEventListener('click', () => closeModal(modalCategoria));
    document.getElementById('btn-cancel-categoria')?.addEventListener('click', () => closeModal(modalCategoria));

    document.getElementById('form-categoria')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('cat-id').value;
        const codigoVal = document.getElementById('cat-codigo').value.trim().toUpperCase();
        const tipoVal = document.getElementById('cat-tipo').value;
        const nombreVal = document.getElementById('cat-nombre').value.trim();
        const descVal = document.getElementById('cat-descripcion').value.trim();

        if (DB.apiAvailable) {
            try {
                const payload = { codigo: codigoVal, tipo: tipoVal, nombre: nombreVal, descripcion: descVal, activo: true };
                if (id && /^\d+$/.test(String(id))) {
                    await DB.apiRequest(`/categorias/${id}`, 'PUT', payload);
                } else {
                    await DB.apiRequest('/categorias', 'POST', payload);
                }
                await DB.refreshCollection('categorias', '/categorias', c => DB._mapCategoriaFromApi(c));
            } catch (err) {
                showToast(`Error guardando categoría en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            const catObj = { id: id || 'cat-' + Date.now(), codigo: codigoVal, tipo: tipoVal, nombre: nombreVal, descripcion: descVal, activo: true };
            if (id) DB.update('categorias', id, catObj);
            else DB.insert('categorias', catObj);
        }

        DB.logActivity(id ? 'Edición categoría' : 'Nueva categoría', `Categoría guardada: ${nombreVal}`, currentUser.nombre);
        closeModal(modalCategoria);
        syncDynamicSelectors();
        renderCategorias();
        showToast(`Categoría "${nombreVal}" guardada correctamente.`);
    });

    const renderAdminCamaras = () => {
        const tbody = document.getElementById('admin-camaras-table-body');
        if (!tbody) return;
        const camaras = DB.get('catalogoCamaras');
        tbody.innerHTML = camaras.map(cam => `
            <tr>
                <td><img src="${cam.imagenPrincipal}" alt="${cam.modelo}" class="cam-thumb-admin"></td>
                <td><strong>${cam.modelo}</strong><br><small style="color:var(--color-text-dim);">${cam.espacioRecomendado || ''}</small></td>
                <td><span class="status-pill ${cam.ubicacion === 'exterior' ? 'pill-amber' : 'pill-cyan'}">${cam.ubicacion}</span></td>
                <td><span class="status-pill pill-blue">${cam.tecnologia}</span></td>
                <td><small>${cam.resolucion}</small></td>
                <td><span class="status-pill ${cam.activo ? 'pill-green' : 'pill-gray'}">${cam.activo ? 'Visible en Web' : 'Oculta'}</span></td>
                <td>
                    <div class="action-btns-group">
                        <button class="btn btn-secondary btn-xs btn-edit-camara" data-cam-id="${cam.id}">Editar</button>
                        <button class="btn btn-secondary btn-xs btn-toggle-camara" data-cam-id="${cam.id}">${cam.activo ? 'Ocultar' : 'Activar'}</button>
                    </div>
                </td>
            </tr>
        `).join('');

        tbody.querySelectorAll('.btn-edit-camara').forEach(btn => {
            btn.addEventListener('click', () => openCamaraModal(DB.getById('catalogoCamaras', btn.dataset.camId)));
        });
        tbody.querySelectorAll('.btn-toggle-camara').forEach(btn => {
            btn.addEventListener('click', async () => {
                const cam = DB.getById('catalogoCamaras', btn.dataset.camId);
                if (!cam) return;
                const nuevoEstado = !cam.activo;
                if (DB.apiAvailable && /^\d+$/.test(String(cam.id))) {
                    try {
                        await DB.apiRequest(`/camaras/${cam.id}/estado`, 'PATCH', { activaEnCatalogo: nuevoEstado });
                        await DB.refreshCollection('catalogoCamaras', '/camaras', c => DB._mapCameraFromApi(c));
                    } catch (err) {
                        showToast(`Error cambiando estado en MySQL: ${err.message}`, 'error');
                        return;
                    }
                } else {
                    DB.update('catalogoCamaras', cam.id, { activo: nuevoEstado });
                }
                renderAdminCamaras();
                showToast(`Producto "${cam.modelo}" ${nuevoEstado ? 'activado en web pública' : 'ocultado de web pública'}.`);
            });
        });
    };

    const modalCamara = document.getElementById('modal-camara');
    const openCamaraModal = (cam = null) => {
        if (!modalCamara) return;
        document.getElementById('form-camara')?.reset();
        if (cam) {
            document.getElementById('modal-camara-title').textContent = `Editar Producto Web: ${cam.modelo}`;
            document.getElementById('cam-id').value = cam.id;
            document.getElementById('cam-modelo').value = cam.modelo;
            document.getElementById('cam-ubicacion').value = cam.ubicacion;
            document.getElementById('cam-tecnologia').value = cam.tecnologia;
            document.getElementById('cam-resolucion').value = cam.resolucion;
            document.getElementById('cam-wifi').value = cam.wifi;
            document.getElementById('cam-vision').value = cam.visionNocturna;
            document.getElementById('cam-imagen').value = cam.imagenPrincipal;
            document.getElementById('cam-activo').value = String(cam.activo);
            document.getElementById('cam-espacio').value = cam.espacioRecomendado || '';
            document.getElementById('cam-descripcion').value = cam.descripcion || '';
            document.getElementById('cam-requisitos').value = (cam.requisitosUso || []).join('\n');
        } else {
            document.getElementById('modal-camara-title').textContent = 'Publicar Nuevo Producto / Cámara en Web';
            document.getElementById('cam-id').value = '';
            document.getElementById('cam-imagen').value = 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80';
        }
        openModal(modalCamara);
    };

    document.getElementById('btn-open-new-camara')?.addEventListener('click', () => openCamaraModal());
    document.getElementById('btn-close-modal-camara')?.addEventListener('click', () => closeModal(modalCamara));
    document.getElementById('btn-cancel-camara')?.addEventListener('click', () => closeModal(modalCamara));

    document.getElementById('btn-upload-cam-img')?.addEventListener('click', () => {
        document.getElementById('cam-imagen-file')?.click();
    });

    document.getElementById('cam-imagen-file')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                const maxW = 800;
                const scale = img.width > maxW ? (maxW / img.width) : 1;
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
                const urlInput = document.getElementById('cam-imagen');
                if (urlInput) urlInput.value = dataUrl;
                showToast(`Imagen "${file.name}" cargada correctamente.`);
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    });

    document.getElementById('form-camara')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('cam-id').value;
        const imgUrl = document.getElementById('cam-imagen').value.trim();
        const reqLines = document.getElementById('cam-requisitos').value
            .split('\n').map(l => l.trim()).filter(Boolean);

        const modeloVal = document.getElementById('cam-modelo').value.trim();
        const ubicacionVal = document.getElementById('cam-ubicacion').value;
        const tecnologiaVal = document.getElementById('cam-tecnologia').value;
        const resolucionVal = document.getElementById('cam-resolucion').value.trim();
        const wifiVal = document.getElementById('cam-wifi').value.trim();
        const visionVal = document.getElementById('cam-vision').value.trim();
        const espacioVal = document.getElementById('cam-espacio').value.trim() || 'Oficinas, comercios y hogares.';
        const descripcionVal = document.getElementById('cam-descripcion').value.trim();
        const activoVal = document.getElementById('cam-activo').value === 'true';
        const reqsFinal = reqLines.length ? reqLines : ['Instalación y configuración técnica recomendada por M&L.'];

        if (DB.apiAvailable) {
            try {
                const payload = {
                    id: (id && /^\d+$/.test(String(id))) ? Number(id) : null,
                    modelo: modeloVal,
                    ubicacion: ubicacionVal,
                    tecnologia: tecnologiaVal,
                    resolucion: resolucionVal,
                    conectividadWifi: wifiVal,
                    visionNocturna: visionVal,
                    espacioRecomendado: espacioVal,
                    descripcionComercial: descripcionVal,
                    activaEnCatalogo: activoVal,
                    imagenPrincipal: imgUrl,
                    imagenes: imgUrl ? [imgUrl] : [],
                    requisitosUso: reqsFinal
                };
                await DB.apiRequest('/camaras', 'POST', payload);
                await Promise.all([
                    DB.refreshCollection('catalogoCamaras', '/camaras', c => DB._mapCameraFromApi(c)),
                    DB.refreshCollection('items', '/items', i => DB._mapItemFromApi(i))
                ]);
            } catch (err) {
                showToast(`Error guardando cámara en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            const camObj = {
                id: id || 'cam-' + Date.now(),
                modelo: modeloVal,
                ubicacion: ubicacionVal,
                tecnologia: tecnologiaVal,
                resolucion: resolucionVal,
                wifi: wifiVal,
                visionNocturna: visionVal,
                imagenPrincipal: imgUrl,
                imagenes: [imgUrl],
                espacioRecomendado: espacioVal,
                descripcion: descripcionVal,
                requisitosUso: reqsFinal,
                activo: activoVal
            };
            if (id) DB.update('catalogoCamaras', id, camObj);
            else DB.insert('catalogoCamaras', camObj);
        }

        DB.logActivity(id ? 'Edición catálogo web' : 'Nuevo producto web', `Cámara guardada: ${modeloVal}`, currentUser.nombre);
        closeModal(modalCamara);
        renderAdminCamaras();
        showToast(`"${modeloVal}" guardada en MySQL y reflejada en el catálogo público.`);
    });

    const renderItems = () => {
        syncDynamicSelectors();
        renderProveedores();
        renderCategorias();
        renderAdminCamaras();

        const tbody = document.getElementById('items-table-body');
        if (!tbody) return;

        const items = DB.get('items');
        const filterCat = document.getElementById('filter-item-categoria')?.value || 'todas';
        const searchVal = document.getElementById('search-items')?.value.toLowerCase().trim() || '';

        const hoy = new Date();
        const filtered = items.filter(it => {
            const matchCat = filterCat === 'todas' || it.categoria === filterCat;
            const matchSearch = !searchVal || 
                (it.codigo || '').toLowerCase().includes(searchVal) ||
                (it.nombre || '').toLowerCase().includes(searchVal) ||
                (it.categoria || '').toLowerCase().includes(searchVal);
            return matchCat && matchSearch;
        });

        tbody.innerHTML = filtered.map(it => {
            // RF-29: Encontrar precio más bajo y días transcurridos
            let lowestPrice = Infinity;
            let lowestStore = '';
            let maxDays = 0;

            if (it.preciosReferencia && it.preciosReferencia.length > 0) {
                it.preciosReferencia.forEach(p => {
                    if (p.valor < lowestPrice) {
                        lowestPrice = p.valor;
                        lowestStore = p.tiendaNombre;
                    }
                    const fConsulta = p.fecha ? new Date(p.fecha) : null;
                    const diff = (fConsulta && !isNaN(fConsulta.getTime())) ? Math.floor((hoy - fConsulta) / (1000 * 60 * 60 * 24)) : 0;
                    if (diff > maxDays) maxDays = diff;
                });
            } else {
                lowestPrice = 0;
            }

            // RF-30: Alerta desactualizado (>30 días)
            const isDesactualizado = maxDays > 30;

            return `
                <tr>
                    <td style="font-family: monospace; color: var(--color-accent); font-weight: bold;">${it.codigo}</td>
                    <td>
                        <strong>${it.nombre}</strong><br>
                        <small style="color: var(--color-text-dim);">${it.descripcion}</small>
                    </td>
                    <td><span class="status-pill pill-blue">${it.categoria}</span></td>
                    <td>${it.unidad}</td>
                    <td>
                        <small>
                            ${it.preciosReferencia?.map(p => `• ${p.tiendaNombre}: ${formatCOP(p.valor)} (${p.fecha})<br>`).join('') || 'Sin precios'}
                        </small>
                    </td>
                    <td>
                        <strong style="color: var(--color-success); font-family: monospace;">${formatCOP(lowestPrice)}</strong><br>
                        <small style="color: var(--color-text-dim);">${lowestStore}</small>
                    </td>
                    <td>
                        ${isDesactualizado 
                            ? `<span class="status-pill pill-amber" title="Consulta hace ${maxDays} días">Desactualizado (${maxDays}d)</span>` 
                            : `<span class="status-pill pill-green">Al día (${maxDays}d)</span>`
                        }
                    </td>
                    <td>
                        <button class="btn btn-secondary btn-xs btn-add-ref-price" data-item-id="${it.id}">
                            + Actualizar Precio
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        tbody.querySelectorAll('.btn-add-ref-price').forEach(btn => {
            btn.addEventListener('click', () => openUpdatePriceModal(btn.dataset.itemId));
        });
    };

    document.getElementById('filter-item-categoria')?.addEventListener('change', renderItems);
    document.getElementById('search-items')?.addEventListener('input', renderItems);

    // ==========================================================================
    // 7. MÓDULO 5: COTIZACIONES FORMALES (RF-33 a RF-44)
    // ==========================================================================
    const renderCotizaciones = () => {
        const tbody = document.getElementById('cotizaciones-table-body');
        if (!tbody) return;

        const cotizaciones = DB.get('cotizaciones');
        const filterEstado = document.getElementById('filter-quote-estado')?.value || 'todos';
        const searchVal = document.getElementById('search-cotizaciones')?.value.toLowerCase().trim() || '';

        const filtered = cotizaciones.filter(c => {
            const matchEst = filterEstado === 'todos' || c.estado === filterEstado;
            const matchSearch = !searchVal || 
                (c.numero || '').toLowerCase().includes(searchVal) ||
                (c.clienteNombre || '').toLowerCase().includes(searchVal);
            return matchEst && matchSearch;
        });

        const pillClasses = {
            'Borrador': 'pill-gray',
            'Enviada': 'pill-blue',
            'Aprobada': 'pill-green',
            'Rechazada': 'pill-red',
            'Vencida': 'pill-amber'
        };

        tbody.innerHTML = filtered.map(c => `
            <tr>
                <td style="font-family: monospace; font-weight: bold; color: var(--color-accent);">${c.numero}</td>
                <td><strong>${c.clienteNombre}</strong></td>
                <td><small>${c.sedeNombre}</small></td>
                <td>${c.fechaEmision}</td>
                <td>${c.fechaVencimiento}</td>
                <td style="font-family: monospace; font-weight: 700; color: #fff;">${formatCOP(c.totalNeto)}</td>
                <td><span class="status-pill ${pillClasses[c.estado] || 'pill-gray'}">${c.estado}</span></td>
                <td>
                    <div class="action-btns-group">
                        ${c.estado === 'Borrador' || c.estado === 'Enviada' ? `
                            <button class="btn-icon-action btn-edit-quote" data-quote-id="${c.id}" title="Editar Cotización (${c.estado})" style="color: var(--color-accent);">
                                <svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                            </button>
                        ` : ''}
                        <button class="btn-icon-action btn-view-pdf" data-doc-type="cotizacion" data-doc-id="${c.id}" title="Imprimir / Guardar en PDF (RF-41)">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>
                        </button>
                        <button class="btn-icon-action btn-duplicate-quote" data-quote-id="${c.id}" title="Duplicar Cotización (RF-42)">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                        </button>
                        ${c.estado === 'Aprobada' && !c.cuentaCobroId ? `
                            <button class="btn-icon-action btn-quote-to-bill" data-quote-id="${c.id}" title="Generar Cuenta de Cobro (RF-45)" style="color: var(--color-success);">
                                <svg viewBox="0 0 24 24"><path fill="currentColor" d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `).join('');

        // Listeners
        tbody.querySelectorAll('.btn-edit-quote').forEach(btn => {
            btn.addEventListener('click', () => {
                const quote = DB.getById('cotizaciones', btn.dataset.quoteId);
                if (quote) openNewQuoteModal(quote);
            });
        });

        tbody.querySelectorAll('.btn-view-pdf').forEach(btn => {
            btn.addEventListener('click', () => openDocumentViewer(btn.dataset.docType, btn.dataset.docId));
        });

        tbody.querySelectorAll('.btn-duplicate-quote').forEach(btn => {
            btn.addEventListener('click', () => duplicateQuote(btn.dataset.quoteId));
        });

        tbody.querySelectorAll('.btn-quote-to-bill').forEach(btn => {
            btn.addEventListener('click', () => convertQuoteToBill(btn.dataset.quoteId));
        });
    };

    document.getElementById('filter-quote-estado')?.addEventListener('change', renderCotizaciones);
    document.getElementById('search-cotizaciones')?.addEventListener('input', renderCotizaciones);

    // Modal Crear / Editar Cotización
    const modalQuote = document.getElementById('modal-cotizacion');
    const quoteClientSelect = document.getElementById('quote-client-select');
    const quoteSedeSelect = document.getElementById('quote-sede-select');
    let currentQuoteItems = [];

    const openNewQuoteModal = (quoteToEdit = null, fromSolicitud = null) => {
        if (!modalQuote) return;
        const clientes = DB.get('clientes');
        
        // Poblar clientes
        quoteClientSelect.innerHTML = '<option value="">-- Seleccionar Cliente --</option>' + 
            clientes.map(c => `<option value="${c.id}">${c.nombre} (${c.nit})</option>`).join('');

        quoteClientSelect.onchange = () => {
            const selectedCli = DB.getById('clientes', quoteClientSelect.value);
            if (selectedCli && selectedCli.sedes) {
                quoteSedeSelect.innerHTML = selectedCli.sedes.map(s => `<option value="${s.id}">${s.nombre} - ${s.direccion}</option>`).join('');
            } else {
                quoteSedeSelect.innerHTML = '<option value="sed-gen">Sede Única / Principal</option>';
            }
        };

        if (quoteToEdit) {
            document.getElementById('modal-quote-title').textContent = `Editar Cotización ${quoteToEdit.numero}`;
            document.getElementById('quote-id').value = quoteToEdit.id;
            document.getElementById('quote-number-preview').value = quoteToEdit.numero;
            document.getElementById('quote-date-issue').value = quoteToEdit.fechaEmision;
            document.getElementById('quote-validity-days').value = quoteToEdit.validezDias;
            document.getElementById('quote-status-select').value = quoteToEdit.estado;
            document.getElementById('quote-observations').value = quoteToEdit.observaciones;
            document.getElementById('quote-discount-val').value = quoteToEdit.descuentoValor || 0;
            document.getElementById('quote-discount-type').value = quoteToEdit.descuentoTipo || 'porcentaje';
            quoteClientSelect.value = quoteToEdit.clienteId;
            quoteClientSelect.dispatchEvent(new Event('change'));
            if (quoteToEdit.sedeId) quoteSedeSelect.value = quoteToEdit.sedeId;
            if (quoteSedeSelect.selectedIndex === -1 && quoteSedeSelect.options.length > 0) quoteSedeSelect.selectedIndex = 0;
            currentQuoteItems = JSON.parse(JSON.stringify(quoteToEdit.items || []));
        } else {
            document.getElementById('modal-quote-title').textContent = 'Generador de Cotización Formal';
            document.getElementById('quote-id').value = '';
            document.getElementById('quote-number-preview').value = DB.getNextQuoteNumber(false);
            document.getElementById('quote-date-issue').value = new Date().toISOString().split('T')[0];
            document.getElementById('quote-validity-days').value = '15';
            document.getElementById('quote-status-select').value = 'Borrador';
            document.getElementById('quote-observations').value = 'Validez de la oferta: 15 días calendario. Precios netos en pesos colombianos. Régimen no responsable de IVA (Código 49 RUT). Pagos vía transferencia bancaria o Nequi.';
            document.getElementById('quote-discount-val').value = '0';
            currentQuoteItems = [
                { codigo: 'SRV-01', descripcion: 'Diagnóstico técnico e instalación inicial', cantidad: 1, valorUnitario: 120000, totalLinea: 120000 }
            ];

            if (fromSolicitud) {
                document.getElementById('quote-observations').value += `\nGenerada a partir de consulta de ${fromSolicitud.nombre}: "${fromSolicitud.mensaje}"`;
            }
        }

        renderQuoteItemsTable();
        calculateQuoteTotals();
        openModal(modalQuote);
    };

    const renderQuoteItemsTable = () => {
        const tbody = document.getElementById('quote-items-tbody');
        if (!tbody) return;

        tbody.innerHTML = currentQuoteItems.map((item, idx) => `
            <tr data-row-idx="${idx}">
                <td>
                    <input type="text" class="item-desc-input" data-idx="${idx}" value="${escapeHtmlAttr(item.descripcion)}">
                </td>
                <td>
                    <input type="number" step="any" min="0" class="item-qty-input" data-idx="${idx}" value="${item.cantidad}">
                </td>
                <td>
                    <input type="number" step="any" min="0" class="item-price-input" data-idx="${idx}" value="${item.valorUnitario}">
                </td>
                <td class="row-total-cell" style="font-family: monospace; font-weight: bold;">
                    ${formatCOP(item.totalLinea)}
                </td>
                <td>
                    <button type="button" class="btn-icon-action btn-del-item" data-idx="${idx}" style="color: #ef4444;">&times;</button>
                </td>
            </tr>
        `).join('');

        // Listeners sin reconstruir el DOM en cada tecla (evita bug de backspace y pérdida de cursor)
        tbody.querySelectorAll('.item-desc-input').forEach(i => {
            i.oninput = (e) => {
                const idx = parseInt(e.target.dataset.idx, 10);
                currentQuoteItems[idx].descripcion = e.target.value;
            };
        });

        const updateRowTotals = (inputEl) => {
            const idx = parseInt(inputEl.dataset.idx, 10);
            const row = inputEl.closest('tr');
            const item = currentQuoteItems[idx];
            if (!item) return;
            item.totalLinea = (item.cantidad || 0) * (item.valorUnitario || 0);
            const totalCell = row?.querySelector('.row-total-cell');
            if (totalCell) totalCell.textContent = formatCOP(item.totalLinea);
            calculateQuoteTotals();
        };

        tbody.querySelectorAll('.item-qty-input').forEach(i => {
            i.oninput = (e) => {
                const idx = parseInt(e.target.dataset.idx, 10);
                const raw = e.target.value;
                currentQuoteItems[idx].cantidad = raw === '' ? 0 : (parseFloat(raw) || 0);
                updateRowTotals(e.target);
            };
            i.onblur = (e) => {
                const idx = parseInt(e.target.dataset.idx, 10);
                if (e.target.value === '' || parseFloat(e.target.value) <= 0) {
                    currentQuoteItems[idx].cantidad = 1;
                    e.target.value = '1';
                    updateRowTotals(e.target);
                }
            };
        });

        tbody.querySelectorAll('.item-price-input').forEach(i => {
            i.oninput = (e) => {
                const idx = parseInt(e.target.dataset.idx, 10);
                const raw = e.target.value;
                currentQuoteItems[idx].valorUnitario = raw === '' ? 0 : (parseFloat(raw) || 0);
                updateRowTotals(e.target);
            };
            i.onblur = (e) => {
                const idx = parseInt(e.target.dataset.idx, 10);
                if (e.target.value === '' || parseFloat(e.target.value) < 0) {
                    currentQuoteItems[idx].valorUnitario = 0;
                    e.target.value = '0';
                    updateRowTotals(e.target);
                }
            };
        });

        tbody.querySelectorAll('.btn-del-item').forEach(b => {
            b.onclick = () => {
                const idx = parseInt(b.dataset.idx, 10);
                currentQuoteItems.splice(idx, 1);
                renderQuoteItemsTable();
                calculateQuoteTotals();
            };
        });
    };

    const calculateQuoteTotals = () => {
        const subtotal = currentQuoteItems.reduce((acc, it) => acc + (it.totalLinea || 0), 0);
        const discVal = parseFloat(document.getElementById('quote-discount-val')?.value) || 0;
        const discType = document.getElementById('quote-discount-type')?.value || 'porcentaje';

        let discountMonto = 0;
        if (discType === 'porcentaje') {
            discountMonto = (subtotal * discVal) / 100;
        } else {
            discountMonto = discVal;
        }
        if (discountMonto > subtotal) discountMonto = subtotal;

        const totalNeto = subtotal - discountMonto;

        document.getElementById('quote-calc-subtotal').textContent = formatCOP(subtotal);
        document.getElementById('quote-calc-discount').textContent = `-${formatCOP(discountMonto)}`;
        document.getElementById('quote-calc-total').textContent = formatCOP(totalNeto);

        return { subtotal, discountMonto, totalNeto };
    };

    document.getElementById('quote-discount-val')?.addEventListener('input', calculateQuoteTotals);
    document.getElementById('quote-discount-type')?.addEventListener('change', calculateQuoteTotals);

    // Agregar ítem libre o del catálogo
    document.getElementById('btn-add-custom-item')?.addEventListener('click', () => {
        currentQuoteItems.push({
            codigo: 'LIBRE',
            descripcion: 'Nuevo concepto de servicio o material',
            cantidad: 1,
            valorUnitario: 50000,
            totalLinea: 50000
        });
        renderQuoteItemsTable();
        calculateQuoteTotals();
    });

    // Buscador rápido y limpio de productos para cotización (sin alertas de inventario)
    const modalBuscarProducto = document.getElementById('modal-buscar-producto');
    const quoteProductSearchInput = document.getElementById('quote-product-search-input');

    const renderQuoteProductPicker = () => {
        const tbody = document.getElementById('quote-product-picker-body');
        if (!tbody) return;
        const q = (quoteProductSearchInput?.value || '').toLowerCase().trim();
        const items = DB.get('items').filter(it =>
            !q ||
            (it.codigo || '').toLowerCase().includes(q) ||
            (it.nombre || '').toLowerCase().includes(q) ||
            (it.categoria || '').toLowerCase().includes(q)
        );

        tbody.innerHTML = items.map(it => {
            let initPrice = 100000;
            if (it.preciosReferencia && it.preciosReferencia.length > 0) {
                initPrice = Math.min(...it.preciosReferencia.map(p => p.valor));
            }
            return `
                <tr>
                    <td style="font-family: monospace; color: var(--color-accent); font-weight: bold;">${it.codigo}</td>
                    <td><strong>${it.nombre}</strong><br><small style="color: var(--color-text-dim);">${it.unidad || 'unidad'}</small></td>
                    <td><span class="status-pill pill-blue">${it.categoria}</span></td>
                    <td style="font-family: monospace; font-weight: 700; color: var(--color-success);">${formatCOP(initPrice)}</td>
                    <td>
                        <button type="button" class="btn btn-primary btn-xs btn-pick-quote-item" data-item-id="${it.id}" data-price="${initPrice}">
                            + Agregar
                        </button>
                    </td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="5" class="text-center text-muted-sm">No se encontraron productos con ese criterio.</td></tr>';

        tbody.querySelectorAll('.btn-pick-quote-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const found = DB.getById('items', btn.dataset.itemId);
                const initPrice = parseFloat(btn.dataset.price) || 0;
                if (found) {
                    currentQuoteItems.push({
                        codigo: found.codigo,
                        descripcion: found.nombre,
                        cantidad: 1,
                        valorUnitario: initPrice,
                        totalLinea: initPrice
                    });
                    renderQuoteItemsTable();
                    calculateQuoteTotals();
                    showToast(`Agregado "${found.nombre}" a la cotización.`);
                }
            });
        });
    };

    quoteProductSearchInput?.addEventListener('input', renderQuoteProductPicker);
    document.getElementById('btn-close-buscar-producto')?.addEventListener('click', () => {
        closeModal(modalBuscarProducto);
    });

    document.getElementById('btn-add-item-from-catalog')?.addEventListener('click', () => {
        if (!modalBuscarProducto) return;
        if (quoteProductSearchInput) quoteProductSearchInput.value = '';
        renderQuoteProductPicker();
        openModal(modalBuscarProducto);
        setTimeout(() => quoteProductSearchInput?.focus(), 50);
    });

    // Guardar Cotización Formulario
    document.getElementById('form-cotizacion')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const client = DB.getById('clientes', quoteClientSelect.value);
        if (!client) {
            showToast('Debes seleccionar un cliente registrado.', 'warning');
            return;
        }
        if (currentQuoteItems.length === 0) {
            showToast('Agrega al menos un ítem o concepto a la cotización.', 'warning');
            return;
        }

        const totals = calculateQuoteTotals();
        const quoteId = document.getElementById('quote-id').value;
        const fechaEmision = document.getElementById('quote-date-issue').value;
        const validez = parseInt(document.getElementById('quote-validity-days').value) || 15;
        const dVence = new Date(fechaEmision);
        dVence.setDate(dVence.getDate() + validez);
        const fechaVencimiento = dVence.toISOString().split('T')[0];
        const estadoVal = document.getElementById('quote-status-select').value;
        const descTipoVal = document.getElementById('quote-discount-type').value;
        const descValorVal = parseFloat(document.getElementById('quote-discount-val').value) || 0;
        const obsVal = document.getElementById('quote-observations').value;
        const sedeNombreVal = quoteSedeSelect.options[quoteSedeSelect.selectedIndex]?.text || 'Sede Principal';

        if (DB.apiAvailable && /^\d+$/.test(String(client.id))) {
            try {
                const payload = {
                    cliente: { id: Number(client.id) },
                    sucursal: /^\d+$/.test(String(quoteSedeSelect.value)) ? { id: Number(quoteSedeSelect.value) } : null,
                    snapshotSedeNombre: sedeNombreVal,
                    fechaEmision,
                    fechaVencimiento,
                    validezDias: validez,
                    estado: estadoVal,
                    descuentoTipo: descTipoVal,
                    descuentoValor: descValorVal,
                    subtotal: totals.subtotal,
                    descuentoMonto: totals.discountMonto,
                    totalNeto: totals.totalNeto,
                    observaciones: obsVal,
                    items: currentQuoteItems.map(it => ({
                        codigo: it.codigo || 'LIBRE',
                        descripcion: it.descripcion || 'Servicio / material',
                        cantidad: Number(it.cantidad || 1),
                        valorUnitario: Number(it.valorUnitario || 0),
                        totalLinea: Number(it.totalLinea || 0)
                    }))
                };
                if (quoteId && /^\d+$/.test(String(quoteId))) {
                    await DB.apiRequest(`/cotizaciones/${quoteId}`, 'PUT', payload);
                    showToast(`Cotización actualizada en MySQL correctamente.`);
                } else {
                    const created = await DB.apiRequest('/cotizaciones', 'POST', payload);
                    showToast(`Cotización ${created.numero || ''} creada en MySQL.`);
                }
                await DB.refreshCollection('cotizaciones', '/cotizaciones', c => DB._mapCotizacionFromApi(c));
                await DB.refreshConsecutivePreview();
            } catch (err) {
                showToast(`Error guardando cotización en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            const numero = quoteId
                ? document.getElementById('quote-number-preview').value
                : DB.getNextQuoteNumber(true);
            const quoteObj = {
                id: quoteId || 'cot-' + Date.now(),
                numero,
                clienteId: client.id,
                clienteNombre: client.nombre,
                clienteNit: client.nit,
                sedeId: quoteSedeSelect.value,
                sedeNombre: sedeNombreVal,
                fechaEmision,
                fechaVencimiento,
                validezDias: validez,
                estado: estadoVal,
                descuentoTipo: descTipoVal,
                descuentoValor: descValorVal,
                subtotal: totals.subtotal,
                descuentoMonto: totals.discountMonto,
                totalNeto: totals.totalNeto,
                items: currentQuoteItems,
                observaciones: obsVal
            };
            if (quoteId) {
                DB.update('cotizaciones', quoteId, quoteObj);
                showToast(`Cotización ${numero} actualizada correctamente.`);
            } else {
                DB.insert('cotizaciones', quoteObj);
                showToast(`Cotización ${numero} creada correctamente.`);
            }
        }

        DB.logActivity(quoteId ? 'Modificación cotización' : 'Creación cotización', `Cotización para ${client.nombre} (${formatCOP(totals.totalNeto)})`, currentUser.nombre);
        closeModal(modalQuote);
        renderCotizaciones();
        renderDashboard();
    });

    document.getElementById('btn-open-new-quote')?.addEventListener('click', () => openNewQuoteModal());
    document.getElementById('btn-close-modal-quote')?.addEventListener('click', () => closeModal(modalQuote));
    document.getElementById('btn-cancel-quote')?.addEventListener('click', () => closeModal(modalQuote));

    // RF-42: Duplicar Cotización
    const duplicateQuote = async (quoteId) => {
        const orig = DB.getById('cotizaciones', quoteId);
        if (!orig) return;

        if (DB.apiAvailable && /^\d+$/.test(String(orig.clienteId))) {
            try {
                const todayStr = new Date().toISOString().split('T')[0];
                const dVence = new Date();
                dVence.setDate(dVence.getDate() + (orig.validezDias || 15));
                const created = await DB.apiRequest('/cotizaciones', 'POST', {
                    cliente: { id: Number(orig.clienteId) },
                    sucursal: /^\d+$/.test(String(orig.sedeId)) ? { id: Number(orig.sedeId) } : null,
                    snapshotSedeNombre: orig.sedeNombre || 'Sede Principal',
                    fechaEmision: todayStr,
                    fechaVencimiento: dVence.toISOString().split('T')[0],
                    validezDias: orig.validezDias || 15,
                    estado: 'Borrador',
                    descuentoTipo: orig.descuentoTipo || 'porcentaje',
                    descuentoValor: orig.descuentoValor || 0,
                    subtotal: orig.subtotal || 0,
                    descuentoMonto: orig.descuentoMonto || 0,
                    totalNeto: orig.totalNeto || 0,
                    observaciones: orig.observaciones || '',
                    items: (orig.items || []).map(it => ({
                        codigo: it.codigo || 'LIBRE',
                        descripcion: it.descripcion,
                        cantidad: Number(it.cantidad || 1),
                        valorUnitario: Number(it.valorUnitario || 0),
                        totalLinea: Number(it.totalLinea || 0)
                    }))
                });
                await DB.refreshCollection('cotizaciones', '/cotizaciones', c => DB._mapCotizacionFromApi(c));
                await DB.refreshConsecutivePreview();
                DB.logActivity('Duplicar cotización', `Cotización ${orig.numero} duplicada como ${created.numero}`, currentUser.nombre);
                renderCotizaciones();
                renderDashboard();
                showToast(`Cotización duplicada con el consecutivo ${created.numero}.`);
                return;
            } catch (err) {
                showToast(`Error duplicando en MySQL: ${err.message}`, 'error');
                return;
            }
        }

        const clone = JSON.parse(JSON.stringify(orig));
        clone.id = 'cot-' + Date.now();
        clone.numero = DB.getNextQuoteNumber(true);
        clone.fechaEmision = new Date().toISOString().split('T')[0];
        clone.estado = 'Borrador';
        clone.cuentaCobroId = null;
        clone.ordenServicioId = null;

        DB.insert('cotizaciones', clone);
        DB.logActivity('Duplicar cotización', `Cotización ${orig.numero} duplicada como ${clone.numero}`, currentUser.nombre);
        renderCotizaciones();
        renderDashboard();
        showToast(`Cotización duplicada con el consecutivo ${clone.numero}.`);
    };

    // RF-45: Convertir Cotización en Cuenta de Cobro
    const convertQuoteToBill = async (quoteId) => {
        const quote = DB.getById('cotizaciones', quoteId);
        if (!quote) return;
        if (!confirm(`¿Generar Cuenta de Cobro a partir de la cotización ${quote.numero}?`)) return;

        const hoy = new Date().toISOString().split('T')[0];
        if (DB.apiAvailable && /^\d+$/.test(String(quote.clienteId))) {
            try {
                const created = await DB.apiRequest('/cuentas-cobro', 'POST', {
                    cotizacion: /^\d+$/.test(String(quote.id)) ? { id: Number(quote.id) } : null,
                    cliente: { id: Number(quote.clienteId) },
                    sucursal: /^\d+$/.test(String(quote.sedeId)) ? { id: Number(quote.sedeId) } : null,
                    snapshotSedeNombre: quote.sedeNombre || 'Sede Principal',
                    fechaEmision: hoy,
                    conceptoGeneral: `Ejecución de actividades según cotización aprobada ${quote.numero}`,
                    valorTotal: quote.totalNeto,
                    saldoPendiente: quote.totalNeto,
                    estado: 'Pendiente'
                });
                await DB.refreshCollection('cuentasCobro', '/cuentas-cobro', cc => DB._mapCuentaCobroFromApi(cc));
                await DB.refreshConsecutivePreview();
                DB.update('cotizaciones', quote.id, { cuentaCobroId: created.id });
                DB.logActivity('Generación cuenta cobro', `Se generó ${created.numero} desde cotización ${quote.numero}`, currentUser.nombre);
                navigateToView('view-cobros');
                renderDashboard();
                return;
            } catch (err) {
                showToast(`Error generando cuenta en MySQL: ${err.message}`, 'error');
                return;
            }
        }

        const nextBillNum = DB.getNextBillNumber(true);
        const nuevaCuenta = {
            id: 'cc-' + Date.now(),
            numero: nextBillNum,
            cotizacionId: quote.id,
            cotizacionNumero: quote.numero,
            clienteId: quote.clienteId,
            clienteNombre: quote.clienteNombre,
            clienteNit: quote.clienteNit,
            sedeNombre: quote.sedeNombre,
            fechaEmision: hoy,
            conceptoGeneral: `Ejecución de actividades según cotización aprobada ${quote.numero}`,
            valorTotal: quote.totalNeto,
            saldoPendiente: quote.totalNeto,
            estado: 'Pendiente',
            motivoAnulacion: '',
            pagos: []
        };

        DB.insert('cuentasCobro', nuevaCuenta);
        DB.update('cotizaciones', quote.id, { cuentaCobroId: nuevaCuenta.id });
        DB.logActivity('Generación cuenta cobro', `Se generó ${nextBillNum} desde cotización ${quote.numero}`, currentUser.nombre);
        navigateToView('view-cobros');
        renderDashboard();
    };

    // ==========================================================================
    // 8. MÓDULO 6: CUENTAS DE COBRO Y REGISTRO DE PAGOS (RF-45 a RF-56)
    // ==========================================================================
    const renderCuentasCobro = () => {
        const tbody = document.getElementById('cobros-table-body');
        if (!tbody) return;

        const cuentas = DB.get('cuentasCobro');
        const filterEstado = document.getElementById('filter-cobro-estado')?.value || 'todos';
        const searchVal = document.getElementById('search-cobros')?.value.toLowerCase().trim() || '';

        const hoy = new Date();
        const bannerEl = document.getElementById('aging-alerts-banner');
        if (bannerEl) {
            const pendientes = cuentas.filter(cc => cc.saldoPendiente > 0 && cc.estado !== 'Anulada');
            const totalSaldo = pendientes.reduce((acc, cc) => acc + (cc.saldoPendiente || 0), 0);
            const atrasadas = pendientes.filter(cc => Math.floor((hoy - new Date(cc.fechaEmision)) / (1000 * 60 * 60 * 24)) > 15);
            bannerEl.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; padding: 0.9rem 1.25rem;">
                    <div>
                        <strong style="color: var(--color-accent);">Resumen de Cartera (RF-55):</strong>
                        <span class="text-muted-sm" style="margin-left:0.5rem;">${pendientes.length} cuenta(s) con saldo pendiente (${atrasadas.length} con más de 15 días).</span>
                    </div>
                    <div style="font-family:monospace; font-weight:700; color: ${totalSaldo > 0 ? 'var(--color-warning)' : 'var(--color-success)'};">
                        Por Cobrar: ${formatCOP(totalSaldo)}
                    </div>
                </div>
            `;
        }

        const filtered = cuentas.filter(cc => {
            const matchEst = filterEstado === 'todos' || cc.estado === filterEstado;
            const matchSearch = !searchVal || 
                (cc.numero || '').toLowerCase().includes(searchVal) ||
                (cc.clienteNombre || '').toLowerCase().includes(searchVal);
            return matchEst && matchSearch;
        });

        const pillClasses = {
            'Pendiente': 'pill-amber',
            'Pagada parcialmente': 'pill-cyan',
            'Pagada': 'pill-green',
            'Anulada': 'pill-red'
        };

        tbody.innerHTML = filtered.map(cc => {
            const fEmis = cc.fechaEmision ? new Date(cc.fechaEmision) : null;
            const diasPend = (fEmis && !isNaN(fEmis.getTime())) ? Math.floor((hoy - fEmis) / (1000 * 60 * 60 * 24)) : 0;

            return `
                <tr>
                    <td style="font-family: monospace; font-weight: bold; color: var(--color-accent);">${cc.numero}</td>
                    <td><small>${cc.cotizacionNumero || 'Servicio directo'}</small></td>
                    <td><strong>${cc.clienteNombre}</strong></td>
                    <td>${cc.fechaEmision}</td>
                    <td style="font-family: monospace; font-weight: 700;">${formatCOP(cc.valorTotal)}</td>
                    <td style="font-family: monospace; font-weight: 700; color: ${cc.saldoPendiente > 0 ? 'var(--color-warning)' : 'var(--color-success)'};">
                        ${formatCOP(cc.saldoPendiente)}
                    </td>
                    <td>${diasPend} días</td>
                    <td><span class="status-pill ${pillClasses[cc.estado] || 'pill-gray'}">${cc.estado}</span></td>
                    <td>
                        <div class="action-btns-group">
                            <button class="btn-icon-action btn-view-pdf" data-doc-type="cuenta-cobro" data-doc-id="${cc.id}" title="Imprimir Cuenta de Cobro (RF-54)">
                                <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>
                            </button>
                            ${cc.estado !== 'Anulada' ? `
                                <button class="btn-icon-action btn-edit-bill" data-cc-id="${cc.id}" title="Editar Cuenta de Cobro" style="color: var(--color-accent);">
                                    <svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                                </button>
                            ` : ''}
                            ${cc.saldoPendiente > 0 && cc.estado !== 'Anulada' ? `
                                <button class="btn-icon-action btn-reg-pago" data-cc-id="${cc.id}" title="Registrar Abono (RF-50)" style="color: var(--color-success);">
                                    <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                                </button>
                            ` : ''}
                            <button class="btn-icon-action btn-view-pagos" data-cc-id="${cc.id}" title="Ver Historial de Pagos / Abonos">
                                <svg viewBox="0 0 24 24"><path fill="currentColor" d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        tbody.querySelectorAll('.btn-view-pdf').forEach(btn => {
            btn.addEventListener('click', () => openDocumentViewer(btn.dataset.docType, btn.dataset.docId));
        });

        tbody.querySelectorAll('.btn-edit-bill').forEach(btn => {
            btn.addEventListener('click', () => openBillModal(DB.getById('cuentasCobro', btn.dataset.ccId)));
        });

        tbody.querySelectorAll('.btn-reg-pago').forEach(btn => {
            btn.addEventListener('click', () => openRegisterPaymentModal(btn.dataset.ccId));
        });

        tbody.querySelectorAll('.btn-view-pagos').forEach(btn => {
            btn.addEventListener('click', () => openHistorialPagosModal(btn.dataset.ccId));
        });
    };

    document.getElementById('filter-cobro-estado')?.addEventListener('change', renderCuentasCobro);
    document.getElementById('search-cobros')?.addEventListener('input', renderCuentasCobro);

    // Modal Crear / Editar Cuenta de Cobro (Punto 6 - RF-45 a RF-49)
    const modalCuentaCobro = document.getElementById('modal-cuenta-cobro');
    const billClientSelect = document.getElementById('bill-client-select');
    const billSedeSelect = document.getElementById('bill-sede-select');
    const billEstadoSelect = document.getElementById('bill-estado');

    billEstadoSelect?.addEventListener('change', () => {
        const anulGroup = document.getElementById('bill-anulacion-group');
        if (anulGroup) anulGroup.style.display = billEstadoSelect.value === 'Anulada' ? 'flex' : 'none';
    });

    const openBillModal = (billToEdit = null) => {
        if (!modalCuentaCobro) return;
        const clientes = DB.get('clientes');
        billClientSelect.innerHTML = '<option value="">-- Seleccionar Cliente --</option>' +
            clientes.map(c => `<option value="${c.id}">${c.nombre} (${c.nit})</option>`).join('');

        billClientSelect.onchange = () => {
            const cli = DB.getById('clientes', billClientSelect.value);
            if (cli && cli.sedes) {
                billSedeSelect.innerHTML = cli.sedes.map(s => `<option value="${s.nombre}">${s.nombre} - ${s.direccion}</option>`).join('');
            } else {
                billSedeSelect.innerHTML = '<option value="Sede Principal">Sede Única / Principal</option>';
            }
        };

        if (billToEdit) {
            document.getElementById('modal-bill-title').textContent = `Editar Cuenta de Cobro ${billToEdit.numero}`;
            document.getElementById('bill-id').value = billToEdit.id;
            document.getElementById('bill-number-preview').value = billToEdit.numero;
            billClientSelect.value = billToEdit.clienteId;
            billClientSelect.dispatchEvent(new Event('change'));
            if (billToEdit.sedeNombre) {
                billSedeSelect.value = billToEdit.sedeNombre;
                if (billSedeSelect.selectedIndex === -1 && billSedeSelect.options.length > 0) {
                    billSedeSelect.selectedIndex = 0;
                }
            }
            document.getElementById('bill-origen-ref').value = billToEdit.cotizacionNumero || '';
            document.getElementById('bill-fecha-emision').value = billToEdit.fechaEmision;
            document.getElementById('bill-valor-total').value = billToEdit.valorTotal;
            billEstadoSelect.value = billToEdit.estado || 'Pendiente';
            document.getElementById('bill-motivo-anulacion').value = billToEdit.motivoAnulacion || '';
            document.getElementById('bill-concepto').value = billToEdit.conceptoGeneral || '';
        } else {
            document.getElementById('modal-bill-title').textContent = 'Nueva Cuenta de Cobro';
            document.getElementById('bill-id').value = '';
            document.getElementById('bill-number-preview').value = DB.getNextBillNumber(false);
            document.getElementById('bill-origen-ref').value = 'Acordado previa visita';
            document.getElementById('bill-fecha-emision').value = new Date().toISOString().split('T')[0];
            document.getElementById('bill-valor-total').value = '';
            billEstadoSelect.value = 'Pendiente';
            document.getElementById('bill-motivo-anulacion').value = '';
            document.getElementById('bill-concepto').value = '';
        }
        billEstadoSelect?.dispatchEvent(new Event('change'));
        openModal(modalCuentaCobro);
    };

    document.getElementById('btn-open-new-bill')?.addEventListener('click', () => openBillModal());
    document.getElementById('btn-close-modal-bill')?.addEventListener('click', () => closeModal(modalCuentaCobro));
    document.getElementById('btn-cancel-bill')?.addEventListener('click', () => closeModal(modalCuentaCobro));

    document.getElementById('form-cuenta-cobro')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cli = DB.getById('clientes', billClientSelect.value);
        if (!cli) {
            showToast('Debes seleccionar un cliente registrado.', 'warning');
            return;
        }

        const billId = document.getElementById('bill-id').value;
        const valorTotal = parseFloat(document.getElementById('bill-valor-total').value) || 0;
        const estadoInput = document.getElementById('bill-estado').value;
        const motivoAnulacion = document.getElementById('bill-motivo-anulacion').value.trim();
        const fechaEmisionVal = document.getElementById('bill-fecha-emision').value;
        const conceptoVal = document.getElementById('bill-concepto').value.trim();
        const sedeNombreVal = billSedeSelect.value || 'Sede Principal';
        const origenRefVal = document.getElementById('bill-origen-ref').value.trim() || 'Servicio directo';

        if (DB.apiAvailable && /^\d+$/.test(String(cli.id))) {
            try {
                const payload = {
                    cliente: { id: Number(cli.id) },
                    snapshotSedeNombre: sedeNombreVal,
                    fechaEmision: fechaEmisionVal,
                    conceptoGeneral: conceptoVal,
                    valorTotal,
                    saldoPendiente: estadoInput === 'Pagada' || estadoInput === 'Anulada' ? 0 : valorTotal,
                    estado: estadoInput,
                    motivoAnulacion
                };
                if (billId && /^\d+$/.test(String(billId))) {
                    await DB.apiRequest(`/cuentas-cobro/${billId}`, 'PUT', payload);
                    showToast('Cuenta de cobro actualizada en MySQL.');
                } else {
                    const created = await DB.apiRequest('/cuentas-cobro', 'POST', payload);
                    showToast(`Cuenta de cobro ${created.numero || ''} emitida en MySQL.`);
                }
                await DB.refreshCollection('cuentasCobro', '/cuentas-cobro', cc => DB._mapCuentaCobroFromApi(cc));
                await DB.refreshConsecutivePreview();
            } catch (err) {
                showToast(`Error guardando cuenta en MySQL: ${err.message}`, 'error');
                return;
            }
        } else if (billId) {
            const orig = DB.getById('cuentasCobro', billId);
            const totalPagado = (orig?.pagos || []).reduce((acc, p) => acc + (p.valor || 0), 0);
            let nuevoSaldo = Math.max(0, valorTotal - totalPagado);
            let estadoFinal = estadoInput;
            if (estadoInput === 'Pagada' || estadoInput === 'Anulada') {
                nuevoSaldo = 0;
            } else if (totalPagado > 0 && nuevoSaldo > 0) {
                estadoFinal = 'Pagada parcialmente';
            } else if (nuevoSaldo === 0 && valorTotal > 0 && totalPagado >= valorTotal) {
                estadoFinal = 'Pagada';
            }

            DB.update('cuentasCobro', billId, {
                clienteId: cli.id,
                clienteNombre: cli.nombre,
                clienteNit: cli.nit,
                sedeNombre: sedeNombreVal,
                cotizacionNumero: origenRefVal,
                fechaEmision: fechaEmisionVal,
                valorTotal,
                saldoPendiente: nuevoSaldo,
                estado: estadoFinal,
                motivoAnulacion,
                conceptoGeneral: conceptoVal
            });
            showToast(`Cuenta de cobro ${orig.numero} actualizada.`);
        } else {
            const nextNum = DB.getNextBillNumber(true);
            DB.insert('cuentasCobro', {
                id: 'cc-' + Date.now(),
                numero: nextNum,
                cotizacionId: null,
                cotizacionNumero: origenRefVal,
                clienteId: cli.id,
                clienteNombre: cli.nombre,
                clienteNit: cli.nit,
                sedeNombre: sedeNombreVal,
                fechaEmision: fechaEmisionVal,
                conceptoGeneral: conceptoVal,
                valorTotal,
                saldoPendiente: estadoInput === 'Pagada' || estadoInput === 'Anulada' ? 0 : valorTotal,
                estado: estadoInput,
                motivoAnulacion,
                pagos: []
            });
            showToast(`Cuenta de cobro ${nextNum} emitida exitosamente.`);
        }

        DB.logActivity(billId ? 'Edición cuenta cobro' : 'Nueva cuenta cobro', `Cuenta de cobro para ${cli.nombre} (${formatCOP(valorTotal)})`, currentUser.nombre);
        closeModal(modalCuentaCobro);
        renderCuentasCobro();
        renderDashboard();
    });

    // Modal Historial de Pagos
    const modalHistorialPagos = document.getElementById('modal-historial-pagos');
    const openHistorialPagosModal = (ccId) => {
        const cc = DB.getById('cuentasCobro', ccId);
        if (!cc || !modalHistorialPagos) return;
        document.getElementById('historial-pagos-subhead').textContent = `${cc.numero} · ${cc.clienteNombre} · Total: ${formatCOP(cc.valorTotal)}`;
        const body = document.getElementById('historial-pagos-body');
        if (!cc.pagos || cc.pagos.length === 0) {
            body.innerHTML = `<p class="text-muted-sm">No se han registrado abonos para esta cuenta de cobro todavía. Saldo pendiente: <strong class="text-amber">${formatCOP(cc.saldoPendiente)}</strong></p>`;
        } else {
            body.innerHTML = `
                <table class="data-table">
                    <thead><tr><th>Fecha</th><th>Medio</th><th>Referencia</th><th>Valor</th></tr></thead>
                    <tbody>
                        ${cc.pagos.map(p => `
                            <tr>
                                <td>${p.fecha}</td>
                                <td><span class="status-pill pill-cyan">${p.medio}</span></td>
                                <td style="font-family:monospace;">${p.referencia}</td>
                                <td style="font-family:monospace; color: var(--color-success); font-weight: bold;">${formatCOP(p.valor)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <div class="payment-balance-callout mt-3">
                    <span>Saldo Pendiente Restante:</span>
                    <strong class="${cc.saldoPendiente > 0 ? 'text-amber' : 'text-cyan'}">${formatCOP(cc.saldoPendiente)}</strong>
                </div>
            `;
        }
        openModal(modalHistorialPagos);
    };
    document.getElementById('btn-close-historial-pagos')?.addEventListener('click', () => closeModal(modalHistorialPagos));

    // Modal Registrar Abono (RF-50 a RF-53)
    const modalPago = document.getElementById('modal-registro-pago');
    const openRegisterPaymentModal = (ccId) => {
        const cc = DB.getById('cuentasCobro', ccId);
        if (!cc || !modalPago) return;

        document.getElementById('modal-pago-subhead').textContent = `${cc.numero} - ${cc.clienteNombre}`;
        document.getElementById('pago-cuenta-id').value = cc.id;
        document.getElementById('pago-saldo-maximo').textContent = formatCOP(cc.saldoPendiente);
        document.getElementById('pago-valor').value = cc.saldoPendiente;
        document.getElementById('pago-valor').max = cc.saldoPendiente;
        document.getElementById('pago-fecha').value = new Date().toISOString().split('T')[0];
        document.getElementById('pago-referencia').value = '';

        openModal(modalPago);
    };

    document.getElementById('form-registro-pago')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ccId = document.getElementById('pago-cuenta-id').value;
        const cc = DB.getById('cuentasCobro', ccId);
        if (!cc) return;

        const valor = parseFloat(document.getElementById('pago-valor').value) || 0;
        if (valor <= 0) {
            showToast('El valor del abono debe ser mayor a cero.', 'warning');
            return;
        }

        // RF-52: Impedir registrar pagos que superen el saldo pendiente
        if (valor > cc.saldoPendiente) {
            showToast(`El valor (${formatCOP(valor)}) no puede superar el saldo pendiente de ${formatCOP(cc.saldoPendiente)}.`, 'error');
            return;
        }

        const fecha = document.getElementById('pago-fecha').value;
        const medio = document.getElementById('pago-medio').value;
        const referencia = document.getElementById('pago-referencia').value || 'Sin ref';

        if (DB.apiAvailable && /^\d+$/.test(String(cc.id))) {
            try {
                await DB.apiRequest(`/cuentas-cobro/${cc.id}/pagos`, 'POST', {
                    valor,
                    fechaPago: fecha,
                    medioNombre: medio,
                    numeroReferencia: referencia
                });
                await DB.refreshCollection('cuentasCobro', '/cuentas-cobro', item => DB._mapCuentaCobroFromApi(item));
            } catch (err) {
                showToast(`Error registrando abono en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            const nuevoPago = {
                id: 'pag-' + Date.now(),
                fecha,
                valor,
                medio,
                referencia,
                comprobanteUrl: 'comprobante_pago.png'
            };

            if (!cc.pagos) cc.pagos = [];
            cc.pagos.push(nuevoPago);

            const nuevoSaldo = cc.saldoPendiente - valor;
            cc.saldoPendiente = nuevoSaldo;
            cc.estado = nuevoSaldo === 0 ? 'Pagada' : 'Pagada parcialmente';

            DB.update('cuentasCobro', cc.id, {
                pagos: cc.pagos,
                saldoPendiente: nuevoSaldo,
                estado: cc.estado
            });
        }

        DB.logActivity('Registro de abono', `Abono de ${formatCOP(valor)} a ${cc.numero} vía ${medio}`, currentUser.nombre);

        closeModal(modalPago);
        renderCuentasCobro();
        renderDashboard();
        showToast(`Abono de ${formatCOP(valor)} registrado en ${cc.numero}.`);
    });

    document.getElementById('btn-close-modal-pago')?.addEventListener('click', () => closeModal(modalPago));
    document.getElementById('btn-cancel-pago')?.addEventListener('click', () => closeModal(modalPago));

    // ==========================================================================
    // 9. MÓDULO 7: ÓRDENES DE SERVICIO & CALENDARIO SEMANAL (Puntos 1 y 2 - RF-63 a RF-65)
    // ==========================================================================
    let calendarWeekOffset = 0;

    const getWeekDaysFromOffset = (offset = 0) => {
        const now = new Date();
        const dayOfWeek = now.getDay(); // 0=Dom, 1=Lun, ...
        const diffToMonday = dayOfWeek === 0 ? -6 : (1 - dayOfWeek);
        const monday = new Date(now);
        monday.setHours(0, 0, 0, 0);
        monday.setDate(now.getDate() + diffToMonday + (offset * 7));

        const nombres = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
        const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

        return nombres.map((nombre, i) => {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return {
                nombre,
                dateStr: `${y}-${m}-${day}`,
                shortLabel: `${d.getDate()} ${meses[d.getMonth()]}`
            };
        });
    };

    const jumpCalendarToDate = (dateString) => {
        if (!dateString) return;
        const [y, m, d] = dateString.split('-').map(Number);
        if (!y || !m || !d) return;
        const target = new Date(y, m - 1, d);
        target.setHours(0, 0, 0, 0);
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const curDow = now.getDay();
        const curMonday = new Date(now);
        curMonday.setDate(now.getDate() + (curDow === 0 ? -6 : 1 - curDow));
        const tgtDow = target.getDay();
        const tgtMonday = new Date(target);
        tgtMonday.setDate(target.getDate() + (tgtDow === 0 ? -6 : 1 - tgtDow));
        calendarWeekOffset = Math.round((tgtMonday - curMonday) / (7 * 24 * 60 * 60 * 1000));
    };

    const renderOrdenes = () => {
        const tbody = document.getElementById('ordenes-table-body');
        const calContainer = document.getElementById('calendar-week-container');
        if (!tbody) return;

        let ordenes = DB.get('ordenesServicio');
        let visitas = DB.get('visitasCalendario');

        // RF-64: Si es técnico, solo ve sus órdenes y visitas asignadas
        if (currentUser.rol === 'tecnico') {
            ordenes = ordenes.filter(o => String(o.tecnicoId) === String(currentUser.id));
            visitas = visitas.filter(v => String(v.tecnicoId) === String(currentUser.id));
        }

        tbody.innerHTML = ordenes.map(o => `
            <tr>
                <td style="font-family: monospace; font-weight: bold; color: var(--color-accent);">${o.numero}</td>
                <td><strong>${o.clienteNombre}</strong></td>
                <td><small>${o.sedeNombre}</small></td>
                <td><small>${o.lineaServicio}</small></td>
                <td>${o.tecnicoNombre}</td>
                <td style="font-family: monospace;">${o.fechaProgramada}${o.horaProgramada ? ' · ' + o.horaProgramada : ''}</td>
                <td>
                    <select class="form-select-xs order-status-inline" data-orden-id="${o.id}">
                        <option value="Programada" ${o.estado === 'Programada' ? 'selected' : ''}>Programada</option>
                        <option value="En ejecución" ${o.estado === 'En ejecución' ? 'selected' : ''}>En ejecución</option>
                        <option value="Hecha" ${o.estado === 'Hecha' ? 'selected' : ''}>Hecha</option>
                        <option value="Cancelada" ${o.estado === 'Cancelada' ? 'selected' : ''}>Cancelada</option>
                    </select>
                </td>
                <td>
                    <button class="btn btn-secondary btn-xs btn-crear-reporte-desde-orden" data-orden-id="${o.id}">
                        Crear Reporte Técnico
                    </button>
                </td>
            </tr>
        `).join('');

        tbody.querySelectorAll('.order-status-inline').forEach(sel => {
            sel.addEventListener('change', async () => {
                const ordId = sel.dataset.ordenId;
                const nuevoEstado = sel.value;
                DB.update('ordenesServicio', ordId, { estado: nuevoEstado });
                const vis = DB.get('visitasCalendario').find(v => String(v.ordenServicioId) === String(ordId));
                if (vis) DB.update('visitasCalendario', vis.id, { estado: nuevoEstado });
                if (DB.apiAvailable && /^\d+$/.test(String(ordId))) {
                    try {
                        await DB.apiRequest(`/ordenes/${ordId}/estado`, 'PATCH', { estado: nuevoEstado });
                    } catch (err) {
                        showToast(`Error sincronizando estado: ${err.message}`, 'error');
                    }
                }
                DB.logActivity('Cambio estado orden', `Orden ${ordId} pasó a ${nuevoEstado}`, currentUser.nombre);
                renderOrdenes();
                showToast(`Estado actualizado a "${nuevoEstado}".`);
            });
        });

        tbody.querySelectorAll('.btn-crear-reporte-desde-orden').forEach(b => {
            b.addEventListener('click', () => openNewReportModal(b.dataset.ordenId));
        });

        // Renderizar Calendario Semanal Real (Punto 2 - RF-65)
        if (calContainer) {
            const weekDays = getWeekDaysFromOffset(calendarWeekOffset);
            const rangeLabel = document.getElementById('calendar-week-range-label');
            if (rangeLabel) {
                rangeLabel.textContent = `Semana: ${weekDays[0].shortLabel} al ${weekDays[weekDays.length - 1].shortLabel} (${weekDays[0].dateStr.substring(0, 4)})`;
            }

            // Combinar visitas agendadas + órdenes con fecha que no tengan ya tarjeta de visita
            const combinedEvents = [...visitas];
            ordenes.forEach(o => {
                const alreadyLinked = visitas.some(v => String(v.ordenServicioId) === String(o.id));
                if (!alreadyLinked && o.fechaProgramada) {
                    combinedEvents.push({
                        id: 'ord-cal-' + o.id,
                        isVirtualOrder: true,
                        ordenServicioId: o.id,
                        clienteNombre: o.clienteNombre,
                        titulo: o.numero + ' · ' + (o.lineaServicio || 'Servicio'),
                        fecha: o.fechaProgramada,
                        horaInicio: o.horaProgramada || '09:00',
                        tecnicoNombre: o.tecnicoNombre,
                        estado: o.estado
                    });
                }
            });

            calContainer.innerHTML = weekDays.map(day => {
                const dayEvents = combinedEvents
                    .filter(ev => ev.fecha === day.dateStr)
                    .sort((a, b) => (a.horaInicio || '').localeCompare(b.horaInicio || ''));

                return `
                    <div class="calendar-day-col" data-date="${day.dateStr}">
                        <div class="day-header">${day.nombre} <span style="float:right; color: var(--color-accent);">${day.shortLabel}</span></div>
                        ${dayEvents.map(ev => {
                            const statusClass = ev.estado === 'Hecha' ? 'ev-green' : (ev.estado === 'En ejecución' ? 'ev-amber' : '');
                            return `
                                <div class="calendar-event-card ${statusClass}" data-visita-id="${ev.id}" data-virtual="${ev.isVirtualOrder ? 'true' : 'false'}" data-orden-id="${ev.ordenServicioId || ''}" title="Clic para cambiar estado">
                                    <div style="display:flex; justify-content:space-between; font-size:0.68rem; color:var(--color-accent); margin-bottom:2px;">
                                        <span>${ev.horaInicio || '09:00'}</span>
                                        <span>${ev.estado}</span>
                                    </div>
                                    <strong>${ev.clienteNombre}</strong>
                                    <span>${ev.titulo}</span>
                                    <small style="display:block; color: var(--color-text-muted); margin-top:2px;">${ev.tecnicoNombre}</small>
                                </div>
                            `;
                        }).join('') || '<span class="text-muted-sm" style="font-size: 0.72rem;">Sin visitas</span>'}
                    </div>
                `;
            }).join('');

            calContainer.querySelectorAll('.calendar-event-card').forEach(card => {
                card.addEventListener('click', async () => {
                    const ordenCycle = ['Programada', 'En ejecución', 'Hecha'];
                    const isVirtual = card.dataset.virtual === 'true';
                    if (isVirtual) {
                        const ord = DB.getById('ordenesServicio', card.dataset.ordenId);
                        if (!ord) return;
                        const nextState = ordenCycle[(ordenCycle.indexOf(ord.estado) + 1) % ordenCycle.length];
                        DB.update('ordenesServicio', ord.id, { estado: nextState });
                        if (DB.apiAvailable && /^\d+$/.test(String(ord.id))) {
                            DB.syncBackend(`/ordenes/${ord.id}/estado`, 'PATCH', { estado: nextState });
                        }
                        showToast(`Orden ${ord.numero} actualizada a "${nextState}".`);
                    } else {
                        const vis = DB.getById('visitasCalendario', card.dataset.visitaId);
                        if (!vis) return;
                        const nextState = ordenCycle[(ordenCycle.indexOf(vis.estado) + 1) % ordenCycle.length];
                        DB.update('visitasCalendario', vis.id, { estado: nextState });
                        if (vis.ordenServicioId) DB.update('ordenesServicio', vis.ordenServicioId, { estado: nextState });
                        if (DB.apiAvailable && /^\d+$/.test(String(vis.id))) {
                            await DB.apiRequest(`/visitas/${vis.id}/estado`, 'PATCH', { estado: nextState }).catch(() => {});
                        }
                        showToast(`Visita "${vis.titulo}" actualizada a "${nextState}".`);
                    }
                    renderOrdenes();
                });
            });
        }
    };

    document.getElementById('btn-cal-prev-week')?.addEventListener('click', () => { calendarWeekOffset--; renderOrdenes(); });
    document.getElementById('btn-cal-today')?.addEventListener('click', () => { calendarWeekOffset = 0; renderOrdenes(); });
    document.getElementById('btn-cal-next-week')?.addEventListener('click', () => { calendarWeekOffset++; renderOrdenes(); });

    // Modal: Nueva Orden de Servicio (Punto 1 - RF-63)
    const modalNuevaOrden = document.getElementById('modal-nueva-orden');
    const ordClientSelect = document.getElementById('ord-client-select');
    const ordSedeSelect = document.getElementById('ord-sede-select');
    const ordTecnicoSelect = document.getElementById('ord-tecnico-select');

    const openNewOrderModal = () => {
        if (!modalNuevaOrden) return;
        const clientes = DB.get('clientes');
        const usuarios = DB.get('usuarios');

        ordClientSelect.innerHTML = '<option value="">-- Seleccionar Cliente --</option>' +
            clientes.map(c => `<option value="${c.id}">${c.nombre} (${c.nit})</option>`).join('');

        ordClientSelect.onchange = () => {
            const cli = DB.getById('clientes', ordClientSelect.value);
            if (cli && cli.sedes) {
                ordSedeSelect.innerHTML = cli.sedes.map(s => `<option value="${s.nombre}">${s.nombre} - ${s.direccion}</option>`).join('');
            } else {
                ordSedeSelect.innerHTML = '<option value="Sede Principal">Sede Principal</option>';
            }
        };

        ordTecnicoSelect.innerHTML = usuarios.map(u => `<option value="${u.id}">${u.nombre} (${u.rol})</option>`).join('');
        const techDefault = usuarios.find(u => u.rol === 'tecnico');
        if (techDefault) ordTecnicoSelect.value = techDefault.id;

        document.getElementById('ord-number-preview').value = DB.getNextOrderNumber(false);
        document.getElementById('ord-fecha').value = new Date().toISOString().split('T')[0];
        document.getElementById('ord-hora').value = '09:00';
        document.getElementById('ord-estado').value = 'Programada';
        document.getElementById('ord-descripcion').value = '';

        openModal(modalNuevaOrden);
    };

    document.getElementById('btn-open-new-order')?.addEventListener('click', openNewOrderModal);
    document.getElementById('btn-close-modal-orden')?.addEventListener('click', () => closeModal(modalNuevaOrden));
    document.getElementById('btn-cancel-orden')?.addEventListener('click', () => closeModal(modalNuevaOrden));

    document.getElementById('form-nueva-orden')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cli = DB.getById('clientes', ordClientSelect.value);
        const tec = DB.getById('usuarios', ordTecnicoSelect.value);
        if (!cli || !tec) {
            showToast('Selecciona un cliente y un técnico responsable.', 'warning');
            return;
        }

        const fechaProgramada = document.getElementById('ord-fecha').value;
        const horaProgramada = document.getElementById('ord-hora').value || '09:00';
        const lineaServicio = document.getElementById('ord-linea-select').value;
        const modalidadVal = document.getElementById('ord-modalidad-select').value;
        const estado = document.getElementById('ord-estado').value;
        const sedeNombre = ordSedeSelect.value || 'Sede Principal';
        const descripcion = document.getElementById('ord-descripcion').value.trim();

        let numeroFinal = '';
        if (DB.apiAvailable && /^\d+$/.test(String(cli.id)) && /^\d+$/.test(String(tec.id))) {
            try {
                const created = await DB.apiRequest('/ordenes', 'POST', {
                    clienteId: Number(cli.id),
                    tecnicoId: Number(tec.id),
                    lineaServicio,
                    modalidad: modalidadVal,
                    fechaProgramada,
                    horaProgramada,
                    estado,
                    descripcionTrabajo: descripcion
                });
                numeroFinal = created.numero || '';
                await Promise.all([
                    DB.refreshCollection('ordenesServicio', '/ordenes', o => DB._mapOrdenFromApi(o)),
                    DB.refreshCollection('visitasCalendario', '/visitas', v => DB._mapVisitaFromApi(v)),
                    DB.refreshConsecutivePreview()
                ]);
            } catch (err) {
                showToast(`Error guardando orden en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            numeroFinal = DB.getNextOrderNumber(true);
            const nuevaOrden = {
                id: 'ord-' + Date.now(),
                numero: numeroFinal,
                clienteId: cli.id,
                clienteNombre: cli.nombre,
                sedeNombre,
                lineaServicio,
                modalidad: modalidadVal,
                tecnicoId: tec.id,
                tecnicoNombre: tec.nombre,
                fechaProgramada,
                horaProgramada,
                estado,
                descripcion
            };

            DB.insert('ordenesServicio', nuevaOrden);
            DB.insert('visitasCalendario', {
                id: 'vis-' + (Date.now() + 1),
                ordenServicioId: nuevaOrden.id,
                ordenNumero: numeroFinal,
                clienteId: cli.id,
                clienteNombre: cli.nombre,
                sedeNombre,
                tecnicoId: tec.id,
                tecnicoNombre: tec.nombre,
                titulo: `${numeroFinal} · ${lineaServicio.split('·')[0].trim()}`,
                fecha: fechaProgramada,
                horaInicio: horaProgramada,
                estado,
                notas: descripcion
            });
        }

        DB.logActivity('Nueva orden de servicio', `Orden ${numeroFinal} programada para ${cli.nombre} el ${fechaProgramada}`, currentUser.nombre);
        jumpCalendarToDate(fechaProgramada);
        closeModal(modalNuevaOrden);
        renderOrdenes();
        renderDashboard();
        showToast(`Orden ${numeroFinal} creada y agendada en el calendario.`);
    });

    // Modal: Agendar Visita Técnica en Calendario (Punto 2 - RF-65)
    const modalAgendarVisita = document.getElementById('modal-agendar-visita');
    const visClientSelect = document.getElementById('vis-client-select');
    const visSedeSelect = document.getElementById('vis-sede-select');
    const visTecnicoSelect = document.getElementById('vis-tecnico-select');
    const visOrdenSelect = document.getElementById('vis-orden-select');

    const openNewVisitModal = () => {
        if (!modalAgendarVisita) return;
        const clientes = DB.get('clientes');
        const usuarios = DB.get('usuarios');
        const ordenes = DB.get('ordenesServicio');

        visClientSelect.innerHTML = '<option value="">-- Seleccionar Cliente --</option>' +
            clientes.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');
        visClientSelect.onchange = () => {
            const cli = DB.getById('clientes', visClientSelect.value);
            if (cli && cli.sedes) {
                visSedeSelect.innerHTML = cli.sedes.map(s => `<option value="${s.nombre}">${s.nombre}</option>`).join('');
            } else {
                visSedeSelect.innerHTML = '<option value="Sede Principal">Sede Principal</option>';
            }
        };

        visTecnicoSelect.innerHTML = usuarios.map(u => `<option value="${u.id}">${u.nombre}</option>`).join('');
        const techDefault = usuarios.find(u => u.rol === 'tecnico');
        if (techDefault) visTecnicoSelect.value = techDefault.id;

        visOrdenSelect.innerHTML = '<option value="">-- Sin orden previa / Visita de Diagnóstico --</option>' +
            ordenes.map(o => `<option value="${o.id}">${o.numero} - ${o.clienteNombre}</option>`).join('');

        document.getElementById('vis-titulo').value = '';
        document.getElementById('vis-fecha').value = new Date().toISOString().split('T')[0];
        document.getElementById('vis-hora').value = '10:00';
        document.getElementById('vis-estado').value = 'Programada';
        document.getElementById('vis-notas').value = '';
        openModal(modalAgendarVisita);
    };

    document.getElementById('btn-open-new-visit')?.addEventListener('click', openNewVisitModal);
    document.getElementById('btn-close-modal-visita')?.addEventListener('click', () => closeModal(modalAgendarVisita));
    document.getElementById('btn-cancel-visita')?.addEventListener('click', () => closeModal(modalAgendarVisita));

    document.getElementById('form-agendar-visita')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cli = DB.getById('clientes', visClientSelect.value);
        const tec = DB.getById('usuarios', visTecnicoSelect.value);
        if (!cli || !tec) {
            showToast('Selecciona cliente y técnico responsable.', 'warning');
            return;
        }

        const tituloVal = document.getElementById('vis-titulo').value.trim();
        const fechaVal = document.getElementById('vis-fecha').value;
        const horaVal = document.getElementById('vis-hora').value;
        const estadoVal = document.getElementById('vis-estado').value;
        const notasVal = document.getElementById('vis-notas').value.trim();
        const ordenVal = visOrdenSelect.value || null;

        if (DB.apiAvailable && /^\d+$/.test(String(cli.id)) && /^\d+$/.test(String(tec.id))) {
            try {
                await DB.apiRequest('/visitas', 'POST', {
                    clienteId: Number(cli.id),
                    tecnicoId: Number(tec.id),
                    ordenServicioId: (ordenVal && /^\d+$/.test(String(ordenVal))) ? Number(ordenVal) : null,
                    titulo: tituloVal,
                    fecha: fechaVal,
                    horaInicio: horaVal,
                    estado: estadoVal,
                    notas: notasVal
                });
                await DB.refreshCollection('visitasCalendario', '/visitas', v => DB._mapVisitaFromApi(v));
            } catch (err) {
                showToast(`Error agendando visita en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            DB.insert('visitasCalendario', {
                id: 'vis-' + Date.now(),
                ordenServicioId: ordenVal,
                clienteId: cli.id,
                clienteNombre: cli.nombre,
                sedeNombre: visSedeSelect.value || 'Sede Principal',
                tecnicoId: tec.id,
                tecnicoNombre: tec.nombre,
                titulo: tituloVal,
                fecha: fechaVal,
                horaInicio: horaVal,
                estado: estadoVal,
                notas: notasVal
            });
        }

        DB.logActivity('Visita agendada', `Visita "${tituloVal}" agendada para el ${fechaVal}`, currentUser.nombre);

        jumpCalendarToDate(fechaVal);
        closeModal(modalAgendarVisita);
        renderOrdenes();
        showToast(`Visita "${tituloVal}" agendada para el ${fechaVal}.`);
    });

    // ==========================================================================
    // 10. MÓDULO 8: REPORTES TÉCNICOS DIGITALES (RF-57 a RF-62)
    // ==========================================================================
    const renderReportes = () => {
        const tbody = document.getElementById('reportes-table-body');
        if (!tbody) return;

        let reportes = DB.get('reportesTecnicos');
        if (currentUser.rol === 'tecnico') {
            reportes = reportes.filter(r => String(r.tecnicoId) === String(currentUser.id));
        }

        tbody.innerHTML = reportes.map(r => `
            <tr>
                <td style="font-family: monospace; font-weight: bold; color: var(--color-accent);">${r.numero}</td>
                <td><small>${r.ordenServicioId}</small></td>
                <td><strong>${r.clienteNombre}</strong></td>
                <td>${r.fechaServicio}</td>
                <td>${r.tecnicoNombre}</td>
                <td><small>${r.tipoServicio}</small></td>
                <td>
                    <span class="status-pill pill-cyan">
                        ${r.enlaceVideo ? 'QR Video + Fotos' : 'Fotos'}
                    </span>
                </td>
                <td>
                    <button class="btn-icon-action btn-view-pdf" data-doc-type="reporte-tecnico" data-doc-id="${r.id}" title="Imprimir Reporte Técnico Oficial (RF-61)">
                        <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>
                    </button>
                </td>
            </tr>
        `).join('');

        tbody.querySelectorAll('.btn-view-pdf').forEach(btn => {
            btn.addEventListener('click', () => openDocumentViewer(btn.dataset.docType, btn.dataset.docId));
        });
    };

    // Modal Crear Reporte Técnico
    const modalReporte = document.getElementById('modal-reporte-tecnico');
    const repOrdenSelect = document.getElementById('rep-orden-select');
    const signatureCanvas = document.getElementById('signature-pad');
    let isDrawing = false;
    let sigCtx = null;

    if (signatureCanvas) {
        sigCtx = signatureCanvas.getContext('2d');
        sigCtx.strokeStyle = '#0066ff';
        sigCtx.lineWidth = 2.5;
        sigCtx.lineCap = 'round';

        signatureCanvas.addEventListener('mousedown', (e) => { isDrawing = true; sigCtx.beginPath(); sigCtx.moveTo(e.offsetX, e.offsetY); });
        signatureCanvas.addEventListener('mousemove', (e) => { if (isDrawing) { sigCtx.lineTo(e.offsetX, e.offsetY); sigCtx.stroke(); } });
        window.addEventListener('mouseup', () => { isDrawing = false; });
    }

    document.getElementById('btn-clear-sig')?.addEventListener('click', () => {
        if (sigCtx) sigCtx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
    });

    document.getElementById('btn-use-profile-sig')?.addEventListener('click', () => {
        const firmaSrc = getActiveUserFull()?.firmaUrl;
        if (sigCtx && firmaSrc) {
            const img = new Image();
            img.onload = () => {
                sigCtx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
                sigCtx.drawImage(img, 10, 10, 300, 90);
            };
            img.src = firmaSrc;
        }
    });

    // Plantillas de texto base (RF-60)
    document.querySelectorAll('.btn-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            const preset = btn.dataset.preset;
            if (preset === 'cctv') {
                document.getElementById('rep-objetivo').value = 'Implementar sistema de videovigilancia de alta definición y acceso remoto.';
                document.getElementById('rep-diagnostico').value = 'El área carecía de cobertura visual en accesos clave, generando zonas vulnerables a intrusión.';
                document.getElementById('rep-actividades').value = 'Instalación de cámaras, fijación de soportes antivandálicos, conectorización UTP, configuración de DVR/NVR y enlace P2P en smartphone.';
                document.getElementById('rep-resultado').value = 'Cámaras funcionando al 100% con visión nocturna clara y grabación continua verificada frente al cliente.';
                document.getElementById('rep-recomendaciones').value = 'Limpieza de lentes cada 90 días y verificación de respaldo eléctrico en UPS.';
            } else if (preset === 'redes') {
                document.getElementById('rep-objetivo').value = 'Reordenar rack de comunicaciones y certificar puntos de red de datos.';
                document.getElementById('rep-diagnostico').value = 'Cableado desordenado sin peinar, dificultando la identificación de puertos y generando caídas intermitentes.';
                document.getElementById('rep-actividades').value = 'Peinado minucioso de cables UTP Cat6, rotulado según norma ANSI/TIA 606, reemplazo de patch cords deteriorados y prueba de continuidad.';
                document.getElementById('rep-resultado').value = 'Rack ordenado y señalizado con plano de distribución entregado al responsable de IT.';
                document.getElementById('rep-recomendaciones').value = 'Mantener llave del gabinete bajo custodia y evitar añadir cables sin rotulado posterior.';
            } else if (preset === 'computo') {
                document.getElementById('rep-objetivo').value = 'Mantenimiento preventivo integral y optimización de software de oficina.';
                document.getElementById('rep-diagnostico').value = 'Lentitud al inicio, acumulación de polvo en disipador térmico y ventiladores con ruido.';
                document.getElementById('rep-actividades').value = 'Limpieza interna completa, cambio de pasta térmica Arctic MX-4, alistamiento según ficha técnica, eliminación de temporales y escaneo antivirus.';
                document.getElementById('rep-resultado').value = 'Temperaturas reducidas en 18°C y tiempo de encendido optimizado a menos de 20 segundos.';
                document.getElementById('rep-recomendaciones').value = 'Evitar instalar programas de procedencia desconocida y programar revisión semestral.';
            }
        });
    });

    // Generar Código QR para Videos (RF-58)
    document.getElementById('btn-generate-qr')?.addEventListener('click', () => {
        const url = document.getElementById('rep-video-url').value.trim();
        const qrBox = document.getElementById('qr-preview-box');
        const qrCanvas = document.getElementById('qr-code-canvas');
        if (!url) {
            showToast('Ingresa una URL de video válida para generar el código QR.', 'warning');
            return;
        }

        // Generador de QR funcional escaneable con respaldo SVG
        const encodedUrl = encodeURIComponent(url);
        qrCanvas.innerHTML = `
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodedUrl}" 
                 alt="Código QR Video" 
                 style="width: 90px; height: 90px; object-fit: contain; border-radius: 4px; display: block;"
                 onerror="this.onerror=null; this.parentElement.innerHTML='<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 100 100\\' style=\\'width:90px;height:90px;\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%23fff\\'/><path d=\\'M10 10h30v30h-30z M15 15h20v20h-20z M20 20h10v10h-10z M60 10h30v30h-30z M65 15h20v20h-20z M70 20h10v10h-10z M10 60h30v30h-30z M15 65h20v20h-20z M20 70h10v10h-10z M50 15h5v5h-5z M50 30h10v5h-10z M60 60h10v10h-10z M75 60h15v5h-15z M60 75h10v15h-10z M80 80h10v10h-10z\\' fill=\\'%23000\\'/></svg>';">
        `;
        qrBox.style.display = 'flex';
    });

    const openNewReportModal = (ordenId = null) => {
        if (!modalReporte) return;
        document.getElementById('form-reporte-tecnico')?.reset();
        const qrBox = document.getElementById('qr-preview-box');
        if (qrBox) qrBox.style.display = 'none';
        if (sigCtx && signatureCanvas) sigCtx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);

        const ordenes = DB.get('ordenesServicio');
        repOrdenSelect.innerHTML = '<option value="">-- Seleccionar Orden --</option>' + 
            ordenes.map(o => `<option value="${o.id}">${o.numero} - ${o.clienteNombre}</option>`).join('');

        if (ordenId) repOrdenSelect.value = ordenId;
        const userFull = getActiveUserFull();
        document.getElementById('rep-tecnico-name').value = `${currentUser.nombre} (C.C. ${userFull?.cedula || '1.098.765.432'})`;
        document.getElementById('rep-fecha').value = new Date().toISOString().split('T')[0];

        openModal(modalReporte);
    };

    document.getElementById('btn-open-new-report')?.addEventListener('click', () => openNewReportModal());
    document.getElementById('btn-close-modal-reporte')?.addEventListener('click', () => closeModal(modalReporte));
    document.getElementById('btn-cancel-reporte')?.addEventListener('click', () => closeModal(modalReporte));

    document.getElementById('form-reporte-tecnico')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const orden = DB.getById('ordenesServicio', repOrdenSelect.value);
        if (!orden) {
            showToast('Debes seleccionar una orden de servicio de origen.', 'warning');
            return;
        }

        const hoy = document.getElementById('rep-fecha').value;
        const objetivoVal = document.getElementById('rep-objetivo').value;
        const diagVal = document.getElementById('rep-diagnostico').value;
        const actVal = document.getElementById('rep-actividades').value;
        const resVal = document.getElementById('rep-resultado').value;
        const recVal = document.getElementById('rep-recomendaciones').value;
        const videoVal = document.getElementById('rep-video-url').value.trim();
        const userFull = getActiveUserFull();
        const firmaVal = signatureCanvas?.toDataURL() || userFull?.firmaUrl || '';

        let repNumFinal = '';
        if (DB.apiAvailable && /^\d+$/.test(String(orden.id))) {
            try {
                const created = await DB.apiRequest('/reportes', 'POST', {
                    ordenServicioId: Number(orden.id),
                    tecnicoId: (userFull?.id && /^\d+$/.test(String(userFull.id))) ? Number(userFull.id) : null,
                    fechaServicio: hoy,
                    tipoServicio: orden.lineaServicio,
                    objetivo: objetivoVal,
                    diagnosticoInicial: diagVal,
                    actividadesRealizadas: actVal,
                    resultadoFinal: resVal,
                    recomendaciones: recVal,
                    enlaceVideo: videoVal,
                    firmaTecnicoUrl: firmaVal
                });
                repNumFinal = created.numero || '';
                await Promise.all([
                    DB.refreshCollection('reportesTecnicos', '/reportes', r => DB._mapReporteFromApi(r)),
                    DB.refreshCollection('ordenesServicio', '/ordenes', o => DB._mapOrdenFromApi(o)),
                    DB.refreshConsecutivePreview()
                ]);
            } catch (err) {
                showToast(`Error guardando reporte en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            repNumFinal = DB.getNextReportNumber(true);
            DB.insert('reportesTecnicos', {
                id: 'rep-' + Date.now(),
                numero: repNumFinal,
                ordenServicioId: orden.id,
                clienteId: orden.clienteId,
                clienteNombre: orden.clienteNombre,
                sedeNombre: orden.sedeNombre,
                fechaServicio: hoy,
                tecnicoId: currentUser.id,
                tecnicoNombre: currentUser.nombre,
                tecnicoCedula: userFull?.cedula || '1.098.765.432',
                tipoServicio: orden.lineaServicio,
                objetivo: objetivoVal,
                diagnosticoInicial: diagVal,
                actividadesRealizadas: actVal,
                resultado: resVal,
                recomendaciones: recVal,
                fechaProximoMantenimiento: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0],
                enlaceVideo: videoVal,
                firmaTecnicoUrl: firmaVal
            });
            DB.update('ordenesServicio', orden.id, { estado: 'Hecha' });
        }

        DB.logActivity('Emisión reporte técnico', `Se creó reporte ${repNumFinal} para ${orden.clienteNombre}`, currentUser.nombre);

        closeModal(modalReporte);
        renderReportes();
        renderOrdenes();
        renderDashboard();
        showToast(`Reporte técnico ${repNumFinal} guardado con firma digital.`);
    });

    // ==========================================================================
    // 11. MÓDULO 9: CONTRATOS & GARANTÍAS CON PROVEEDOR (Punto 3 - RF-66 a RF-69)
    // ==========================================================================
    document.querySelectorAll('[data-tab-target]').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('[data-tab-target]').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content-panel').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(tab.dataset.tabTarget)?.classList.add('active');
        });
    });

    const modalDetalleGarantia = document.getElementById('modal-detalle-garantia');
    document.getElementById('btn-close-detalle-garantia')?.addEventListener('click', () => closeModal(modalDetalleGarantia));

    const openDetalleGarantiaModal = (eqId) => {
        const eq = DB.getById('equiposInstalados', eqId);
        if (!eq || !modalDetalleGarantia) return;
        const prov = DB.getById('proveedores', eq.proveedorId);
        const body = document.getElementById('detalle-garantia-body');
        body.innerHTML = `
            <div class="glass-card p-3" style="background: rgba(255,255,255,0.03); border-radius: 6px; padding: 1rem;">
                <p><strong>Equipo:</strong> ${eq.modelo}</p>
                <p><strong>Número de Serie:</strong> <code style="color: var(--color-accent);">${eq.serial}</code></p>
                <p><strong>Cliente / Sede:</strong> ${eq.clienteNombre} (${eq.sedeNombre})</p>
                <p><strong>Vigencia:</strong> ${eq.fechaInstalacion} hasta <strong>${eq.fechaVenceGarantia}</strong> (${eq.garantiaMeses} meses)</p>
                <hr style="border-color: rgba(255,255,255,0.08); margin: 0.75rem 0;">
                <p><strong>Proveedor para Reclamo:</strong> <span class="text-cyan">${prov ? prov.nombre : (eq.proveedorNombre || 'No especificado')}</span></p>
                ${prov ? `
                    <p><small>Contacto: ${prov.contacto || '-'} | Tel: ${prov.telefono || '-'} | Correo: ${prov.correo || '-'}</small></p>
                ` : ''}
                <hr style="border-color: rgba(255,255,255,0.08); margin: 0.75rem 0;">
                <p><strong>Condiciones de Cobertura:</strong><br><span class="text-muted-sm">${eq.condiciones || 'Garantía estándar por defectos de fabricación.'}</span></p>
            </div>
        `;
        openModal(modalDetalleGarantia);
    };

    const modalNuevoEquipo = document.getElementById('modal-nuevo-equipo');
    const eqClientSelect = document.getElementById('eq-client-select');
    const eqSedeSelect = document.getElementById('eq-sede-select');

    const openNewEquipoModal = () => {
        if (!modalNuevoEquipo) return;
        document.getElementById('form-nuevo-equipo')?.reset();
        syncDynamicSelectors();
        const clientes = DB.get('clientes');
        eqClientSelect.innerHTML = '<option value="">-- Seleccionar Cliente --</option>' +
            clientes.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');
        eqClientSelect.onchange = () => {
            const cli = DB.getById('clientes', eqClientSelect.value);
            if (cli && cli.sedes) {
                eqSedeSelect.innerHTML = cli.sedes.map(s => `<option value="${s.nombre}">${s.nombre}</option>`).join('');
            } else {
                eqSedeSelect.innerHTML = '<option value="Sede Principal">Sede Principal</option>';
            }
        };
        document.getElementById('eq-fecha-instalacion').value = new Date().toISOString().split('T')[0];
        document.getElementById('eq-garantia-meses').value = '12';
        openModal(modalNuevoEquipo);
    };

    document.getElementById('btn-open-new-equipo')?.addEventListener('click', openNewEquipoModal);
    document.getElementById('btn-close-modal-equipo')?.addEventListener('click', () => closeModal(modalNuevoEquipo));
    document.getElementById('btn-cancel-equipo')?.addEventListener('click', () => closeModal(modalNuevoEquipo));

    document.getElementById('form-nuevo-equipo')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cli = DB.getById('clientes', eqClientSelect.value);
        const provSel = document.getElementById('eq-proveedor-select');
        const prov = DB.getById('proveedores', provSel.value);
        if (!cli || !prov) {
            showToast('Debes seleccionar el cliente y el proveedor de garantía.', 'warning');
            return;
        }

        const fechaInst = document.getElementById('eq-fecha-instalacion').value;
        const meses = parseInt(document.getElementById('eq-garantia-meses').value, 10) || 12;
        const vence = new Date(fechaInst);
        vence.setMonth(vence.getMonth() + meses);
        const fechaVenceGarantia = vence.toISOString().split('T')[0];
        const diasRestantes = Math.floor((vence - new Date()) / (1000 * 60 * 60 * 24));
        const estado = diasRestantes <= 0 ? 'Vencida' : (diasRestantes <= 30 ? 'Próxima a vencer' : 'Vigente');
        const modeloVal = document.getElementById('eq-modelo').value.trim();
        const serialVal = document.getElementById('eq-serial').value.trim().toUpperCase();
        const condVal = document.getElementById('eq-condiciones').value.trim() || `Garantía respaldada con ${prov.nombre}.`;

        if (DB.apiAvailable && /^\d+$/.test(String(cli.id)) && /^\d+$/.test(String(prov.id))) {
            try {
                await DB.apiRequest('/equipos-garantias', 'POST', {
                    clienteId: Number(cli.id),
                    proveedorId: Number(prov.id),
                    modelo: modeloVal,
                    numeroSerial: serialVal,
                    fechaInstalacion: fechaInst,
                    garantiaMeses: meses,
                    condicionesGarantia: condVal
                });
                await DB.refreshCollection('equiposInstalados', '/equipos-garantias', eq => DB._mapEquipoFromApi(eq));
            } catch (err) {
                showToast(`Error guardando equipo en MySQL: ${err.message}`, 'error');
                return;
            }
        } else {
            DB.insert('equiposInstalados', {
                id: 'eq-' + Date.now(),
                clienteId: cli.id,
                clienteNombre: cli.nombre,
                sedeNombre: eqSedeSelect.value || 'Sede Principal',
                ordenServicioId: null,
                proveedorId: prov.id,
                proveedorNombre: prov.nombre,
                modelo: modeloVal,
                serial: serialVal,
                fechaInstalacion: fechaInst,
                garantiaMeses: meses,
                fechaVenceGarantia,
                estado,
                condiciones: condVal
            });
        }

        DB.logActivity('Registro equipo y garantía', `Equipo ${modeloVal} (${serialVal}) asociado a proveedor ${prov.nombre}`, currentUser.nombre);

        closeModal(modalNuevoEquipo);
        renderGarantiasYContratos();
        renderDashboard();
        showToast(`Equipo "${modeloVal}" registrado con respaldo de ${prov.nombre}.`);
    });

    const renderGarantiasYContratos = () => {
        const tbodyCnt = document.getElementById('contratos-table-body');
        const tbodyEq = document.getElementById('equipos-table-body');
        const contratos = DB.get('contratosMantenimiento');
        const equipos = DB.get('equiposInstalados');

        if (tbodyCnt) {
            tbodyCnt.innerHTML = contratos.map(c => `
                <tr>
                    <td><strong>${c.clienteNombre}</strong></td>
                    <td>${c.sedeNombre}</td>
                    <td><span class="status-pill pill-blue">${c.periodicidad}</span></td>
                    <td>${c.fechaInicio}</td>
                    <td>${c.fechaUltimaVisita}</td>
                    <td><strong class="text-amber">${c.fechaProximaVisita}</strong></td>
                    <td><span class="status-pill pill-green">${c.estado}</span></td>
                    <td>
                        <button class="btn btn-secondary btn-xs btn-registrar-visita-mantenimiento" data-cnt-id="${c.id}">
                            Registrar Visita Realizada
                        </button>
                    </td>
                </tr>
            `).join('');

            // RF-66: Al registrar visita realizada, calcular la siguiente automáticamente
            tbodyCnt.querySelectorAll('.btn-registrar-visita-mantenimiento').forEach(b => {
                b.addEventListener('click', async () => {
                    const cnt = DB.getById('contratosMantenimiento', b.dataset.cntId);
                    if (!cnt) return;

                    if (DB.apiAvailable && /^\d+$/.test(String(cnt.id))) {
                        try {
                            await DB.apiRequest(`/contratos/${cnt.id}/registrar-visita`, 'POST');
                            await DB.refreshCollection('contratosMantenimiento', '/contratos', c => DB._mapContratoFromApi(c));
                        } catch (err) {
                            showToast(`Error actualizando contrato en MySQL: ${err.message}`, 'error');
                            return;
                        }
                    } else {
                        const hoy = new Date();
                        const daysToAdd = cnt.periodicidad === 'mensual' ? 30 : 90;
                        const nextDate = new Date(hoy);
                        nextDate.setDate(nextDate.getDate() + daysToAdd);

                        DB.update('contratosMantenimiento', cnt.id, {
                            fechaUltimaVisita: hoy.toISOString().split('T')[0],
                            fechaProximaVisita: nextDate.toISOString().split('T')[0]
                        });
                    }

                    DB.logActivity('Mantenimiento periódico ejecutado', `Se programó automáticamente siguiente visita para ${cnt.clienteNombre}`, currentUser.nombre);
                    renderGarantiasYContratos();
                    renderDashboard();
                    showToast('Visita registrada y próxima fecha recalculada.');
                });
            });
        }

        if (tbodyEq) {
            tbodyEq.innerHTML = equipos.map(e => `
                <tr>
                    <td><strong>${e.modelo}</strong></td>
                    <td style="font-family: monospace;">${e.serial}</td>
                    <td>${e.clienteNombre} (${e.sedeNombre})</td>
                    <td><span class="status-pill pill-blue">${e.proveedorNombre || 'Por asignar'}</span></td>
                    <td>${e.fechaInstalacion}</td>
                    <td>${e.garantiaMeses} meses</td>
                    <td><strong style="color: #fff;">${e.fechaVenceGarantia}</strong></td>
                    <td><span class="status-pill ${e.estado === 'Vigente' ? 'pill-green' : 'pill-amber'}">${e.estado}</span></td>
                    <td>
                        <button class="btn btn-secondary btn-xs btn-ver-garantia" data-eq-id="${e.id}">
                            Ver Proveedor & Condiciones
                        </button>
                    </td>
                </tr>
            `).join('');

            tbodyEq.querySelectorAll('.btn-ver-garantia').forEach(b => {
                b.addEventListener('click', () => openDetalleGarantiaModal(b.dataset.eqId));
            });
        }
    };

    // ==========================================================================
    // 12. MÓDULO 10: CONFIGURACIÓN & AUDITORÍA (RF-80, RF-81)
    // ==========================================================================
    const renderConfig = () => {
        const empresa = DB.get('empresa');
        if (!empresa) return;

        document.getElementById('cfg-nombre').value = empresa.nombre || '';
        document.getElementById('cfg-prestador').value = empresa.prestador || '';
        document.getElementById('cfg-documento').value = empresa.documento || '';
        document.getElementById('cfg-regimen').value = empresa.regimen || '';
        document.getElementById('cfg-direccion').value = empresa.direccion || '';
        document.getElementById('cfg-telefono').value = empresa.telefono || '';

        const bankList = document.getElementById('config-bank-accounts');
        if (bankList && empresa.cuentasBancarias) {
            bankList.innerHTML = empresa.cuentasBancarias.map(b => `
                <div class="method-row">
                    <span>${b.entidad} (${b.tipo} #${b.numero})</span>
                    <strong>${b.titular}</strong>
                </div>
            `).join('');
        }
    };

    document.getElementById('form-config-empresa')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = DB.getRaw();
        data.empresa.nombre = document.getElementById('cfg-nombre').value;
        data.empresa.prestador = document.getElementById('cfg-prestador').value;
        data.empresa.documento = document.getElementById('cfg-documento').value;
        data.empresa.regimen = document.getElementById('cfg-regimen').value;
        data.empresa.direccion = document.getElementById('cfg-direccion').value;
        data.empresa.telefono = document.getElementById('cfg-telefono').value;
        DB.saveRaw(data);

        if (DB.apiAvailable && data.empresa.id) {
            try {
                await DB.apiRequest(`/configuracion/${data.empresa.id}`, 'PUT', {
                    nombreComercial: data.empresa.nombre,
                    nombrePrestador: data.empresa.prestador,
                    numeroDocumento: data.empresa.documento,
                    regimenTributario: data.empresa.regimen,
                    direccion: data.empresa.direccion,
                    telefono: data.empresa.telefono
                });
            } catch (err) {
                showToast(`Error guardando configuración en MySQL: ${err.message}`, 'error');
                return;
            }
        }
        DB.logActivity('Modificación configuración', 'Datos de empresa y régimen tributario actualizados', currentUser.nombre);
        showToast('Configuración guardada correctamente.');
    });

    document.getElementById('btn-reset-db')?.addEventListener('click', async () => {
        if (DB.apiAvailable) {
            await DB.loadFromBackend();
            refreshCurrentView();
            showToast('Datos recargados desde MySQL.');
            return;
        }
        if (confirm('¿Restablecer los datos locales en memoria a la semilla inicial?')) {
            DB.resetToDefault();
            showToast('Datos locales restablecidos.');
            refreshCurrentView();
        }
    });

    const renderAuditoria = () => {
        const tbody = document.getElementById('auditoria-table-body');
        if (!tbody) return;
        const auditoria = DB.get('auditoria');

        tbody.innerHTML = auditoria.map(a => `
            <tr>
                <td style="font-family: monospace;">${a.fecha}</td>
                <td><strong>${a.usuario}</strong></td>
                <td><span class="status-pill pill-blue">${a.accion}</span></td>
                <td>${a.detalle}</td>
            </tr>
        `).join('');
    };

    // ==========================================================================
    // 13. GENERADOR DE DOCUMENTOS Y PDF FIDEDIGNOS (RF-41, RF-54, RF-61, RNF-30)
    // ==========================================================================
    const modalDocViewer = document.getElementById('modal-document-viewer');
    const docCanvas = document.getElementById('print-document-content');

    const openDocumentViewer = (docType, docId) => {
        if (!modalDocViewer || !docCanvas) return;
        const empresa = DB.get('empresa');

        let html = '';
        if (docType === 'cotizacion') {
            const cot = DB.getById('cotizaciones', docId);
            if (!cot) return;

            document.getElementById('preview-doc-type').textContent = 'Cotización Comercial Oficial';
            document.getElementById('preview-doc-number').textContent = cot.numero;

            html = `
                <div class="formal-doc-sheet">
                    <table class="doc-header-table">
                        <tr>
                            <td style="width: 20%;">
                                <img src="img/logo.png" alt="M&L Logo" class="doc-logo-img">
                            </td>
                            <td style="width: 50%; padding-left: 15px;">
                                <div class="doc-company-title">${empresa.nombre}</div>
                                <div class="doc-company-details">
                                    Prestador: ${empresa.prestador} · C.C. ${empresa.documento}<br>
                                    <strong>${empresa.regimen}</strong><br>
                                    ${empresa.direccion} · Tel/WhatsApp: ${empresa.telefono}<br>
                                    ${empresa.correo}
                                </div>
                            </td>
                            <td class="doc-badge-number" style="width: 30%;">
                                <span class="doc-type-label">COTIZACIÓN</span>
                                <span class="doc-consecutive">${cot.numero}</span>
                                <div class="doc-meta-date">Emisión: ${cot.fechaEmision}</div>
                                <div class="doc-meta-date">Vence: ${cot.fechaVencimiento} (${cot.validezDias} días)</div>
                            </td>
                        </tr>
                    </table>

                    <div class="doc-client-box">
                        <div>
                            <div class="doc-client-title">CLIENTE / CONTRATANTE:</div>
                            <div class="doc-client-name">${cot.clienteNombre}</div>
                            <div class="doc-field-entry">NIT / C.C.: ${cot.clienteNit}</div>
                            <div class="doc-field-entry">Sede de Trabajo: ${cot.sedeNombre}</div>
                        </div>
                        <div>
                            <div class="doc-client-title">CONDICIÓN DE SERVICIO:</div>
                            <div class="doc-field-entry">Estado: <strong>${cot.estado}</strong></div>
                            <div class="doc-field-entry">Moneda: Pesos Colombianos ($ COP)</div>
                        </div>
                    </div>

                    <table class="doc-items-table">
                        <thead>
                            <tr>
                                <th style="width: 8%;" class="text-center">Ítem</th>
                                <th style="width: 52%;">Descripción del Servicio o Suministro</th>
                                <th style="width: 10%;" class="text-center">Cant.</th>
                                <th style="width: 15%;" class="text-right">Vr. Unitario</th>
                                <th style="width: 15%;" class="text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${cot.items.map((it, idx) => `
                                <tr>
                                    <td class="text-center">${idx + 1}</td>
                                    <td>
                                        <strong>${it.descripcion}</strong>
                                        ${it.codigo ? `<br><small style="color: #666; font-family: monospace;">Ref: ${it.codigo}</small>` : ''}
                                    </td>
                                    <td class="text-center">${it.cantidad}</td>
                                    <td class="text-right" style="font-family: monospace;">${formatCOP(it.valorUnitario)}</td>
                                    <td class="text-right" style="font-family: monospace; font-weight: bold;">${formatCOP(it.totalLinea)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>

                    <div class="doc-totals-layout">
                        <div class="doc-terms-block">
                            <div class="doc-terms-title">Observaciones & Condiciones de la Oferta:</div>
                            ${cot.observaciones}
                        </div>
                        <div>
                            <table class="doc-totals-table">
                                <tr>
                                    <td>Subtotal:</td>
                                    <td class="text-right" style="font-family: monospace;">${formatCOP(cot.subtotal)}</td>
                                </tr>
                                ${cot.descuentoMonto > 0 ? `
                                    <tr>
                                        <td>Descuento comercial:</td>
                                        <td class="text-right" style="font-family: monospace; color: #b45309;">-${formatCOP(cot.descuentoMonto)}</td>
                                    </tr>
                                ` : ''}
                                <tr class="total-final-row">
                                    <td>TOTAL NETO (COP):</td>
                                    <td class="text-right" style="font-family: monospace; font-size: 15px;">${formatCOP(cot.totalNeto)}</td>
                                </tr>
                            </table>
                        </div>
                    </div>

                    <div class="doc-signatures-grid">
                        <div class="doc-signature-line">
                            <img src="${getActiveUserFull()?.firmaUrl || DB.get('usuarios')[0]?.firmaUrl || ''}" alt="Firma Prestador" class="doc-sig-img">
                            <div class="doc-sig-name">${empresa.prestador}</div>
                            <div class="doc-sig-role">M&L Seguridad & Telecomunicaciones</div>
                        </div>
                        <div class="doc-signature-line" style="margin-top: 40px;">
                            <div class="doc-sig-name">Aceptado por el Cliente</div>
                            <div class="doc-sig-role">Firma, C.C. y Sello de Aprobación</div>
                        </div>
                    </div>

                    <div class="doc-legal-footer">
                        Documento emitido conforme a la legislación comercial colombiana · ${empresa.regimen}<br>
                        M&L Seguridad & Telecomunicaciones · "Instaladas para durar"
                    </div>
                </div>
            `;
        } else if (docType === 'cuenta-cobro') {
            const cc = DB.getById('cuentasCobro', docId);
            if (!cc) return;

            document.getElementById('preview-doc-type').textContent = 'Cuenta de Cobro Oficial';
            document.getElementById('preview-doc-number').textContent = cc.numero;

            html = `
                <div class="formal-doc-sheet">
                    <table class="doc-header-table">
                        <tr>
                            <td style="width: 20%;">
                                <img src="img/logo.png" alt="M&L Logo" class="doc-logo-img">
                            </td>
                            <td style="width: 50%; padding-left: 15px;">
                                <div class="doc-company-title">CUENTA DE COBRO</div>
                                <div class="doc-company-details">
                                    <strong>${empresa.prestador}</strong><br>
                                    C.C. ${empresa.documento}<br>
                                    <strong>${empresa.regimen}</strong><br>
                                    ${empresa.direccion} · Tel: ${empresa.telefono}
                                </div>
                            </td>
                            <td class="doc-badge-number" style="width: 30%;">
                                <span class="doc-type-label">NÚMERO CONSECUTIVO</span>
                                <span class="doc-consecutive">${cc.numero}</span>
                                <div class="doc-meta-date">Fecha de Emisión: ${cc.fechaEmision}</div>
                                <div class="doc-meta-date">Soporte: ${cc.cotizacionNumero || 'Acordado'}</div>
                            </td>
                        </tr>
                    </table>

                    <div class="doc-client-box">
                        <div>
                            <div class="doc-client-title">DEBE A:</div>
                            <div class="doc-client-name">${empresa.prestador} (C.C. ${empresa.documento})</div>
                            <div class="doc-field-entry">${empresa.nombre}</div>
                        </div>
                        <div>
                            <div class="doc-client-title">POR CONCEPTO DE ATENCIÓN A:</div>
                            <div class="doc-client-name">${cc.clienteNombre}</div>
                            <div class="doc-field-entry">NIT: ${cc.clienteNit}</div>
                            <div class="doc-field-entry">Sede: ${cc.sedeNombre}</div>
                        </div>
                    </div>

                    <table class="doc-items-table">
                        <thead>
                            <tr>
                                <th style="width: 70%;">Descripción del Servicio Prestado</th>
                                <th style="width: 30%;" class="text-right">Valor Total ($ COP)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>${cc.conceptoGeneral}</strong></td>
                                <td class="text-right" style="font-family: monospace; font-weight: bold; font-size: 14px;">${formatCOP(cc.valorTotal)}</td>
                            </tr>
                        </tbody>
                    </table>

                    <!-- Historial de Abonos Registrados (RF-52) -->
                    ${cc.pagos && cc.pagos.length > 0 ? `
                        <div style="margin-bottom: 1.5rem;">
                            <div class="doc-terms-title">Historial de Abonos Recibidos:</div>
                            <table class="doc-items-table" style="margin-bottom: 0;">
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Medio de Pago</th>
                                        <th>Referencia Transacción</th>
                                        <th class="text-right">Valor Abonado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${cc.pagos.map(p => `
                                        <tr>
                                            <td>${p.fecha}</td>
                                            <td>${p.medio}</td>
                                            <td>${p.referencia}</td>
                                            <td class="text-right" style="font-family: monospace; color: #15803d;">+${formatCOP(p.valor)}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    ` : ''}

                    <div class="doc-totals-layout">
                        <div class="doc-payment-accounts-box">
                            <strong>Consignar o transferir a las siguientes cuentas:</strong>
                            ${empresa.cuentasBancarias.map(b => `
                                <div>• <strong>${b.entidad}</strong> (${b.tipo}): <code>${b.numero}</code> (Titular: ${b.titular})</div>
                            `).join('')}
                        </div>
                        <div>
                            <table class="doc-totals-table">
                                <tr>
                                    <td>Valor Total Cobro:</td>
                                    <td class="text-right" style="font-family: monospace;">${formatCOP(cc.valorTotal)}</td>
                                </tr>
                                <tr>
                                    <td>Total Abonado:</td>
                                    <td class="text-right" style="font-family: monospace; color: #15803d;">-${formatCOP(cc.valorTotal - cc.saldoPendiente)}</td>
                                </tr>
                                <tr class="total-final-row">
                                    <td>SALDO PENDIENTE:</td>
                                    <td class="text-right" style="font-family: monospace; font-size: 15px; color: ${cc.saldoPendiente > 0 ? '#b45309' : '#15803d'};">
                                        ${formatCOP(cc.saldoPendiente)}
                                    </td>
                                </tr>
                            </table>
                        </div>
                    </div>

                    <div class="doc-signatures-grid">
                        <div class="doc-signature-line" style="margin: 0 auto; width: 60%;">
                            <img src="${getActiveUserFull()?.firmaUrl || DB.get('usuarios')[0]?.firmaUrl || ''}" alt="Firma Prestador" class="doc-sig-img">
                            <div class="doc-sig-name">${empresa.prestador}</div>
                            <div class="doc-sig-role">C.C. ${empresa.documento} · Prestador del Servicio</div>
                        </div>
                    </div>

                    <div class="doc-legal-footer">
                        Para todos los efectos legales, manifiesto bajo la gravedad de juramento que pertenezco al ${empresa.regimen} y que no soy responsable del impuesto sobre las ventas (IVA).
                    </div>
                </div>
            `;
        } else if (docType === 'reporte-tecnico') {
            const rep = DB.getById('reportesTecnicos', docId);
            if (!rep) return;

            document.getElementById('preview-doc-type').textContent = 'Acta de Servicio Técnico Oficial';
            document.getElementById('preview-doc-number').textContent = rep.numero;

            html = `
                <div class="formal-doc-sheet">
                    <table class="doc-header-table">
                        <tr>
                            <td style="width: 20%;">
                                <img src="img/logo.png" alt="M&L Logo" class="doc-logo-img">
                            </td>
                            <td style="width: 50%; padding-left: 15px;">
                                <div class="doc-company-title">INFORME TÉCNICO DE SERVICIO</div>
                                <div class="doc-company-details">
                                    ${empresa.nombre} · Soporte Técnico Directo<br>
                                    Técnico: ${rep.tecnicoNombre} (C.C. ${rep.tecnicoCedula})<br>
                                    Línea de Servicio: <strong>${rep.tipoServicio}</strong>
                                </div>
                            </td>
                            <td class="doc-badge-number" style="width: 30%;">
                                <span class="doc-type-label">ACTA TÉCNICA</span>
                                <span class="doc-consecutive">${rep.numero}</span>
                                <div class="doc-meta-date">Fecha Servicio: ${rep.fechaServicio}</div>
                                <div class="doc-meta-date">Orden: ${rep.ordenServicioId}</div>
                            </td>
                        </tr>
                    </table>

                    <div class="doc-client-box">
                        <div>
                            <div class="doc-client-title">CLIENTE & UBICACIÓN:</div>
                            <div class="doc-client-name">${rep.clienteNombre}</div>
                            <div class="doc-field-entry">Sede / Ubicación: ${rep.sedeNombre}</div>
                        </div>
                        <div>
                            <div class="doc-client-title">OBJETIVO:</div>
                            <div class="doc-field-entry">${rep.objetivo}</div>
                        </div>
                    </div>

                    <div style="margin-bottom: 1.25rem;">
                        <div class="doc-terms-title">1. Diagnóstico Inicial del Sitio:</div>
                        <p style="font-size: 12px; color: #374151;">${rep.diagnosticoInicial}</p>
                    </div>

                    <div style="margin-bottom: 1.25rem;">
                        <div class="doc-terms-title">2. Actividades y Labores Ejecutadas:</div>
                        <p style="font-size: 12px; color: #374151;">${rep.actividadesRealizadas}</p>
                    </div>

                    <div style="margin-bottom: 1.25rem;">
                        <div class="doc-terms-title">3. Resultado Final & Pruebas en Sitio:</div>
                        <p style="font-size: 12px; color: #374151;">${rep.resultado}</p>
                    </div>

                    <div style="margin-bottom: 1.5rem;">
                        <div class="doc-terms-title">4. Recomendaciones Preventivas:</div>
                        <p style="font-size: 12px; color: #374151;">${rep.recomendaciones}</p>
                        <small style="color: #6b7280; display: block; margin-top: 4px;">
                            Fecha sugerida para próximo mantenimiento: <strong>${rep.fechaProximoMantenimiento}</strong>
                        </small>
                    </div>

                    <!-- Código QR de Video de Evidencia (RF-58) -->
                    ${rep.enlaceVideo ? `
                        <div class="doc-qr-wrap">
                            <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(rep.enlaceVideo)}" 
                                 alt="QR Video" 
                                 style="width: 80px; height: 80px; object-fit: contain;"
                                 onerror="this.onerror=null; this.outerHTML='<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 100 100\\' style=\\'width:80px;height:80px;\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%23fff\\'/><path d=\\'M10 10h30v30h-30z M15 15h20v20h-20z M20 20h10v10h-10z M60 10h30v30h-30z M65 15h20v20h-20z M70 20h10v10h-10z M10 60h30v30h-30z M15 65h20v20h-20z M20 70h10v10h-10z M50 15h5v5h-5z M50 30h10v5h-10z M60 60h10v10h-10z M75 60h15v5h-15z M60 75h10v15h-10z M80 80h10v10h-10z\\' fill=\\'%23000\\'/></svg>';">
                            <div class="doc-qr-info">
                                <strong>Evidencia Multimedia en Video (RF-58):</strong><br>
                                Escanea este código QR con la cámara de tu celular para reproducir el video de verificación técnica de la instalación.<br>
                                <small style="word-break: break-all; color: #1e3a8a;">${rep.enlaceVideo}</small>
                            </div>
                        </div>
                    ` : ''}

                    <div class="doc-signatures-grid" style="margin-top: 2rem;">
                        <div class="doc-signature-line">
                            <img src="${rep.firmaTecnicoUrl}" alt="Firma Técnico" class="doc-sig-img">
                            <div class="doc-sig-name">${rep.tecnicoNombre}</div>
                            <div class="doc-sig-role">Técnico Responsable · C.C. ${rep.tecnicoCedula}</div>
                        </div>
                        <div class="doc-signature-line" style="margin-top: 40px;">
                            <div class="doc-sig-name">Recibido a Conformidad</div>
                            <div class="doc-sig-role">Firma y Cédula del Cliente o Delegado</div>
                        </div>
                    </div>
                </div>
            `;
        }

        docCanvas.innerHTML = html;
        openModal(modalDocViewer);
    };

    document.getElementById('btn-close-doc-preview')?.addEventListener('click', () => closeModal(modalDocViewer));
    document.getElementById('btn-print-active-doc')?.addEventListener('click', () => {
        window.print();
    });

    // ==========================================================================
    // 14. BÚSQUEDA GLOBAL RÁPIDA (CTRL+K) (RF-82)
    // ==========================================================================
    const modalSearch = document.getElementById('modal-global-search');
    const searchInput = document.getElementById('global-search-input');
    const searchResults = document.getElementById('global-search-results');

    const openGlobalSearch = () => {
        if (!modalSearch || !searchInput) return;
        searchInput.value = '';
        searchResults.innerHTML = '<div class="search-hint">Escribe al menos 2 caracteres para buscar en todo el sistema.</div>';
        openModal(modalSearch);
        setTimeout(() => searchInput.focus(), 100);
    };

    document.getElementById('global-search-trigger')?.addEventListener('click', openGlobalSearch);
    document.getElementById('btn-close-global-search')?.addEventListener('click', () => closeModal(modalSearch));

    window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            openGlobalSearch();
        }
    });

    searchInput?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (query.length < 2) {
            searchResults.innerHTML = '<div class="search-hint">Escribe al menos 2 caracteres para buscar en todo el sistema.</div>';
            return;
        }

        const clientes = DB.get('clientes').filter(c => (c.nombre || '').toLowerCase().includes(query) || (c.nit || '').includes(query));
        const cotizaciones = DB.get('cotizaciones').filter(c => (c.numero || '').toLowerCase().includes(query) || (c.clienteNombre || '').toLowerCase().includes(query));
        const cobros = DB.get('cuentasCobro').filter(cc => (cc.numero || '').toLowerCase().includes(query) || (cc.clienteNombre || '').toLowerCase().includes(query));
        const reportes = DB.get('reportesTecnicos').filter(r => (r.numero || '').toLowerCase().includes(query) || (r.clienteNombre || '').toLowerCase().includes(query));

        let resHtml = '';

        if (clientes.length > 0) {
            resHtml += `<div class="search-category-title">CLIENTES (${clientes.length})</div>`;
            clientes.forEach(c => {
                resHtml += `<div class="search-result-item" data-goto-view="view-clientes">👤 <strong>${c.nombre}</strong> (NIT: ${c.nit})</div>`;
            });
        }

        if (cotizaciones.length > 0) {
            resHtml += `<div class="search-category-title">COTIZACIONES (${cotizaciones.length})</div>`;
            cotizaciones.forEach(c => {
                resHtml += `<div class="search-result-item" data-goto-view="view-cotizaciones">📄 <strong>${c.numero}</strong> - ${c.clienteNombre} (${formatCOP(c.totalNeto)})</div>`;
            });
        }

        if (cobros.length > 0) {
            resHtml += `<div class="search-category-title">CUENTAS DE COBRO (${cobros.length})</div>`;
            cobros.forEach(cc => {
                resHtml += `<div class="search-result-item" data-goto-view="view-cobros">💰 <strong>${cc.numero}</strong> - ${cc.clienteNombre} (Saldo: ${formatCOP(cc.saldoPendiente)})</div>`;
            });
        }

        if (reportes.length > 0) {
            resHtml += `<div class="search-category-title">REPORTES TÉCNICOS (${reportes.length})</div>`;
            reportes.forEach(r => {
                resHtml += `<div class="search-result-item" data-goto-view="view-reportes">🛠️ <strong>${r.numero}</strong> - ${r.clienteNombre} (${r.tipoServicio})</div>`;
            });
        }

        if (!resHtml) {
            resHtml = '<div class="search-hint">No se encontraron resultados para "' + query + '".</div>';
        }

        searchResults.innerHTML = resHtml;
        searchResults.querySelectorAll('[data-goto-view]').forEach(el => {
            el.addEventListener('click', () => {
                closeModal(modalSearch);
                navigateToView(el.dataset.gotoView);
            });
        });
    });

    // ==========================================================================
    // 15. EXPORTACIÓN A EXCEL / CSV (RF-83)
    // ==========================================================================
    const exportToCSV = (filename, rows) => {
        const processRow = (row) => row.map(val => {
            let inner = val === null || val === undefined ? '' : val.toString();
            let result = inner.replace(/"/g, '""');
            if (result.search(/("|,|\n)/g) >= 0) result = `"${result}"`;
            return result;
        }).join(';');

        const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + rows.map(processRow).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    document.getElementById('btn-export-clients-csv')?.addEventListener('click', () => {
        const clientes = DB.get('clientes');
        const yr = new Date().getFullYear();
        const rows = [['ID', 'Razón Social', 'NIT/Cédula', 'Tipo', 'Ciudad', 'Teléfono', 'Correo', 'Contacto']];
        clientes.forEach(c => rows.push([c.id, c.nombre, c.nit, c.tipo, c.ciudad, c.telefono, c.correo, c.contacto]));
        exportToCSV(`M&L_Clientes_${yr}.csv`, rows);
    });

    document.getElementById('btn-export-quotes-csv')?.addEventListener('click', () => {
        const cotizaciones = DB.get('cotizaciones');
        const yr = new Date().getFullYear();
        const rows = [['Número', 'Cliente', 'NIT', 'Sede', 'Emisión', 'Vence', 'Subtotal', 'Descuento', 'Total Neto', 'Estado']];
        cotizaciones.forEach(c => rows.push([c.numero, c.clienteNombre, c.clienteNit, c.sedeNombre, c.fechaEmision, c.fechaVencimiento, c.subtotal, c.descuentoMonto, c.totalNeto, c.estado]));
        exportToCSV(`M&L_Cotizaciones_${yr}.csv`, rows);
    });

    document.getElementById('btn-export-cobros-csv')?.addEventListener('click', () => {
        const cobros = DB.get('cuentasCobro');
        const yr = new Date().getFullYear();
        const rows = [['Consecutivo', 'Cotización Origen', 'Cliente', 'NIT', 'Fecha Emisión', 'Total Facturado', 'Saldo Pendiente', 'Estado']];
        cobros.forEach(cc => rows.push([cc.numero, cc.cotizacionNumero, cc.clienteNombre, cc.clienteNit, cc.fechaEmision, cc.valorTotal, cc.saldoPendiente, cc.estado]));
        exportToCSV(`M&L_CuentasCobro_${yr}.csv`, rows);
    });

    // ==========================================================================
    // 16. REFRESCO GENERAL Y CONTROL DE MODALES
    // ==========================================================================
    function refreshViewData(viewId) {
        if (viewId === 'view-dashboard') renderDashboard();
        else if (viewId === 'view-solicitudes') renderSolicitudes();
        else if (viewId === 'view-clientes') renderClientes();
        else if (viewId === 'view-items') renderItems();
        else if (viewId === 'view-cotizaciones') renderCotizaciones();
        else if (viewId === 'view-cobros') renderCuentasCobro();
        else if (viewId === 'view-ordenes') renderOrdenes();
        else if (viewId === 'view-reportes') renderReportes();
        else if (viewId === 'view-garantias') renderGarantiasYContratos();
        else if (viewId === 'view-config') renderConfig();
        else if (viewId === 'view-auditoria') renderAuditoria();
    }

    function refreshCurrentView() {
        const active = document.querySelector('.app-view.active');
        if (active) refreshViewData(active.id);
    }

    function openModal(modal) {
        if (!modal) return;
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.style.display = 'none';
        const stillOpen = [...document.querySelectorAll('.modal-backdrop')].some(m => m.style.display === 'flex');
        if (!stillOpen) document.body.style.overflow = '';
    }

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-backdrop')) {
            closeModal(e.target);
        }
    });

    // Hidratar desde Spring Boot / MySQL antes de renderizar la vista inicial
    await DB.loadFromBackend();
    updateSyncBadge();
    const matchedUser = getActiveUserFull();
    if (matchedUser && matchedUser.id) {
        currentUser = DB.setCurrentUser(matchedUser);
    }

    // Inicializar rol y cargar vista inicial una vez declaradas todas las vistas y renderizadores
    applyUserRole(currentUser);
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(`view-${hash}`)) {
        if (currentUser.rol === 'tecnico' && hash !== 'ordenes' && hash !== 'reportes') {
            navigateToView('view-ordenes');
        } else {
            navigateToView(`view-${hash}`);
        }
    } else if (currentUser.rol === 'tecnico') {
        navigateToView('view-ordenes');
    } else {
        navigateToView('view-dashboard');
    }
});
