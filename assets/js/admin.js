/**
 * admin.js — Controlador del Panel de Moderación y Administración (Costia)
 *
 * Opera en modo híbrido:
 * - Si hay sesión backend con rol === 'admin', consume ../backend/api/admin.php.
 * - Si hay sesión backend de negocio no-admin, muestra acceso restringido.
 * - Si no hay backend/MySQL activo, opera en modo demo local conectado con
 *   localStorage ('costia_ofertas_cierre', 'costia_admin_usuarios_demo', 'costia_admin_auditoria').
 */

class AdminPanelController {
    static CLAVE_OFERTAS   = 'costia_ofertas_cierre';
    static CLAVE_USUARIOS  = 'costia_admin_usuarios_demo';
    static CLAVE_AUDITORIA = 'costia_admin_auditoria';
    static CATEGORIAS_LABEL = {
        panaderia:  'Panadería',
        pasteleria: 'Pastelería',
        cafeteria:  'Cafetería',
        empacados:  'Empacados vigentes',
    };
    static ACCIONES_LABEL = {
        reactivar_oferta:  'Oferta reactivada',
        retirar_oferta:    'Oferta retirada por moderación',
        suspender_usuario: 'Cuenta de negocio suspendida',
        activar_usuario:   'Cuenta de negocio reactivada',
    };

    constructor() {
        this.modoBackend = false;
        this.tabActiva = 'ofertas';
        this.filtroEstadoOferta = 'reportada';
        this.busquedaOferta = '';
        this.filtroEstadoUsuario = 'todos';
        this.busquedaUsuario = '';
        this.datos = {
            metricas: {},
            ofertas: [],
            usuarios: [],
            auditoria: [],
        };
    }

    async iniciar() {
        this.vincularEventos();

        let autenticado = false;
        if (typeof Store !== 'undefined' && typeof Store.verificarSesion === 'function') {
            autenticado = await Store.verificarSesion();
        }

        if (autenticado && Store.usuario) {
            if (Store.usuario.rol !== 'admin') {
                try { localStorage.removeItem('costia_demo_rol'); } catch (_) {}
                this.mostrarAccesoDenegado();
                return;
            }
            const resBackend = await this.cargarDesdeBackend();
            if (resBackend.denegado) {
                this.mostrarAccesoDenegado();
                return;
            }
            if (!resBackend.ok) {
                this.modoBackend = true;
                this.mostrarWorkspace();
                const lista = document.getElementById('admin-ofertas-lista');
                if (lista) {
                    const esc = (v) => (typeof Store !== 'undefined' ? Store.escapeHtml(v) : String(v || ''));
                    lista.innerHTML = `<div class="admin-empty-state" role="alert">${esc(resBackend.mensaje || 'No se pudo cargar el panel desde MySQL.')}</div>`;
                }
                Store?.toast(resBackend.mensaje || 'Error al cargar el panel desde el servidor.', 'error');
                return;
            }
            this.modoBackend = true;
            this.mostrarWorkspace();
            this.renderizarTodo();
            return;
        }

        // Modo local: solo permitido si se inició sesión explícitamente como administrador
        let esAdminLocal = false;
        try {
            esAdminLocal = localStorage.getItem('costia_demo_rol') === 'admin';
        } catch (_) {}

        if (!esAdminLocal) {
            this.mostrarAccesoDenegado();
            return;
        }

        this.modoBackend = false;
        this.mostrarWorkspace();
        this.renderizarSkeletonInicial();
        if (window.appShell && typeof window.appShell.renderizarShellUnificado === 'function') {
            window.appShell.renderizarShellUnificado();
            window.appShell.vincularEventos();
        }
        const badgeModo = document.getElementById('admin-modo-badge');
        if (badgeModo) badgeModo.hidden = false;

        this.cargarDesdeLocal();
        this.renderizarTodo();
    }

    mostrarWorkspace() {
        const ws = document.getElementById('admin-workspace');
        const denegado = document.getElementById('admin-acceso-denegado');
        if (ws) ws.hidden = false;
        if (denegado) denegado.hidden = true;
    }

    mostrarAccesoDenegado() {
        const ws = document.getElementById('admin-workspace');
        const denegado = document.getElementById('admin-acceso-denegado');
        if (ws) ws.hidden = true;
        if (denegado) denegado.hidden = false;
    }

