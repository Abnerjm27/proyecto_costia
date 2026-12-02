/**
 * CONFIGURACION.JS — Controlador Maestro–Detalle de Mi Negocio (Costia)
 * Administra navegación por secciones, identidad, gastos fijos, nómina,
 * políticas de precios, seguridad y portabilidad de datos.
 */

const SECCIONES_HASH = {
    perfil: 'perfil',
    costos: 'costos',
    'costos-fijos': 'costos',
    'seccion-gastos-fijos': 'costos',
    precios: 'precios',
    'seccion-precios': 'precios',
    seguridad: 'seguridad',
    'seccion-seguridad-cuenta': 'seguridad',
    datos: 'datos',
    respaldo: 'datos',
};

const INPUTS_PARAMETROS = [
    'cfg-negocio-nombre',
    'cfg-select-categoria',
    'cfg-input-arriendo',
    'cfg-input-recibos',
    'cfg-input-trabajadores',
    'cfg-input-salario',
    'cfg-input-lotes-mes',
    'cfg-select-margen-default',
    'cfg-select-multi-default',
    'cfg-input-delivery-pct',
    'cfg-check-impoconsumo',
];

class ConfiguracionController {
    constructor() {
        this.seccionActiva = 'perfil';
        this.hayCambiosSinGuardar = false;
        this.init();
    }

