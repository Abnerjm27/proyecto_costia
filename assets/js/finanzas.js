/**
 * finanzas.js — Motor Financiero y Punto de Equilibrio
 *
 * Responsabilidades:
 * - Heurística de márgenes recomendados por tipo de producto (repostería, panadería artesanal, masivo, etc.).
 * - Cálculo matemático de Punto de Equilibrio (unitario y multiproducto).
 * - Simulación de precios para plataformas de delivery (Rappi / Didi).
 */

class MotorFinanzas {
    /**
     * Calcula el margen comercial recomendado según categoría y complejidad del producto
     */
    static calcularMargenRecomendadoSegunProducto(nombreProd = '', horasLote = 0, unidades = 1) {
        const nombre = (nombreProd || '').toLowerCase().trim();
        let margen = 38;
        let razon = 'Margen equilibrado estándar de pastelería y panadería comercial.';
        let categoria = 'general';

        // 1. Repostería fina, tortas decoradas, temáticas, postres gourmet, brownies
        if (/\b(torta|pastel|cake|tres leches|cheesecake|postre|mousse|brownie|tiramis[uú]|cupcake|frosting|fondant|alfajor|tartaleta|pie|marquesa|macaron|ganache|red velvet|charlotte|selva negra)\b/i.test(nombre)) {
            margen = 50;
            razon = 'La repostería y tortas tienen alto valor percibido y mayor arte de decorado; el estándar del mercado es 45% a 55%.';
            categoria = 'reposteria_fina';
        }
        // 2. Panadería artesanal, masa madre, hojaldres, brioche, panes especiales
        else if (/\b(croissant|hojaldre|masa madre|sourdough|baguette|brioche|pan campesino|focaccia|ciabatta|panettone|rosc[oó]n|pan de masa madre)\b/i.test(nombre)) {
            margen = 44;
            razon = 'Técnica de hojaldrado, fermentación lenta y masa madre justifican un margen artesanal del 40% al 48%.';
            categoria = 'panaderia_artesanal';
        }
        // 3. Galletas, donas, pasabocas, empanadas, fritos/horneados individuales
        else if (/\b(galleta|cookie|dona|doughnut|berlina|churro|empanada|pastel de gloria|pasaboca|muffin|pandebono|buñuelo|pan de yuca|almoj[aá]bana|dedito|tequeño|quiche)\b/i.test(nombre)) {
            margen = 40;
            razon = 'Los pasabocas, galletas y bocados individuales tienen rotación constante y venta al paso; un margen del 38% al 42% maximiza ganancia y rotación.';
            categoria = 'pasabocas_galletas';
        }
        // 4. Pan corriente y de rotación diaria masiva
        else if (/\b(pan rollo|pan corriente|pan blandito|pan perro|pan hamburguesa|pan franc[eé]s|pan tajado|pan piñita|pan de leche|pan coco|pan de queso|pan aliñado)\b/i.test(nombre)) {
            margen = 32;
            razon = 'Pan de consumo diario y alta competencia de barrio; un margen del 28% al 35% te asegura competitividad de precio ganando por volumen.';
            categoria = 'pan_diario';
        }

        // Modificadores según carga de trabajo y volumen
        if (horasLote >= 2.5 && margen < 54) {
            margen += 3;
            razon += ` (+3% adicional sugerido por requerir ${horasLote}h de mano de obra artesanal).`;
        } else if (unidades >= 60 && margen > 30) {
            margen -= 2;
            razon += ` (-2% ajustado por economía de escala al elaborar lote grande de ${unidades} ud).`;
        }

        return { margen, razon, categoria };
    }

    /**
     * Calcula las unidades mínimas al mes y al día para alcanzar el Punto de Equilibrio
     */
    static calcularPuntoEquilibrio(gananciaUnitaria, gastosFijosMensuales) {
        if (!gastosFijosMensuales || gastosFijosMensuales <= 0) {
            return { tieneFijos: false, unidadesMes: 0, unidadesDia: 0 };
        }
        if (!gananciaUnitaria || gananciaUnitaria <= 0) {
            return { tieneFijos: true, sinGanancia: true, unidadesMes: 0, unidadesDia: 0 };
        }
        const unidadesMes = Math.ceil(gastosFijosMensuales / gananciaUnitaria);
        const unidadesDia = Number((unidadesMes / 30).toFixed(1));
        return {
            tieneFijos: true,
            sinGanancia: false,
            unidadesMes,
            unidadesDia,
            gastosFijos: gastosFijosMensuales,
            gananciaUnitaria
        };
    }