    renderizarSkeletonInicial() {
        const cont = document.getElementById('admin-ofertas-lista');
        if (!cont) return;
        cont.innerHTML = `
            <div class="costia-skel-panel costia-skel" aria-hidden="true"></div>
        `;
    }

    async cargarDesdeBackend() {
        try {
            const res = await fetch('../backend/api/admin.php?accion=resumen', { cache: 'no-store' });
            if (res.status === 401 || res.status === 403) {
                return { ok: false, denegado: true };
            }
            if (!res.ok) {
                return { ok: false, mensaje: `Error del servidor administrativo (HTTP ${res.status}).` };
            }
            const data = await res.json();
            if (data.status !== 'success') {
                return { ok: false, mensaje: data.mensaje || 'Respuesta inválida del servidor administrativo.' };
            }

            this.datos = {
                metricas:  data.metricas || {},
                ofertas:   Array.isArray(data.ofertas) ? data.ofertas : [],
                usuarios:  Array.isArray(data.usuarios) ? data.usuarios : [],
                auditoria: Array.isArray(data.auditoria) ? data.auditoria : [],
            };
            return { ok: true };
        } catch (err) {
            console.error('Error cargando resumen de administración:', err);
            return { ok: false, mensaje: 'No se pudo conectar con la API de administración.' };
        }
    }