    init() {
        this.cargarDatos();
        this.enlazarEventos();
        this.recalcularEnVivo();
        this.marcarCambiosSinGuardar(false);

        if (window.Store && typeof window.Store.alActualizar === 'function') {
            window.Store.alActualizar(() => {
                if (!this.hayCambiosSinGuardar) {
                    this.cargarDatos();
                    this.recalcularEnVivo();
                }
            });
        }

        const hashLimpio = String(window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
        const tieneHashExplicito = Boolean(hashLimpio && SECCIONES_HASH[hashLimpio]);
        const seccionInicial = tieneHashExplicito ? SECCIONES_HASH[hashLimpio] : 'perfil';
        this.activarSeccion(seccionInicial, {
            actualizarHash: false,
            entrarDetalleMovil: tieneHashExplicito,
            moverFocoMovil: false,
        });
    }

    esMovil() {
        return window.matchMedia('(max-width: 859px)').matches;
    }

    resolverSeccionDesdeHash(hashTexto) {
        const limpio = String(hashTexto || '').replace(/^#/, '').trim().toLowerCase();
        return SECCIONES_HASH[limpio] || 'perfil';
    }

    activarSeccion(clave, opciones = { actualizarHash: true, entrarDetalleMovil: true, moverFocoMovil: true }) {
        const destino = SECCIONES_HASH[String(clave || '').toLowerCase()] || 'perfil';
        this.seccionActiva = destino;

        document.querySelectorAll('[data-config-section]').forEach((btn) => {
            const esActiva = btn.dataset.configSection === destino;
            btn.classList.toggle('activo', esActiva);
            btn.setAttribute('aria-selected', esActiva ? 'true' : 'false');
            btn.setAttribute('tabindex', esActiva ? '0' : '-1');
        });

        document.querySelectorAll('[data-config-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.configPanel !== destino;
        });

        const shell = document.getElementById('config-shell');
        if (shell) {
            const mostrarDetalleMovil = opciones.entrarDetalleMovil !== false;
            shell.classList.toggle('config-shell--movil-detalle', mostrarDetalleMovil);
            if (mostrarDetalleMovil && this.esMovil()) {
                if (opciones.actualizarHash !== false) {
                    window.scrollTo({ top: 0, behavior: 'auto' });
                }
                if (opciones.moverFocoMovil !== false) {
                    requestAnimationFrame(() => {
                        document.getElementById('btn-cfg-movil-volver')?.focus();
                    });
                }
            }
        }

        if (opciones.actualizarHash !== false && window.history?.replaceState) {
            const nuevoHash = `#${destino}`;
            if (window.location.hash !== nuevoHash) {
                window.history.replaceState(null, '', nuevoHash);
            }
        }
    }

    volverAlMenuMovil() {
        const shell = document.getElementById('config-shell');
        if (shell) {
            shell.classList.remove('config-shell--movil-detalle');
        }
        if (window.location.hash && window.history?.replaceState) {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        }
        if (this.esMovil()) {
            window.scrollTo({ top: 0, behavior: 'auto' });
            requestAnimationFrame(() => {
                document.querySelector(`[data-config-section="${this.seccionActiva}"]`)?.focus();
            });
        }
    }

    marcarCambiosSinGuardar(sucio) {
        this.hayCambiosSinGuardar = Boolean(sucio);
        const badge = document.getElementById('cfg-unsaved-badge');
        if (badge) {
            badge.hidden = !this.hayCambiosSinGuardar;
        }
    }

    cargarDatos() {
        const store = window.Store;
        if (!store) return;

        // 1. Identidad
        const nombreNegocio = store.cargarNegocio ? store.cargarNegocio() : 'Mi Negocio';
        const inputNombre = document.getElementById('cfg-negocio-nombre');
        if (inputNombre) inputNombre.value = nombreNegocio;

        // 2. Gastos Fijos y Nómina
        const cfg = typeof store.obtenerConfigGastos === 'function' ? store.obtenerConfigGastos() : {};

        const esCasa = cfg.tipoUbicacion === 'casa' || cfg.arriendoMensual === 0;
        const radCasa = document.getElementById('cfg-radio-casa');
        const radLocal = document.getElementById('cfg-radio-local');
        if (esCasa && radCasa) {
            radCasa.checked = true;
            this.actualizarModoEspacio(true);
        } else if (radLocal) {
            radLocal.checked = true;
            this.actualizarModoEspacio(false);
        }

        const inpArriendo = document.getElementById('cfg-input-arriendo');
        if (inpArriendo) inpArriendo.value = cfg.arriendoMensual !== null && cfg.arriendoMensual !== undefined ? cfg.arriendoMensual : (esCasa ? 0 : 1200000);

        const inpRecibos = document.getElementById('cfg-input-recibos');
        if (inpRecibos) inpRecibos.value = cfg.recibosMensuales !== null && cfg.recibosMensuales !== undefined ? cfg.recibosMensuales : 180000;

        const inpTrab = document.getElementById('cfg-input-trabajadores');
        if (inpTrab) inpTrab.value = cfg.numTrabajadores !== undefined ? cfg.numTrabajadores : 1;

        const inpSalario = document.getElementById('cfg-input-salario');
        if (inpSalario) inpSalario.value = cfg.salarioTrabajador !== undefined ? cfg.salarioTrabajador : 1423500;

        const inpLotes = document.getElementById('cfg-input-lotes-mes');
        if (inpLotes) inpLotes.value = cfg.lotesMensualesEstimados || 100;

        const selCategoria = document.getElementById('cfg-select-categoria');
        if (selCategoria && cfg.categoriaNegocio) selCategoria.value = cfg.categoriaNegocio;

        const selMargen = document.getElementById('cfg-select-margen-default');
        if (selMargen && cfg.margenDefault) selMargen.value = String(cfg.margenDefault);

        const selMulti = document.getElementById('cfg-select-multi-default');
        if (selMulti && cfg.modeloComercial) selMulti.value = String(cfg.modeloComercial);

        const inpDelivery = document.getElementById('cfg-input-delivery-pct');
        if (inpDelivery) {
            const comPct = Number(cfg.comisionDeliveryPct);
            inpDelivery.value = (!isNaN(comPct) && comPct >= 0 && comPct <= 50) ? comPct : 25;
        }

        const chkImpo = document.getElementById('cfg-check-impoconsumo');
        if (chkImpo) {
            chkImpo.checked = cfg.incluirImpoconsumo === true;
        }

        this.sincronizarPresetsLotes();
    }

    sincronizarPresetsLotes() {
        const lotesActual = String(parseInt(document.getElementById('cfg-input-lotes-mes')?.value, 10) || 100);
        document.querySelectorAll('[data-lotes-preset]').forEach((btn) => {
            btn.classList.toggle('activo', btn.dataset.lotesPreset === lotesActual);
        });
    }

    actualizarModoEspacio(esCasa) {
        const wrapArriendo = document.getElementById('wrap-cfg-arriendo-field');
        const inpArriendo = document.getElementById('cfg-input-arriendo');
        const cardCasa = document.getElementById('card-radio-casa');
        const cardLocal = document.getElementById('card-radio-local');

        if (cardCasa && cardLocal) {
            cardCasa.classList.toggle('active', esCasa);
            cardLocal.classList.toggle('active', !esCasa);
        }

        if (wrapArriendo) {
            wrapArriendo.classList.toggle('config-field--deshabilitado', esCasa);
        }
        if (inpArriendo) {
            inpArriendo.disabled = esCasa;
            if (esCasa) {
                inpArriendo.value = 0;
            } else if (Number(inpArriendo.value) === 0) {
                inpArriendo.value = 1200000;
            }
        }
        this.recalcularEnVivo();
    }

    recalcularEnVivo() {
        const store = window.Store;
        const fmt = store && store.fmt ? store.fmt.bind(store) : ((v) => `$${v.toLocaleString('es-CO')}`);

        const radCasa = document.getElementById('cfg-radio-casa');
        const esCasa = radCasa ? radCasa.checked : false;

        const arriendo = esCasa ? 0 : Math.max(0, parseInt(document.getElementById('cfg-input-arriendo')?.value, 10) || 0);
        const recibos = Math.max(0, parseInt(document.getElementById('cfg-input-recibos')?.value, 10) || 0);
        const trab = Math.max(0, parseInt(document.getElementById('cfg-input-trabajadores')?.value, 10) || 0);
        const sal = Math.max(0, parseInt(document.getElementById('cfg-input-salario')?.value, 10) || 0);
        const lotes = Math.max(1, parseInt(document.getElementById('cfg-input-lotes-mes')?.value, 10) || 100);

        const nominaTotal = trab * sal;
        const fijosTotal = arriendo + recibos + nominaTotal;
        const cuotaMano = Math.round(nominaTotal / lotes);
        const cuotaTotal = Math.round(fijosTotal / lotes);

        const kpiNomina = document.getElementById('kpi-cfg-nomina-total');
        const kpiMano = document.getElementById('kpi-cfg-cuota-mano');
        const kpiTotal = document.getElementById('kpi-cfg-cuota-total');
        const kpiFijosMes = document.getElementById('kpi-cfg-fijos-mes');

        if (kpiNomina) kpiNomina.textContent = fmt(nominaTotal);
        if (kpiMano) kpiMano.textContent = `${fmt(cuotaMano)} / lote`;
        if (kpiTotal) kpiTotal.textContent = `${fmt(cuotaTotal)} / lote`;
        if (kpiFijosMes) kpiFijosMes.textContent = fmt(fijosTotal);
    }

    enlazarEventos() {
        // Navegación Maestro–Detalle (clic + teclado WAI-ARIA Tabs)
        const navItems = Array.from(document.querySelectorAll('[data-config-section]'));
        navItems.forEach((btn, idx) => {
            btn.addEventListener('click', () => {
                this.activarSeccion(btn.dataset.configSection);
            });

            btn.addEventListener('keydown', (e) => {
                let destinoIdx = null;
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    destinoIdx = (idx + 1) % navItems.length;
                } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    destinoIdx = (idx - 1 + navItems.length) % navItems.length;
                } else if (e.key === 'Home') {
                    destinoIdx = 0;
                } else if (e.key === 'End') {
                    destinoIdx = navItems.length - 1;
                }

                if (destinoIdx !== null) {
                    e.preventDefault();
                    const siguiente = navItems[destinoIdx];
                    siguiente.focus();
                    if (!this.esMovil()) {
                        this.activarSeccion(siguiente.dataset.configSection);
                    }
                }
            });
        });

