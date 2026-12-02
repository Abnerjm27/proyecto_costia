const { test, expect } = require('@playwright/test');

test.describe('Costia — Panel Admin (Atelier Cálido), Seguridad e Importación JSON', () => {
  test('modo demo normal no tiene permisos de administrador ni muestra Moderación', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 850 });
    await page.goto('/paginas/dashboard.html');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('#link-sidebar-admin')).toHaveCount(0);

    await page.goto('/paginas/admin.html');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#admin-acceso-denegado')).toBeVisible();
    await expect(page.locator('#admin-workspace')).toBeHidden();
  });

  test('entrar al modo Demo desde login limpia residuos de Administración Costia', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 850 });
    await page.goto('/paginas/login.html');
    await page.evaluate(() => {
      localStorage.setItem('costia_demo_rol', 'admin');
      localStorage.setItem('costia_negocio', 'Administración Costia');
    });

    await page.click('.auth-demo a');
    await page.waitForURL('**/productos.html');
    await expect(page.locator('#link-sidebar-admin')).toHaveCount(0);

    await page.goto('/paginas/configuracion.html');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#cfg-negocio-nombre')).toHaveValue('Panadería El Roble');
  });

  test('carga el panel Admin con diseño Atelier, KPIs, tabs, modo oscuro y cero CSS en línea', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 850 });
    await page.addInitScript(() => localStorage.setItem('costia_demo_rol', 'admin'));
    await page.goto('/paginas/admin.html');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('.contenido__titulo')).toHaveText('Panel de Moderación');
    await expect(page.locator('#kpi-admin-reportes')).toBeVisible();
    await expect(page.locator('#kpi-admin-activas')).toBeVisible();
    await expect(page.locator('#kpi-admin-negocios')).toBeVisible();
    await expect(page.locator('#kpi-admin-auditoria')).toBeVisible();

    // Verificar 0 estilos en línea en el archivo HTML servido de admin.html
    const htmlResp = await page.request.get('/paginas/admin.html');
    const htmlText = await htmlResp.text();
    expect(htmlText).not.toMatch(/style=|<style/i);

    // Verificar cambio a pestaña Negocios y Cuentas y aviso de privacidad
    await page.locator('#tab-admin-usuarios').click();
    await expect(page.locator('#panel-admin-usuarios')).toBeVisible();
    await expect(page.locator('.admin-privacidad-callout')).toContainText('Secreto comercial protegido');

    // Verificar cambio a pestaña Métricas y Auditoría
    await page.locator('#tab-admin-auditoria').click();
    await expect(page.locator('#panel-admin-auditoria')).toBeVisible();

    // Verificar modo oscuro consistente en sidebar, Ledger Bar KPI, iconos y buscador
    const sidebar = page.locator('#terminal-sidebar');
    await expect(sidebar).toHaveCSS('background-color', 'rgb(253, 251, 247)');
    await page.locator('#btn-toggle-tema').click();
    await expect(sidebar).toHaveCSS('background-color', 'rgb(13, 36, 28)');

    const adminKpiGrid = page.locator('.admin-kpis-grid');
    const primeraKpiCard = page.locator('.admin-kpis-grid .kpi-card').first();
    const iconoAmbar = page.locator('.admin-kpis-grid .kpi-card__icono--ambar');
    const iconoPino = page.locator('.admin-kpis-grid .kpi-card__icono--pino');

    await expect(adminKpiGrid).toHaveCSS('background-color', 'rgb(17, 32, 26)');
    await expect(primeraKpiCard).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(primeraKpiCard).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.locator('#kpi-admin-reportes')).toHaveCSS('color', 'rgb(244, 240, 230)');
    await expect(iconoAmbar).toHaveCSS('color', 'rgb(224, 142, 75)');
    await expect(iconoAmbar).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(iconoPino).toHaveCSS('color', 'rgb(244, 240, 230)');
    await expect(iconoPino).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.locator('.admin-card-bloque__head h2').first()).toHaveCSS('color', 'rgb(244, 240, 230)');

    await page.locator('#btn-toggle-tema').click();
  });

  test('flujo completo de moderación: reportar en vitrina, reactivar desde Admin y verificar auditoría y reaparición', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 850 });

    // 1. Reportar la primera oferta desde la vitrina pública
    await page.goto('/paginas/vitrina.html');

    const primeraCard = page.locator('#vitrina-grid .vitrina-card').first();
    await expect(primeraCard).toBeVisible({ timeout: 10000 });
    const productoReportado = (await primeraCard.locator('.vitrina-card__producto').textContent()).trim();

    await primeraCard.locator('.vitrina-btn-reportar').click();
    await expect(page.locator('#modal-reporte')).toBeVisible();
    await page.locator('#reporte-motivo').selectOption('Información engañosa o sin alérgenos');
    await page.locator('#btn-confirmar-reporte').click();

    // Debe desaparecer de la vitrina pública inmediatamente
    await expect(page.locator('#vitrina-grid')).not.toContainText(productoReportado);

    // 2. Abrir el panel Admin autenticado como administrador local y revisar reportadas
    await page.evaluate(() => localStorage.setItem('costia_demo_rol', 'admin'));
    await page.goto('/paginas/admin.html');

    const cardReportada = page.locator('#admin-ofertas-lista .admin-oferta-card--reportada').filter({ hasText: productoReportado });
    await expect(cardReportada).toBeVisible({ timeout: 10000 });
    await expect(cardReportada).toContainText('Información engañosa o sin alérgenos');

    // 3. Reactivar la oferta desde Admin
    await cardReportada.locator('[data-admin-oferta-accion="reactivar"]').click();
    await expect(page.locator('#admin-ofertas-lista')).not.toContainText(productoReportado);

    // Verificar bitácora de auditoría
    await page.locator('#tab-admin-auditoria').click();
    await expect(page.locator('#admin-auditoria-lista')).toContainText('Oferta reactivada');
    await expect(page.locator('#admin-auditoria-lista')).toContainText(productoReportado);

    // 4. Confirmar que vuelve a aparecer en la vitrina pública
    await page.goto('/paginas/vitrina.html');
    await expect(page.locator('#vitrina-grid')).toContainText(productoReportado, { timeout: 10000 });
  });

  test('permite suspender y reactivar una cuenta de negocio desde Admin', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 850 });
    await page.addInitScript(() => localStorage.setItem('costia_demo_rol', 'admin'));
    await page.goto('/paginas/admin.html');
    await page.waitForLoadState('networkidle');

    await page.locator('#tab-admin-usuarios').click();
    const filaNegocio = page.locator('#admin-usuarios-tbody tr').first();
    await expect(filaNegocio).toBeVisible();

    await filaNegocio.locator('[data-admin-usuario-accion="suspendido"]').click();
    const modal = page.locator('#costia-confirm-modal');
    await expect(modal).toBeVisible();
    await modal.locator('#btn-conf-modal-ok').click();

    await expect(filaNegocio).toContainText('suspendido');

    // Reactivar la misma cuenta
    await filaNegocio.locator('[data-admin-usuario-accion="activo"]').click();
    await expect(modal).toBeVisible();
    await modal.locator('#btn-conf-modal-ok').click();

    await expect(filaNegocio).toContainText('activo');
  });

  test('Mi Negocio valida cambio de contraseña e importa respaldo JSON', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 850 });
    await page.goto('/paginas/configuracion.html');
    await page.waitForLoadState('networkidle');

    // 1. Abrir sección Seguridad y validar cambio de contraseña (nueva y confirmación distintas)
    await page.click('#cfg-nav-seguridad');
    await expect(page.locator('#panel-cfg-seguridad')).toBeVisible();
    await page.fill('#cfg-pwd-actual', 'admin123');
    await page.fill('#cfg-pwd-nueva', 'NuevaClave2026');
    await page.fill('#cfg-pwd-confirmar', 'OtraClave2026');
    await page.click('#btn-cfg-cambiar-password');

    const feedback = page.locator('#cfg-pwd-feedback');
    await expect(feedback).toBeVisible();
    await expect(feedback).toContainText('no coinciden');

    // 2. Abrir sección Respaldo y datos e importar respaldo JSON válido
    await page.click('#cfg-nav-datos');
    await expect(page.locator('#panel-cfg-datos')).toBeVisible();
    const respaldoJson = JSON.stringify({
      aplicacion: 'Costia',
      version: '1.0',
      negocio: 'Horno Dorado Backup',
      gastos_fijos: { arriendoMensual: 950000, lotesMensualesEstimados: 120 },
      insumos: [
        { id: 1, nombre: 'Harina especial backup', unidad: 'kg', precio: 4100 }
      ],
      productos: [
        { id: 1, nombre: 'Baguette Backup', modo: 'margen', valorModo: 45, tipoMargen: 'venta', unidadesProducidas: 10, receta: [{ insumoId: 1, cantidad: 500, unidadReceta: 'g' }] }
      ]
    });

    await page.setInputFiles('#input-cfg-importar-json', {
      name: 'respaldo-costia.json',
      mimeType: 'application/json',
      buffer: Buffer.from(respaldoJson, 'utf-8')
    });

    const modal = page.locator('#costia-confirm-modal');
    await expect(modal).toBeVisible();
    await modal.locator('#btn-conf-modal-ok').click();

    await page.click('#cfg-nav-perfil');
    await expect(page.locator('#cfg-negocio-nombre')).toHaveValue('Horno Dorado Backup');
    await page.click('#cfg-nav-costos');
    await expect(page.locator('#cfg-input-arriendo')).toHaveValue('950000');
  });

  test('previene XSS en Store.confirmar/toast y soporta teclado WAI-ARIA en tabs de Admin', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 850 });
    await page.addInitScript(() => localStorage.setItem('costia_demo_rol', 'admin'));
    await page.goto('/paginas/admin.html');
    await page.waitForLoadState('networkidle');

    // 1. Verificar navegación por teclado ArrowRight en .admin-tabs
    await page.locator('#tab-admin-ofertas').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#tab-admin-usuarios')).toBeFocused();
    await expect(page.locator('#panel-admin-usuarios')).toBeVisible();

    // 2. Verificar que payloads HTML/JS en Store.confirmar se escapan como texto plano
    await page.evaluate(() => {
      window.__xssDisparado = false;
      Store.confirmar({
        titulo: '<img src=x onerror="window.__xssDisparado=true">',
        subtitulo: '<script>window.__xssDisparado=true</script>Prueba segura',
      });
    });

    const modal = page.locator('#costia-confirm-modal');
    await expect(modal).toBeVisible();
    await expect(modal.locator('#costia-confirm-titulo')).toContainText('<img src=x');
    const xss = await page.evaluate(() => window.__xssDisparado);
    expect(xss).toBe(false);
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });
});