    sembrarUsuariosDemoSiVacio() {
        try {
            const raw = localStorage.getItem(AdminPanelController.CLAVE_USUARIOS);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch (_) {}

        const iniciales = [
            {
                id: 1,
                negocio: 'Panadería El Roble',
                email: 'demo@costia.com',
                estado: 'activo',
                created_at: new Date(Date.now() - 18 * 86400 * 1000).toISOString(),
            },
            {
                id: 102,
                negocio: 'Pastelería Bruma',
                email: 'contacto@bruma.co',
                estado: 'activo',
                created_at: new Date(Date.now() - 9 * 86400 * 1000).toISOString(),
            },
            {
                id: 103,
                negocio: 'Café & Trigo Chapinero',
                email: 'hola@cafetrigo.co',
                estado: 'activo',
                created_at: new Date(Date.now() - 4 * 86400 * 1000).toISOString(),
            },
        ];
        localStorage.setItem(AdminPanelController.CLAVE_USUARIOS, JSON.stringify(iniciales));
        return iniciales;
    }

    cargarOfertasLocal() {
        try {
            const raw = localStorage.getItem(AdminPanelController.CLAVE_OFERTAS);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (_) {}
        return [];
    }

    cargarAuditoriaLocal() {
        try {
            const raw = localStorage.getItem(AdminPanelController.CLAVE_AUDITORIA);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (_) {}
        return [];
    }

    cargarDesdeLocal() {
        const ofertasRaw = this.cargarOfertasLocal();
        const usuariosBase = this.sembrarUsuariosDemoSiVacio();
        const auditoria = this.cargarAuditoriaLocal();

        const ofertasOrdenadas = [...ofertasRaw].sort((a, b) => {
            const repA = a.estado === 'reportada' ? 1 : 0;
            const repB = b.estado === 'reportada' ? 1 : 0;
            if (repA !== repB) return repB - repA;
            return Number(b.id || 0) - Number(a.id || 0);
        });

        const categoriasMap = {};
        ofertasOrdenadas.forEach((o) => {
            const cat = o.categoria || 'panaderia';
            categoriasMap[cat] = (categoriasMap[cat] || 0) + 1;
        });

        const categorias = Object.entries(categoriasMap)
            .map(([categoria, total]) => ({ categoria, total }))
            .sort((a, b) => b.total - a.total);

        const usuarios = usuariosBase.map((u) => {
            const deUsuario = ofertasOrdenadas.filter((o) =>
                String(o.negocio_nombre || '').toLowerCase() === String(u.negocio || '').toLowerCase() ||
                Number(o.usuario_id) === Number(u.id)
            );
            return {
                ...u,
                ofertas_publicadas: deUsuario.length,
                ofertas_reportadas: deUsuario.filter((o) => o.estado === 'reportada').length,
            };
        });

        const now = Date.now();
        this.datos = {
            metricas: {
                total_negocios: usuarios.length,
                negocios_activos: usuarios.filter((u) => u.estado === 'activo').length,
                negocios_suspendidos: usuarios.filter((u) => u.estado === 'suspendido').length,
                ofertas_activas: ofertasOrdenadas.filter((o) =>
                    o.estado === 'activa' && Number(o.unidades_disponibles) > 0 && Number(o.expira_ts || now + 1000) > now
                ).length,
                ofertas_reportadas: ofertasOrdenadas.filter((o) => o.estado === 'reportada').length,
                ofertas_retiradas: ofertasOrdenadas.filter((o) => o.estado === 'retirada').length,
                ofertas_totales: ofertasOrdenadas.length,
                categorias,
            },
            ofertas: ofertasOrdenadas,
            usuarios,
            auditoria,
        };
    }

    registrarAuditoriaLocal(accion, entidad, entidadId, detalle) {
        const lista = this.cargarAuditoriaLocal();
        lista.unshift({
            id: Date.now(),
            admin_id: 2,
            admin_nombre: 'Administración Costia',
            accion,
            entidad,
            entidad_id: entidadId,
            detalle,
            created_at: new Date().toISOString(),
        });
        localStorage.setItem(AdminPanelController.CLAVE_AUDITORIA, JSON.stringify(lista.slice(0, 25)));
    }

    vincularEventos() {
        const tabs = Array.from(document.querySelectorAll('[data-admin-tab]'));
        tabs.forEach((tab, idx) => {
            tab.addEventListener('click', () => {
                this.cambiarTab(tab.dataset.adminTab);
            });

            tab.addEventListener('keydown', (e) => {
                let destinoIdx = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    destinoIdx = (idx + 1) % tabs.length;
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    destinoIdx = (idx - 1 + tabs.length) % tabs.length;
                } else if (e.key === 'Home') {
                    destinoIdx = 0;
                } else if (e.key === 'End') {
                    destinoIdx = tabs.length - 1;
                }
                if (destinoIdx !== null) {
                    e.preventDefault();
                    const siguiente = tabs[destinoIdx];
                    siguiente.focus();
                    this.cambiarTab(siguiente.dataset.adminTab);
                }
            });
        });

        document.getElementById('btn-admin-refrescar')?.addEventListener('click', async () => {
            if (this.modoBackend) {
                const resBackend = await this.cargarDesdeBackend();
                if (resBackend.denegado) {
                    this.mostrarAccesoDenegado();
                    return;
                }
                if (!resBackend.ok) {
                    Store?.toast(resBackend.mensaje || 'No se pudo actualizar el panel.', 'error');
                    return;
                }
            } else {
                this.cargarDesdeLocal();
            }
            this.renderizarTodo();
            if (typeof Store !== 'undefined') Store.toast('Panel de moderación actualizado.', 'info');
        });

        document.getElementById('admin-buscar-oferta')?.addEventListener('input', (e) => {
            this.busquedaOferta = String(e.target.value || '').trim().toLowerCase();
            this.renderizarOfertas();
        });

        document.getElementById('admin-filtros-ofertas')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.filtro-pill');
            if (!btn) return;
            document.querySelectorAll('#admin-filtros-ofertas .filtro-pill').forEach((p) => p.classList.remove('activo'));
            btn.classList.add('activo');
            this.filtroEstadoOferta = btn.dataset.estadoOferta || 'reportada';
            this.renderizarOfertas();
        });

        document.getElementById('admin-buscar-usuario')?.addEventListener('input', (e) => {
            this.busquedaUsuario = String(e.target.value || '').trim().toLowerCase();
            this.renderizarUsuarios();
        });

        document.getElementById('admin-filtros-usuarios')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.filtro-pill');
            if (!btn) return;
            document.querySelectorAll('#admin-filtros-usuarios .filtro-pill').forEach((p) => p.classList.remove('activo'));
            btn.classList.add('activo');
            this.filtroEstadoUsuario = btn.dataset.estadoUsuario || 'todos';
            this.renderizarUsuarios();
        });

        document.getElementById('admin-ofertas-lista')?.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-admin-oferta-accion]');
            if (!btn) return;
            const id = Number(btn.dataset.ofertaId);
            const accion = btn.dataset.adminOfertaAccion;
            if (!id) return;

            if (accion === 'reactivar') {
                await this.reactivarOferta(id);
            } else if (accion === 'retirar') {
                await this.retirarOferta(id);
            }
        });

        document.getElementById('admin-usuarios-tbody')?.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-admin-usuario-accion]');
            if (!btn) return;
            const id = Number(btn.dataset.usuarioId);
            const nuevoEstado = btn.dataset.adminUsuarioAccion;
            if (!id || !nuevoEstado) return;
            await this.cambiarEstadoUsuario(id, nuevoEstado);
        });
    }

    cambiarTab(nombreTab) {
        if (!nombreTab) return;
        this.tabActiva = nombreTab;
        document.querySelectorAll('[data-admin-tab]').forEach((tab) => {
            const activa = tab.dataset.adminTab === nombreTab;
            tab.classList.toggle('activo', activa);
            tab.setAttribute('aria-selected', activa ? 'true' : 'false');
            tab.setAttribute('tabindex', activa ? '0' : '-1');
        });
        document.getElementById('panel-admin-ofertas').hidden   = nombreTab !== 'ofertas';
        document.getElementById('panel-admin-usuarios').hidden  = nombreTab !== 'usuarios';
        document.getElementById('panel-admin-auditoria').hidden = nombreTab !== 'auditoria';
    }

    _headersPostAdmin() {
        const headers = { 'Content-Type': 'application/json' };
        if (typeof Store !== 'undefined' && Store.csrfToken) {
            headers['X-CSRF-Token'] = Store.csrfToken;
        }
        return headers;
    }

    async reactivarOferta(ofertaId) {
        if (this.modoBackend) {
            try {
                const res = await fetch('../backend/api/admin.php', {
                    method: 'POST',
                    headers: this._headersPostAdmin(),
                    body: JSON.stringify({ accion: 'reactivar_oferta', oferta_id: ofertaId }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || data.status !== 'success') {
                    Store?.toast(data.mensaje || `No se pudo reactivar la oferta (HTTP ${res.status}).`, 'error');
                    return;
                }
                const resSync = await this.cargarDesdeBackend();
                if (!resSync.ok) {
                    Store?.toast(resSync.mensaje || 'Oferta reactivada, pero falló al refrescar la vista.', 'info');
                    return;
                }
                this.renderizarTodo();
                Store?.toast(data.mensaje || 'Oferta reactivada.', 'exito');
                return;
            } catch (err) {
                console.error('Error en reactivarOferta:', err);
                Store?.toast('Error de conexión al reactivar la oferta.', 'error');
                return;
            }
        }

        const ofertas = this.cargarOfertasLocal();
        const idx = ofertas.findIndex((o) => Number(o.id) === ofertaId);
        if (idx === -1) return;
        ofertas[idx].estado = 'activa';
        ofertas[idx].motivo_reporte = null;
        localStorage.setItem(AdminPanelController.CLAVE_OFERTAS, JSON.stringify(ofertas));
        this.registrarAuditoriaLocal(
            'reactivar_oferta',
            'oferta',
            ofertaId,
            `Reactivada: ${ofertas[idx].producto_nombre} (${ofertas[idx].negocio_nombre})`
        );
        this.cargarDesdeLocal();
        this.renderizarTodo();
        Store?.toast('Oferta reactivada y visible nuevamente en la vitrina.', 'exito');
    }

    async retirarOferta(ofertaId) {
        const oferta = this.datos.ofertas.find((o) => Number(o.id) === ofertaId);
        if (!oferta) return;

        if (typeof Store !== 'undefined' && typeof Store.confirmar === 'function') {
            const ok = await Store.confirmar({
                badge: 'Moderación de vitrina',
                titulo: '¿Retirar esta publicación definitivamente?',
                subtitulo: `${oferta.producto_nombre} (${oferta.negocio_nombre}) dejará de mostrarse en la vitrina pública.`,
                btnConfirmarTexto: 'Sí, retirar oferta',
                btnCancelarTexto: 'Cancelar',
                tipo: 'peligro',
            });
            if (!ok) return;
        }

        if (this.modoBackend) {
            try {
                const res = await fetch('../backend/api/admin.php', {
                    method: 'POST',
                    headers: this._headersPostAdmin(),
                    body: JSON.stringify({ accion: 'retirar_oferta', oferta_id: ofertaId }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || data.status !== 'success') {
                    Store?.toast(data.mensaje || `No se pudo retirar la oferta (HTTP ${res.status}).`, 'error');
                    return;
                }
                const resSync = await this.cargarDesdeBackend();
                if (!resSync.ok) {
                    Store?.toast(resSync.mensaje || 'Oferta retirada, pero falló al refrescar la vista.', 'info');
                    return;
                }
                this.renderizarTodo();
                Store?.toast(data.mensaje || 'Oferta retirada.', 'info');
                return;
            } catch (err) {
                console.error('Error en retirarOferta:', err);
                Store?.toast('Error de conexión al retirar la oferta.', 'error');
                return;
            }
        }

        const ofertas = this.cargarOfertasLocal();
        const idx = ofertas.findIndex((o) => Number(o.id) === ofertaId);
        if (idx === -1) return;
        ofertas[idx].estado = 'retirada';
        localStorage.setItem(AdminPanelController.CLAVE_OFERTAS, JSON.stringify(ofertas));
        this.registrarAuditoriaLocal(
            'retirar_oferta',
            'oferta',
            ofertaId,
            `Retirada por moderación: ${ofertas[idx].producto_nombre} (${ofertas[idx].negocio_nombre})`
        );
        this.cargarDesdeLocal();
        this.renderizarTodo();
        Store?.toast('Oferta retirada definitivamente de la vitrina.', 'info');
    }

    async cambiarEstadoUsuario(usuarioId, nuevoEstado) {
        const usuario = this.datos.usuarios.find((u) => Number(u.id) === usuarioId);
        if (!usuario) return;

        const esSuspension = nuevoEstado === 'suspendido';
        if (typeof Store !== 'undefined' && typeof Store.confirmar === 'function') {
            const ok = await Store.confirmar({
                badge: 'Gestión de cuentas',
                titulo: esSuspension
                    ? `¿Suspender la cuenta "${usuario.negocio}"?`
                    : `¿Reactivar la cuenta "${usuario.negocio}"?`,
                subtitulo: esSuspension
                    ? 'El negocio no podrá iniciar sesión ni publicar nuevas ofertas en la vitrina, y sus ofertas activas serán retiradas.'
                    : 'El negocio recuperará el acceso completo a su cuenta y a la vitrina.',
                btnConfirmarTexto: esSuspension ? 'Sí, suspender cuenta' : 'Reactivar cuenta',
                btnCancelarTexto: 'Cancelar',
                tipo: esSuspension ? 'peligro' : 'alerta',
            });
            if (!ok) return;
        }

        if (this.modoBackend) {
            try {
                const res = await fetch('../backend/api/admin.php', {
                    method: 'POST',
                    headers: this._headersPostAdmin(),
                    body: JSON.stringify({
                        accion: 'cambiar_estado_usuario',
                        usuario_id: usuarioId,
                        estado: nuevoEstado,
                    }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || data.status !== 'success') {
                    Store?.toast(data.mensaje || `No se pudo actualizar la cuenta (HTTP ${res.status}).`, 'error');
                    return;
                }
                const resSync = await this.cargarDesdeBackend();
                if (!resSync.ok) {
                    Store?.toast(resSync.mensaje || 'Estado actualizado, pero falló al refrescar la tabla.', 'info');
                    return;
                }
                this.renderizarTodo();
                Store?.toast(data.mensaje || 'Estado de cuenta actualizado.', 'exito');
                return;
            } catch (err) {
                console.error('Error en cambiarEstadoUsuario:', err);
                Store?.toast('Error de conexión al actualizar la cuenta.', 'error');
                return;
            }
        }

        const usuarios = this.sembrarUsuariosDemoSiVacio();
        const idx = usuarios.findIndex((u) => Number(u.id) === usuarioId);
        if (idx === -1) return;
        usuarios[idx].estado = nuevoEstado;
        localStorage.setItem(AdminPanelController.CLAVE_USUARIOS, JSON.stringify(usuarios));

        if (esSuspension) {
            const ofertas = this.cargarOfertasLocal().map((o) => {
                const coincide = String(o.negocio_nombre || '').toLowerCase() === String(usuario.negocio || '').toLowerCase() ||
                    Number(o.usuario_id) === usuarioId;
                return coincide && o.estado === 'activa' ? { ...o, estado: 'retirada' } : o;
            });
            localStorage.setItem(AdminPanelController.CLAVE_OFERTAS, JSON.stringify(ofertas));
        }

        this.registrarAuditoriaLocal(
            esSuspension ? 'suspender_usuario' : 'activar_usuario',
            'usuario',
            usuarioId,
            `${esSuspension ? 'Suspendida' : 'Reactivada'} cuenta: ${usuario.negocio} (${usuario.email})`
        );
        this.cargarDesdeLocal();
        this.renderizarTodo();
        Store?.toast(
            esSuspension ? 'Cuenta suspendida y ofertas activas retiradas.' : 'Cuenta reactivada correctamente.',
            esSuspension ? 'info' : 'exito'
        );
    }

    renderizarTodo() {
        this.renderizarKPIs();
        this.renderizarOfertas();
        this.renderizarUsuarios();
        this.renderizarMetricasYAuditoria();
    }

    renderizarKPIs() {
        const m = this.datos.metricas || {};
        const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };

        const reportes = Number(m.ofertas_reportadas || 0);
        setTxt('kpi-admin-reportes', reportes);
        setTxt('kpi-admin-activas', Number(m.ofertas_activas || 0));
        setTxt('kpi-admin-negocios', Number(m.total_negocios || 0));
        setTxt('kpi-admin-auditoria', this.datos.auditoria.length);

        const badgeTab = document.getElementById('badge-tab-reportes');
        if (badgeTab) {
            badgeTab.textContent = String(reportes);
            badgeTab.hidden = reportes <= 0;
        }
    }

    renderizarOfertas() {
        const cont = document.getElementById('admin-ofertas-lista');
        if (!cont) return;

        const filtradas = this.datos.ofertas.filter((o) => {
            if (this.filtroEstadoOferta !== 'todas' && o.estado !== this.filtroEstadoOferta) {
                return false;
            }
            if (this.busquedaOferta) {
                const texto = `${o.producto_nombre || ''} ${o.negocio_nombre || ''} ${o.motivo_reporte || ''} ${o.municipio || ''}`.toLowerCase();
                if (!texto.includes(this.busquedaOferta)) return false;
            }
            return true;
        });

        if (!filtradas.length) {
            cont.innerHTML = `
                <div class="admin-empty-state">
                    No hay publicaciones en estado <strong>${Store.escapeHtml(this.filtroEstadoOferta)}</strong> que coincidan con tu filtro actual.
                </div>
            `;
            return;
        }

        cont.innerHTML = filtradas.map((o) => {
            const esc = (v) => (typeof Store !== 'undefined' ? Store.escapeHtml(v) : String(v || ''));
            const cat = AdminPanelController.CATEGORIAS_LABEL[o.categoria] || o.categoria || 'Panadería';
            const img = o.imagen_url || '../assets/img/ofertas/pan-artesanal.png';
            const precioReg = typeof Store !== 'undefined' ? Store.fmt(o.precio_regular) : `$${o.precio_regular}`;
            const precioOf = typeof Store !== 'undefined' ? Store.fmt(o.precio_oferta) : `$${o.precio_oferta}`;
            const esReportada = o.estado === 'reportada';

            const btnReactivar = o.estado !== 'activa'
                ? `<button type="button" class="btn-primario btn-sm" data-admin-oferta-accion="reactivar" data-oferta-id="${Number(o.id)}">Reactivar en vitrina</button>`
                : '';
            const btnRetirar = o.estado !== 'retirada'
                ? `<button type="button" class="admin-btn-peligro" data-admin-oferta-accion="retirar" data-oferta-id="${Number(o.id)}">Retirar oferta</button>`
                : '';

            return `
                <article class="admin-oferta-card${esReportada ? ' admin-oferta-card--reportada' : ''}" data-oferta-id="${Number(o.id)}">
                    <div class="admin-oferta-thumb">
                        <img src="${esc(img)}" alt="${esc(o.producto_nombre)}">
                    </div>
                    <div class="admin-oferta-body">
                        <div class="admin-oferta-head">
                            <h3>${esc(o.producto_nombre)}</h3>
                            <span class="admin-estado-pill admin-estado-pill--${esc(o.estado)}">${esc(o.estado)}</span>
                        </div>
                        <div class="admin-oferta-meta">
                            <span><strong>${esc(o.negocio_nombre)}</strong></span>
                            <span>${esc(cat)}</span>
                            <span>Oferta ${esc(precioOf)} (antes ${esc(precioReg)})</span>
                            <span>${esc(o.municipio || 'Colombia')}</span>
                        </div>
                        ${o.motivo_reporte ? `<div class="admin-oferta-motivo"><strong>Motivo del reporte:</strong> ${esc(o.motivo_reporte)}</div>` : ''}
                    </div>
                    <div class="admin-oferta-acciones">
                        ${btnReactivar}
                        ${btnRetirar}
                    </div>
                </article>
            `;
        }).join('');
    }

    renderizarUsuarios() {
        const tbody = document.getElementById('admin-usuarios-tbody');
        if (!tbody) return;

        const filtrados = this.datos.usuarios.filter((u) => {
            if (this.filtroEstadoUsuario !== 'todos' && u.estado !== this.filtroEstadoUsuario) {
                return false;
            }
            if (this.busquedaUsuario) {
                const texto = `${u.negocio || ''} ${u.email || ''}`.toLowerCase();
                if (!texto.includes(this.busquedaUsuario)) return false;
            }
            return true;
        });

        if (!filtrados.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="admin-empty-state">No hay negocios registrados para el filtro seleccionado.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = filtrados.map((u) => {
            const esc = (v) => (typeof Store !== 'undefined' ? Store.escapeHtml(v) : String(v || ''));
            const esSuspendido = u.estado === 'suspendido';
            const btnHtml = esSuspendido
                ? `<button type="button" class="btn-primario btn-sm" data-admin-usuario-accion="activo" data-usuario-id="${Number(u.id)}">Reactivar</button>`
                : `<button type="button" class="admin-btn-peligro" data-admin-usuario-accion="suspendido" data-usuario-id="${Number(u.id)}">Suspender</button>`;

            return `
                <tr data-usuario-id="${Number(u.id)}">
                    <td><span class="admin-usuario-negocio">${esc(u.negocio)}</span></td>
                    <td><span class="admin-usuario-email">${esc(u.email)}</span></td>
                    <td class="tabular-nums">${Number(u.ofertas_publicadas || 0)}</td>
                    <td class="tabular-nums">${Number(u.ofertas_reportadas || 0)}</td>
                    <td><span class="admin-estado-pill admin-estado-pill--${esc(u.estado)}">${esc(u.estado)}</span></td>
                    <td class="admin-usuario-acciones">${btnHtml}</td>
                </tr>
            `;
        }).join('');
    }

    renderizarMetricasYAuditoria() {
        const contCat = document.getElementById('admin-categorias-bars');
        const contAud = document.getElementById('admin-auditoria-lista');
        const esc = (v) => (typeof Store !== 'undefined' ? Store.escapeHtml(v) : String(v || ''));

        if (contCat) {
            const cats = this.datos.metricas?.categorias || [];
            if (!cats.length) {
                contCat.innerHTML = `<div class="admin-empty-state">Aún no hay publicaciones registradas en la vitrina.</div>`;
            } else {
                const maxTotal = Math.max(1, ...cats.map((c) => Number(c.total || 0)));
                contCat.innerHTML = cats.map((c) => {
                    const label = AdminPanelController.CATEGORIAS_LABEL[c.categoria] || c.categoria;
                    const pct = Math.round((Number(c.total || 0) / maxTotal) * 100);
                    return `
                        <div class="admin-cat-row">
                            <div class="admin-cat-row__top">
                                <span>${esc(label)}</span>
                                <span class="tabular-nums">${Number(c.total || 0)} ofertas</span>
                            </div>
                            <div class="admin-cat-row__track">
                                <div class="admin-cat-row__fill" style="width: ${pct}%;"></div>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }

        if (contAud) {
            const aud = this.datos.auditoria || [];
            if (!aud.length) {
                contAud.innerHTML = `<li class="admin-empty-state">Aún no se han registrado acciones de moderación.</li>`;
            } else {
                contAud.innerHTML = aud.map((a) => {
                    const label = AdminPanelController.ACCIONES_LABEL[a.accion] || a.accion;
                    const fecha = a.created_at ? new Date(a.created_at).toLocaleString('es-CO') : '';
                    return `
                        <li class="admin-auditoria-item">
                            <div class="admin-auditoria-item__top">
                                <span class="admin-auditoria-item__accion">${esc(label)}</span>
                                <span class="admin-auditoria-item__fecha">${esc(fecha)}</span>
                            </div>
                            <p class="admin-auditoria-item__detalle">${esc(a.detalle)} · por ${esc(a.admin_nombre || 'Admin')}</p>
                        </li>
                    `;
                }).join('');
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.adminPanel = new AdminPanelController();
    window.adminPanel.iniciar();
});