        document.getElementById('btn-cfg-movil-volver')?.addEventListener('click', () => {
            this.volverAlMenuMovil();
        });

        window.addEventListener('hashchange', () => {
            const hashLimpio = String(window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
            if (!hashLimpio) {
                if (this.esMovil()) this.volverAlMenuMovil();
                return;
            }
            const seccion = this.resolverSeccionDesdeHash(window.location.hash);
            this.activarSeccion(seccion, { actualizarHash: false, entrarDetalleMovil: true });
        });

        // Radios de espacio
        document.getElementById('cfg-radio-casa')?.addEventListener('change', () => {
            this.actualizarModoEspacio(true);
            this.marcarCambiosSinGuardar(true);
        });
        document.getElementById('cfg-radio-local')?.addEventListener('change', () => {
            this.actualizarModoEspacio(false);
            this.marcarCambiosSinGuardar(true);
        });

        // Inputs de parámetros (reactividad + indicador de cambios sin guardar)
        const idsRecalculo = new Set([
            'cfg-input-arriendo',
            'cfg-input-recibos',
            'cfg-input-trabajadores',
            'cfg-input-salario',
            'cfg-input-lotes-mes',
        ]);

        INPUTS_PARAMETROS.forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;

            const manejarCambio = () => {
                this.marcarCambiosSinGuardar(true);
                if (idsRecalculo.has(id)) {
                    this.recalcularEnVivo();
                }
                if (id === 'cfg-input-lotes-mes') {
                    this.sincronizarPresetsLotes();
                }
            };

            el.addEventListener('input', manejarCambio);
            el.addEventListener('change', manejarCambio);
        });

        // Presets rápidos de lotes al mes
        document.querySelectorAll('[data-lotes-preset]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const val = parseInt(btn.dataset.lotesPreset, 10) || 100;
                const inpLotes = document.getElementById('cfg-input-lotes-mes');
                if (inpLotes) inpLotes.value = val;
                this.recalcularEnVivo();
                this.sincronizarPresetsLotes();
                this.marcarCambiosSinGuardar(true);
            });
        });

        // Guardar cambios
        document.getElementById('btn-guardar-todo-config')?.addEventListener('click', () => this.guardarConfiguracion());

        // Descargar copia de seguridad JSON
        document.getElementById('btn-cfg-descargar-json')?.addEventListener('click', () => {
            if (window.Store && typeof window.Store.descargarCopiaSeguridadJSON === 'function') {
                window.Store.descargarCopiaSeguridadJSON();
            }
        });

        // Importar copia de seguridad JSON
        const btnImportar = document.getElementById('btn-cfg-importar-json');
        const inputImportar = document.getElementById('input-cfg-importar-json');
        btnImportar?.addEventListener('click', () => {
            inputImportar?.click();
        });
        inputImportar?.addEventListener('change', async (e) => {
            const archivo = e.target.files?.[0];
            e.target.value = '';
            if (!archivo || !window.Store) return;

            try {
                const texto = await archivo.text();
                const ok = typeof window.Store.confirmar === 'function'
                    ? await window.Store.confirmar({
                        badge: 'Portabilidad de datos',
                        titulo: '¿Restaurar datos desde este respaldo JSON?',
                        subtitulo: `Archivo seleccionado: ${archivo.name}. Se actualizarán tus insumos, recetas y gastos fijos locales.`,
                        btnConfirmarTexto: 'Importar respaldo',
                        btnCancelarTexto: 'Cancelar',
                        tipo: 'alerta',
                    })
                    : true;

                if (!ok) return;

                const resultado = window.Store.importarCopiaSeguridadJSON(texto);
                if (resultado.ok) {
                    this.cargarDatos();
                    this.recalcularEnVivo();
                    this.marcarCambiosSinGuardar(false);
                    window.Store.toast(resultado.mensaje, 'exito');
                } else {
                    window.Store.toast(resultado.mensaje || 'Archivo JSON inválido.', 'error');
                }
            } catch (_) {
                window.Store.toast('No se pudo leer el archivo seleccionado.', 'error');
            }
        });

        // Cambio de contraseña
        document.getElementById('form-cambiar-password')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.procesarCambioPassword();
        });

        // Restaurar demo con advertencia bonita
        document.getElementById('btn-cfg-restaurar-demo')?.addEventListener('click', async () => {
            if (window.Store && typeof window.Store.confirmarRestauracionDemo === 'function') {
                await window.Store.confirmarRestauracionDemo();
            }
        });

        // Cerrar sesión
        document.getElementById('btn-cfg-cerrar-sesion')?.addEventListener('click', async () => {
            if (window.Store && typeof window.Store.confirmar === 'function') {
                const salir = await window.Store.confirmar({
                    titulo: '¿Deseas cerrar sesión?',
                    subtitulo: 'Regresarás a la pantalla de inicio de sesión de Costia.',
                    badge: 'Sesión',
                    btnConfirmarTexto: 'Cerrar sesión',
                    btnCancelarTexto: 'Permanecer aquí',
                    tipo: 'alerta',
                });
                if (salir && typeof window.Store.cerrarSesion === 'function') {
                    window.Store.cerrarSesion();
                }
            }
        });
    }

    async guardarConfiguracion() {
        const store = window.Store;
        if (!store) return;

        const inputNombre = document.getElementById('cfg-negocio-nombre');
        const nuevoNombre = inputNombre?.value.trim() || 'Mi Negocio';
        if (typeof store.guardarNegocio === 'function') {
            store.guardarNegocio(nuevoNombre, { sincronizar: false });
        }

        const radCasa = document.getElementById('cfg-radio-casa');
        const esCasa = radCasa ? radCasa.checked : false;

        const arriendo = esCasa ? 0 : Math.max(0, parseInt(document.getElementById('cfg-input-arriendo')?.value, 10) || 0);
        const recibos = Math.max(0, parseInt(document.getElementById('cfg-input-recibos')?.value, 10) || 0);
        const trab = Math.max(0, parseInt(document.getElementById('cfg-input-trabajadores')?.value, 10) || 0);
        const sal = Math.max(0, parseInt(document.getElementById('cfg-input-salario')?.value, 10) || 0);
        const lotes = Math.max(1, parseInt(document.getElementById('cfg-input-lotes-mes')?.value, 10) || 100);

        const categoria = document.getElementById('cfg-select-categoria')?.value || 'panaderia';
        const margenDef = document.getElementById('cfg-select-margen-default')?.value || '40';
        const multiDef = document.getElementById('cfg-select-multi-default')?.value || '2.5';
        const rawDelivery = parseFloat(document.getElementById('cfg-input-delivery-pct')?.value);
        const comisionDeliveryPct = (!isNaN(rawDelivery) && rawDelivery >= 0 && rawDelivery <= 50) ? rawDelivery : 25;
        const incluirImpoconsumo = document.getElementById('cfg-check-impoconsumo')?.checked === true;

        const payload = {
            tipoUbicacion: esCasa ? 'casa' : 'local',
            ubicacionDescripcion: esCasa ? 'Desde casa' : 'Local en arriendo',
            arriendoMensual: arriendo,
            recibosMensuales: recibos,
            numTrabajadores: trab,
            salarioTrabajador: sal,
            lotesMensualesEstimados: lotes,
            categoriaNegocio: categoria,
            margenDefault: margenDef,
            modeloComercial: multiDef,
            comisionDeliveryPct,
            incluirImpoconsumo,
        };

        if (typeof store.guardarConfigGastos === 'function') {
            store.guardarConfigGastos(payload, { sincronizar: false });
        }

        if (store.tieneSesion && store.usuario?.rol !== 'admin' && typeof store.sincronizarConfigServidor === 'function') {
            const btnGuardar = document.getElementById('btn-guardar-todo-config');
            if (btnGuardar) btnGuardar.disabled = true;
            const resSync = await store.sincronizarConfigServidor();
            if (btnGuardar) btnGuardar.disabled = false;
            if (!resSync.ok) {
                store.toast(resSync.mensaje || 'No se pudo guardar la configuración en el servidor.', 'error');
                this.recalcularEnVivo();
                return;
            }
        }

        this.marcarCambiosSinGuardar(false);
        store.toast(`Configuración guardada para "${nuevoNombre}". Cuotas y gastos actualizados.`);
        this.recalcularEnVivo();
    }

    async procesarCambioPassword() {
        const inputActual = document.getElementById('cfg-pwd-actual');
        const inputNueva = document.getElementById('cfg-pwd-nueva');
        const inputConfirmar = document.getElementById('cfg-pwd-confirmar');
        const feedback = document.getElementById('cfg-pwd-feedback');
        const btn = document.getElementById('btn-cfg-cambiar-password');

        const actual = (inputActual?.value || '').trim();
        const nueva = (inputNueva?.value || '').trim();
        const confirmar = (inputConfirmar?.value || '').trim();

        const mostrarFeedback = (mensaje, tipo) => {
            if (!feedback) return;
            feedback.textContent = mensaje;
            feedback.className = `cfg-pwd-feedback cfg-pwd-feedback--${tipo === 'ok' ? 'ok' : 'error'}`;
            feedback.hidden = false;
        };

        if (!actual || !nueva || !confirmar) {
            mostrarFeedback('Completa todos los campos de contraseña.', 'error');
            return;
        }
        if (nueva.length < 8) {
            mostrarFeedback('La nueva contraseña debe tener al menos 8 caracteres.', 'error');
            return;
        }
        if (nueva !== confirmar) {
            mostrarFeedback('La nueva contraseña y su confirmación no coinciden.', 'error');
            return;
        }
        if (nueva === actual) {
            mostrarFeedback('La nueva contraseña debe ser diferente a la actual.', 'error');
            return;
        }

        if (btn) btn.disabled = true;
        try {
            const headers = window.Store && typeof window.Store._headersJson === 'function'
                ? window.Store._headersJson()
                : { 'Content-Type': 'application/json' };
            const res = await fetch('../backend/api/cambiar-password.php', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    password_actual: actual,
                    password_nueva: nueva,
                    password_confirmar: confirmar,
                }),
            });
            const data = await res.json().catch(() => ({}));

            if (res.ok && data.status === 'success') {
                if (inputActual) inputActual.value = '';
                if (inputNueva) inputNueva.value = '';
                if (inputConfirmar) inputConfirmar.value = '';
                mostrarFeedback(data.mensaje || 'Contraseña actualizada correctamente.', 'ok');
                window.Store?.toast(data.mensaje || 'Contraseña actualizada.', 'exito');
            } else if (res.status === 401 && (!window.Store || !window.Store.tieneSesion)) {
                mostrarFeedback('Inicia sesión con tu cuenta registrada para actualizar la contraseña en el servidor.', 'error');
            } else {
                mostrarFeedback(data.mensaje || 'No se pudo actualizar la contraseña.', 'error');
            }
        } catch (_) {
            mostrarFeedback('Sin conexión al servidor local. Inicia Apache y MySQL para cambiar tu contraseña.', 'error');
        } finally {
            if (btn) btn.disabled = false;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.configuracionCtrl = new ConfiguracionController();
});
