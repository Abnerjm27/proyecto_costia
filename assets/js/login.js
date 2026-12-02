/**
 * login.js
 * Manejo del inicio de sesión y comunicación con el backend
 */

document.addEventListener('DOMContentLoaded', () => {
    const formLogin = document.getElementById('form-login');
    const errorBanner = document.getElementById('auth-error-banner');
    if (!formLogin) return;

    function mostrarErrorAuth(msg) {
        if (!errorBanner) return;
        errorBanner.textContent = msg;
        errorBanner.hidden = false;
    }

    function ocultarErrorAuth() {
        if (!errorBanner) return;
        errorBanner.textContent = '';
        errorBanner.hidden = true;
    }

    formLogin.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('input', ocultarErrorAuth);
    });

    const linkDemo = document.querySelector('.auth-demo a');
    if (linkDemo) {
        linkDemo.addEventListener('click', async (e) => {
            e.preventDefault();
            try { await fetch('../backend/auth/logout.php', { method: 'POST' }); } catch (_) {}
            try {
                localStorage.removeItem('costia_demo_rol');
                if (localStorage.getItem('costia_negocio') === 'Administración Costia') {
                    localStorage.removeItem('costia_negocio');
                }
            } catch (_) {}
            window.location.href = linkDemo.getAttribute('href') || 'productos.html';
        });
    }

    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();
        ocultarErrorAuth();

        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const formData = new FormData(form);

        btn.disabled = true;
        btn.textContent = 'Iniciando sesión...';

        try {
            const res = await fetch('../backend/auth/login.php', {
                method: 'POST',
                body: formData
            });
            const data = await res.json().catch(() => ({}));

            if (res.ok && data.status === 'success') {
                localStorage.removeItem('costia_insumos');
                localStorage.removeItem('costia_productos');
                localStorage.removeItem('costia_config_gastos');
                const esAdmin = data.usuario && data.usuario.rol === 'admin';
                if (esAdmin) {
                    localStorage.setItem('costia_demo_rol', 'admin');
                } else {
                    localStorage.removeItem('costia_demo_rol');
                }
                if (!esAdmin && data.usuario && data.usuario.negocio && window.Store) {
                    Store.guardarNegocio(data.usuario.negocio, { sincronizar: false });
                }
                if (window.Store) {
                    Store.toastDiferido(`¡Bienvenido de vuelta, ${data.usuario.negocio}!`);
                }
                window.location.href = esAdmin ? 'admin.html' : 'dashboard.html';
            } else if (res.status >= 500) {
                // Solo si el servidor/BD no está disponible (500/503) permitir fallback local
                const email = String(formData.get('email') || '').trim();
                const password = String(formData.get('password') || '').trim();
                if (email === 'admin@costia.com' && password === 'admin123') {
                    localStorage.setItem('costia_demo_rol', 'admin');
                    if (window.Store) {
                        Store.toastDiferido('¡Bienvenido al Panel de Moderación (Modo Local)!');
                    }
                    window.location.href = 'admin.html';
                    return;
                }
                if (email === 'demo@costia.com' && password === 'admin123') {
                    try { await fetch('../backend/auth/logout.php', { method: 'POST' }); } catch (_) {}
                    localStorage.removeItem('costia_demo_rol');
                    localStorage.removeItem('costia_config_gastos');
                    if (window.Store) {
                        Store.guardarNegocio('Panadería El Roble (Demo)', { sincronizar: false });
                        Store.toastDiferido('¡Bienvenido de vuelta, Panadería El Roble (Modo Local)!');
                    }
                    window.location.href = 'dashboard.html';
                    return;
                }
                mostrarErrorAuth(data.mensaje || 'Error temporal en el servidor local. Intenta de nuevo.');
            } else {
                // 400 / 401 / 403 (suspendida) / 429 (rate limit): respetar siempre la decisión del backend
                mostrarErrorAuth(data.mensaje || 'Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.');
            }
        } catch (err) {
            console.warn('Sin conexión con login.php:', err);
            const email = String(formData.get('email') || '').trim();
            const password = String(formData.get('password') || '').trim();
            if (email === 'admin@costia.com' && password === 'admin123') {
                localStorage.setItem('costia_demo_rol', 'admin');
                if (window.Store) {
                    Store.toastDiferido('¡Bienvenido al Panel de Moderación (Modo Local)!');
                }
                window.location.href = 'admin.html';
                return;
            }
            if (email === 'demo@costia.com' && password === 'admin123') {
                localStorage.removeItem('costia_demo_rol');
                localStorage.removeItem('costia_config_gastos');
                if (window.Store) {
                    Store.guardarNegocio('Panadería El Roble (Demo)', { sincronizar: false });
                    Store.toastDiferido('¡Bienvenido de vuelta, Panadería El Roble (Modo Local)!');
                }
                window.location.href = 'dashboard.html';
                return;
            }
            mostrarErrorAuth('No se pudo conectar con el servidor local. Asegúrate de tener XAMPP con Apache y MySQL encendidos.');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Iniciar sesión';
        }
    });
});
