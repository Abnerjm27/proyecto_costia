import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('Costia — Estación Maestro–Detalle de Configuración y Advertencias Bonitas', () => {

    test('navega por las 5 secciones, calcula prorrateo en vivo, detecta cambios sin guardar y confirma restauración demo', async ({ page }) => {
        const artifactDir = path.resolve(process.cwd(), 'test-results/visual');
        fs.mkdirSync(artifactDir, { recursive: true });
        await page.setViewportSize({ width: 1440, height: 900 });

        await page.goto('/paginas/configuracion.html');
        await page.waitForLoadState('networkidle');

        // 0. Verificar cero estilos en línea
        const htmlResp = await page.request.get('/paginas/configuracion.html');
        const htmlText = await htmlResp.text();
        expect(htmlText).not.toMatch(/style=|<style/i);

        // 1. Título principal, 5 botones de navegación y estado inicial en Perfil
        await expect(page.locator('.contenido__titulo')).toHaveText('Configuración del Negocio');
        await expect(page.locator('#btn-guardar-todo-config')).toBeVisible();
        await expect(page.locator('.config-nav__item')).toHaveCount(5);
        await expect(page.locator('#cfg-negocio-nombre')).toBeVisible();
        await expect(page.locator('#panel-cfg-costos')).toBeHidden();
        await expect(page.locator('#cfg-unsaved-badge')).toBeHidden();

        // 2. Editar nombre activa indicador de cambios sin guardar
        await page.fill('#cfg-negocio-nombre', 'Mekatos Gourmet');
        await expect(page.locator('#cfg-unsaved-badge')).toBeVisible();

        // 3. Cambiar a Costos fijos y prorrateo y verificar cálculo reactivo en vivo
        await page.click('#cfg-nav-costos');
        await expect(page.locator('#panel-cfg-costos')).toBeVisible();
        await expect(page.locator('#panel-cfg-perfil')).toBeHidden();
        await expect(page.locator('#cfg-radio-casa')).toBeVisible();
        await expect(page.locator('#cfg-input-arriendo')).toBeVisible();
        await expect(page.locator('#cfg-input-recibos')).toBeVisible();
        await expect(page.locator('#cfg-input-trabajadores')).toBeVisible();
        await expect(page.locator('#cfg-input-salario')).toBeVisible();
        await expect(page.locator('#cfg-input-lotes-mes')).toBeVisible();
        await expect(page.locator('#kpi-cfg-nomina-total')).toBeVisible();
        await expect(page.locator('#kpi-cfg-cuota-mano')).toBeVisible();
        await expect(page.locator('#kpi-cfg-cuota-total')).toBeVisible();

        await page.fill('#cfg-input-trabajadores', '3');
        await page.fill('#cfg-input-salario', '1500000');
        await page.fill('#cfg-input-lotes-mes', '100');

        // Nómina: 3 * 1.500.000 = 4.500.000 COP
        await expect(page.locator('#kpi-cfg-nomina-total')).toContainText('$4.500.000');
        await expect(page.locator('#kpi-cfg-cuota-mano')).toContainText('$45.000 / lote');

        // 4. Guardar configuración completa limpia indicador de cambios sin guardar
        await page.click('#btn-guardar-todo-config');
        await page.waitForTimeout(300);
        await expect(page.locator('#cfg-unsaved-badge')).toBeHidden();

        // 5. Cambiar a Respaldo y datos y verificar modal de confirmación al restaurar demo
        await page.click('#cfg-nav-datos');
        await expect(page.locator('#panel-cfg-datos')).toBeVisible();
        await page.click('#btn-cfg-restaurar-demo');

        const modalConfirm = page.locator('#costia-confirm-modal');
        await expect(modalConfirm).toBeVisible();
        await expect(modalConfirm.locator('#costia-confirm-titulo')).toHaveText('¿Restaurar datos de demostración?');
        await expect(modalConfirm.locator('.costia-confirm-badge')).toHaveText('Restauración Demo');

        await modalConfirm.locator('#btn-conf-modal-cancelar').click();
        await expect(modalConfirm).toBeHidden();

        // Capturar pantalla final en Costos fijos y prorrateo
        await page.click('#cfg-nav-costos');
        await page.screenshot({ path: path.join(artifactDir, 'check_configuracion_full.png'), fullPage: true });
        await page.screenshot({ path: path.join(artifactDir, 'check_configuracion_page.png'), fullPage: false });
    });

    test('abre Mi Negocio desde el sidebar, soporta enlaces con #hash y persiste Precios e impuestos', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto('/paginas/dashboard.html');

        const linkConfig = page.locator('#link-sidebar-config-page');
        await expect(linkConfig).toBeVisible();
        await linkConfig.click();
        await page.waitForURL('**/configuracion.html');
        expect(page.url()).toContain('configuracion.html');

        // Abrir sección Precios e impuestos y guardar cambios
        await page.click('#cfg-nav-precios');
        await expect(page.locator('#panel-cfg-precios')).toBeVisible();
        await page.fill('#cfg-input-delivery-pct', '20');
        await page.check('#cfg-check-impoconsumo');
        await page.click('#btn-guardar-todo-config');
        await page.waitForTimeout(300);

        // Al recargar, el #hash (#precios) mantiene abierta la sección
        await page.reload();
        await expect(page.locator('#panel-cfg-precios')).toBeVisible();
        await expect(page.locator('#cfg-input-delivery-pct')).toHaveValue('20');
        await expect(page.locator('#cfg-check-impoconsumo')).toBeChecked();

        // Enlace profundo heredado (#seccion-gastos-fijos) abre Costos fijos y prorrateo
        await page.goto('/paginas/configuracion.html#seccion-gastos-fijos');
        await expect(page.locator('#panel-cfg-costos')).toBeVisible();
        await expect(page.locator('#cfg-nav-costos')).toHaveClass(/activo/);
    });

    test('en móvil (< 860px) usa menú vertical Drill-Down y botón Todas las secciones para volver', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto('/paginas/configuracion.html');
        await page.waitForLoadState('networkidle');

        // Vista inicial móvil: lista de 5 secciones visible, detalle oculto
        await expect(page.locator('.config-nav')).toBeVisible();
        await expect(page.locator('.config-nav__item')).toHaveCount(5);
        await expect(page.locator('#panel-cfg-perfil')).toBeHidden();

        // Entrar a Costos fijos y prorrateo (debe mover el foco al botón Volver)
        await page.click('#cfg-nav-costos');
        await expect(page.locator('.config-nav')).toBeHidden();
        await expect(page.locator('#panel-cfg-costos')).toBeVisible();
        await expect(page.locator('#btn-cfg-movil-volver')).toBeVisible();
        await expect(page.locator('#btn-cfg-movil-volver')).toBeFocused();

        // Volver a la lista de secciones (debe devolver el foco al ítem activo)
        await page.click('#btn-cfg-movil-volver');
        await expect(page.locator('.config-nav')).toBeVisible();
        await expect(page.locator('#panel-cfg-costos')).toBeHidden();
        await expect(page.locator('#cfg-nav-costos')).toBeFocused();

        // Enlace profundo entra directo al detalle con botón Volver visible
        await page.goto('/paginas/configuracion.html#seccion-gastos-fijos');
        await page.waitForLoadState('networkidle');
        await expect(page.locator('#panel-cfg-costos')).toBeVisible();
        await expect(page.locator('#btn-cfg-movil-volver')).toBeVisible();
    });

});