    /**
     * Calcula el Punto de Equilibrio combinado (multiproducto) para todo el catálogo
     */
    static calcularPuntoEquilibrioMultiproducto(productos = [], insumos = [], gastosFijosMensuales = 0, pesosPorProducto = null) {
        if (!gastosFijosMensuales || gastosFijosMensuales <= 0) {
            return { tieneFijos: false, sinProductos: false, detalle: [] };
        }

        const evaluados = (Array.isArray(productos) ? productos : []).map(p => {
            const costoUnidad = typeof p.calcularCostoUnidad === 'function' ? p.calcularCostoUnidad(insumos) : 0;
            const precioVenta = typeof p.calcularPrecioVenta === 'function' ? p.calcularPrecioVenta(insumos) : 0;
            const gananciaUnitaria = precioVenta - costoUnidad;
            return {
                id: p.id,
                nombre: p.nombre,
                costoUnidad,
                precioVenta,
                gananciaUnitaria,
                rentable: precioVenta > 0 && gananciaUnitaria > 0
            };
        });

        const rentables = evaluados.filter(e => e.rentable);
        if (rentables.length === 0) {
            return { tieneFijos: true, sinProductos: true, gastosFijos: gastosFijosMensuales, detalle: evaluados };
        }

        let totalPeso = 0;
        const conPeso = rentables.map(item => {
            const pesoRaw = pesosPorProducto && pesosPorProducto[item.id] !== undefined
                ? Number(pesosPorProducto[item.id])
                : 1;
            const peso = (!isNaN(pesoRaw) && pesoRaw >= 0) ? pesoRaw : 1;
            totalPeso += peso;
            return { ...item, peso };
        });

        // Si el usuario dejó todos los pesos en 0, usar distribución equitativa
        if (totalPeso <= 0) {
            totalPeso = conPeso.length;
            conPeso.forEach(item => { item.peso = 1; });
        }

        let gananciaPonderada = 0;
        let precioPonderado = 0;
        conPeso.forEach(item => {
            const prop = item.peso / totalPeso;
            gananciaPonderada += prop * item.gananciaUnitaria;
            precioPonderado += prop * item.precioVenta;
        });

        if (gananciaPonderada <= 0) {
            return { tieneFijos: true, sinProductos: true, gastosFijos: gastosFijosMensuales, detalle: evaluados };
        }

        const unidadesTotalesMes = Math.ceil(gastosFijosMensuales / gananciaPonderada);
        const unidadesTotalesDia = Number((unidadesTotalesMes / 30).toFixed(1));
        const ventaMensualMeta = Math.round(unidadesTotalesMes * precioPonderado);
        const ventaDiariaMeta = Math.round(ventaMensualMeta / 30);
        const margenPonderadoPct = precioPonderado > 0 ? (gananciaPonderada / precioPonderado) * 100 : 0;

        const detalle = conPeso.map(item => {
            const prop = item.peso / totalPeso;
            const participacionPct = Number((prop * 100).toFixed(1));
            const unidadesMes = item.peso > 0 ? Math.ceil(unidadesTotalesMes * prop) : 0;
            const unidadesDia = Number((unidadesMes / 30).toFixed(1));
            const ingresoMes = Math.round(unidadesMes * item.precioVenta);
            return {
                ...item,
                participacionPct,
                unidadesMes,
                unidadesDia,
                ingresoMes
            };
        });

        return {
            tieneFijos: true,
            sinProductos: false,
            gastosFijos: gastosFijosMensuales,
            gananciaPonderada,
            precioPonderado,
            margenPonderadoPct,
            unidadesTotalesMes,
            unidadesTotalesDia,
            ventaMensualMeta,
            ventaDiariaMeta,
            detalle
        };
    }

    /**
     * Calcula el precio de venta para aplicaciones de delivery preservando la ganancia
     */
    static calcularPrecioAppDelivery(precioRecomendado, comisionPct = 25) {
        const factor = Math.max(0.1, 1 - (comisionPct / 100));
        return Math.round(precioRecomendado / factor);
    }
}

if (typeof window !== 'undefined') {
    window.MotorFinanzas = MotorFinanzas;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MotorFinanzas;
}
