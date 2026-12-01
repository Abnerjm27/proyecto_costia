# Graph Report - proyecto_costia  (2026-11-30)

## Corpus Check
- 77 files · ~112,863 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .css 12, .example 1, (none) 1)

## Summary
- 777 nodes · 1390 edges · 67 communities (22 shown, 45 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 41 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `626c3dda`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- StoreService
- Producto
- OfertaController
- CrearProductoController
- Usuario
- Producto
- InsumosController
- ProductosWorkstationController
- Insumo
- manifest.json
- AsesorCostiaAgent
- OfertasCierreController
- Review Focus
- AsesorParser
- AsesorUI
- InsumoController
- AsesorFinanzas
- Documento de Diseño: Organización Estructural del Proyecto Costia
- Review Focus
- 4. Arquitectura de Contenido en 4 Actos (`index.html`)
- Product
- 3. Diseño por Bloque
- Reglas Globales Estrictas para el Subagente Flash (`impeccable detect` = 0 alertas)
- @playwright/test
- EquilibrioGlobalController
- sw.js
- VitrinaPublicaController
- README.md
- ThemeManager
- AppShell
- .ejecutarAccionChip
- DashboardWorkstationController
- AsesorFlujo
- RecetaItem
- package.json
- scripts
- audit-responsive-full.spec.js
- asesor-multiperfil.spec.js
- ux-transformation.spec.js
- playwright.config.js
- auth.spec.js
- ficha-tecnica.spec.js
- productos.spec.js
- responsive.spec.js
- ConfiguracionController
- models.js
- UnidadConverter
- 🎓 COSTIA — Guía de Estudio y Defensa de Proyecto
- Costia — Sistema de Costeo Gastronómico y Fijación de Precios de Venta
- 10. Banco de Preguntas Trampa del Docente y Respuestas Modelo
- .getConnection
- 4. Guion de Exposición Minuto a Minuto (8 a 10 min)
- 7. Lógica Matemática, Tributaria y Gastronómica de Costeo

## God Nodes (most connected - your core abstractions)
1. `CrearProductoController` - 52 edges
2. `StoreService` - 52 edges
3. `AsesorCostiaAgent` - 52 edges
4. `OfertasCierreController` - 39 edges
5. `DashboardWorkstationController` - 35 edges
6. `VitrinaPublicaController` - 26 edges
7. `InsumosController` - 23 edges
8. `@playwright/test` - 21 edges
9. `AsesorParser` - 18 edges
10. `Producto` - 18 edges

## Surprising Connections (you probably didn't know these)
- `1. Ficha Técnica del Proyecto` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js
- `5. *"¿La configuración del negocio (arriendo, nómina, delivery) también persiste en MySQL?"*` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js
- `👤 Integrante B: "Arquitectura, Backend PHP, MySQL, Seguridad e IA"` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js
- `Minuto 1:30 – 3:30 | Arquitectura MVC, Híbrida y Base de Datos (Integrante B)` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js
- `1. Conversión Universal (`UnidadConverter` en `assets/js/models.js`)` --references--> `UnidadConverter`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/models.js

## Import Cycles
- None detected.

## Communities (67 total, 45 thin omitted)

### Community 2 - "OfertaController"
Cohesion: 0.19
Nodes (3): {closure#1}(), {closure#2}(), OfertaController

### Community 4 - "Usuario"
Cohesion: 0.11
Nodes (6): Session, AuthController, Usuario, 6. Base de Datos Relacional y Modelo 3FN, 8. Seguridad, Privacidad y Asesor IA, Datos demo alineados:

### Community 9 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, name, orientation, scope, short_name (+2 more)

### Community 12 - "Review Focus"
Cohesion: 0.15
Nodes (11): formatoPesos(), inicializarMesaCosteo(), recalcular(), RECETAS_DEMO, Global Constraints, Rediseño Editorial de `index.html` ("Atelier Gastronómico") Implementation Plan, Review Focus, Task 1: Reestructurar el HTML semántico de `index.html` en 4 Actos Destilados (+3 more)

### Community 28 - "Documento de Diseño: Organización Estructural del Proyecto Costia"
Cohesion: 0.20
Nodes (9): 1. Intención y Propósito, 2. Objetivos y No-Objetivos, 3. Enfoques Considerados y Selección, 4. Estructura Resultante del Directorio, 5. Decisiones de Implementación Detalladas, Anti-Objetivos (Anti-Goals):, Documento de Diseño: Organización Estructural del Proyecto Costia, No-Objetivos (Non-Goals): (+1 more)

### Community 29 - "Review Focus"
Cohesion: 0.22
Nodes (8): Global Constraints, Plan de Implementación: Organización Estructural del Proyecto Costia, Review Focus, Task 1: Creación de directorios y reubicación de archivos, Task 2: Corrección de rutas de assets en presentación reubicada, Task 3: Creación de archivo `.gitignore`, Task 4: Actualización de documentación (`README.md` y guía), Task 5: Actualización del grafo de conocimiento con Graphify

### Community 30 - "4. Arquitectura de Contenido en 4 Actos (`index.html`)"
Cohesion: 0.12
Nodes (15): 1. Intención y Diagnóstico del Problema Actual, 2. Reglas de Oficio Estrictas (`impeccable:craft-floor` & `distill`), 3.1 Paleta Cromática (CSS Custom Properties en `presentacion.css`), 3.2 Tipografía, 3. Sistema Visual: Paleta, Tipografía y Tokens, 4. Arquitectura de Contenido en 4 Actos (`index.html`), 5. Gramática de Movimiento e Interacción (Emil Kowalski Style), Acto 1: Hero + Mesa de Costeo Interactiva Unificada (`#mesa-costeo`) (+7 more)

### Community 31 - "Product"
Cohesion: 0.15
Nodes (12): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+4 more)

### Community 32 - "3. Diseño por Bloque"
Cohesion: 0.22
Nodes (8): 1. Sistema de Tokens Globales (`assets/css/base.css`), 2. Reglas Anti-Slop (`impeccable detect` = 0 alertas), 3. Diseño por Bloque, Bloque 1: Base & Autenticación (`base.css`, `auth.css`, `login.html`, `registro.html`), Bloque 2: Shell Operativo & Catálogo (`app.css`, `productos.css`, `productos.html`), Bloque 3: Inventario de Insumos (`insumos.css`, `insumos.html`), Bloque 4: Taller de Recetas & Fichas Imprimibles (`crear-producto.css`, `crear-producto.html`, `ficha-tecnica.html`, `ficha-preview.html`), Especificación de Rediseño: Ecosistema Interno Costia ("Atelier Gastronómico & Consola de Precisión")

### Community 33 - "Reglas Globales Estrictas para el Subagente Flash (`impeccable detect` = 0 alertas)"
Cohesion: 0.25
Nodes (7): Plan de Implementación: Rediseño del Ecosistema Interno Costia, Reglas Globales Estrictas para el Subagente Flash (`impeccable detect` = 0 alertas), Task 1: Tokens Base y Vistas de Autenticación (`base.css`, `auth.css`, `login.html`, `registro.html`), Task 2: Shell Operativo y Catálogo de Productos (`app.css`, `productos.css`, `productos.html`), Task 3: Inventario de Insumos (`insumos.css`, `insumos.html`), Task 4: Taller de Recetas y Fichas Técnicas (`crear-producto.css`, `crear-producto.html`, `ficha-tecnica.html`, `ficha-preview.html`), Task 5: Verificación Senior (`impeccable detect` + `graphify`)

### Community 34 - "@playwright/test"
Cohesion: 0.12
Nodes (9): @playwright/test, { test, expect }, { test, expect }, { test, expect }, { test, expect }, { test, expect }, { test, expect }, { test, expect } (+1 more)

### Community 38 - "README.md"
Cohesion: 0.09
Nodes (3): controladorCrear, FichaTecnicaControlador, ProductoController

### Community 45 - "package.json"
Cohesion: 0.15
Nodes (12): author, description, devDependencies, @playwright/test@^1.64.1, directories, doc, keywords, license (+4 more)

### Community 47 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, test, test:headed, test:report, test:ui

### Community 48 - "audit-responsive-full.spec.js"
Cohesion: 0.50
Nodes (3): APP_PAGES, { test, expect }, VIEWPORTS

### Community 51 - "playwright.config.js"
Cohesion: 0.28
Nodes (3): { defineConfig, devices }, fs, ARTIFACT_DIR

### Community 59 - "UnidadConverter"
Cohesion: 0.24
Nodes (4): ItemReceta, UnidadConverter, 12. Mapa de Estudio Rápido para el Compañero, 📖 Mapa de Estudio Rápido (Para entender el código en 4 pasos)

### Community 60 - "🎓 COSTIA — Guía de Estudio y Defensa de Proyecto"
Cohesion: 0.20
Nodes (10): 11. Plan de Contingencia, 1. Ficha Técnica del Proyecto, 2. El Problema que Resuelve (Justificación de Negocio), 3. Repartición de Roles para la Exposición, 5. Arquitectura Técnica y Patrones de Diseño, 9. Paso a Paso de la Demostración en Vivo, 🎓 COSTIA — Guía de Estudio y Defensa de Proyecto, 👤 Integrante A: "Negocio, Frontend, UX y Demostración en Vivo" (+2 more)

### Community 61 - "Costia — Sistema de Costeo Gastronómico y Fijación de Precios de Venta"
Cohesion: 0.22
Nodes (9): 🏗 Arquitectura del Software, 🤖 Asesor Financiero IA (Híbrido: Ollama + Motor Determinista), Costia — Sistema de Costeo Gastronómico y Fijación de Precios de Venta, 🚀 Ejecución Rápida, Modo 1: Arrancar en 1 comando sin configurar Apache, Modo 2: Apache + MySQL (XAMPP / Laragon), 🧪 Pruebas Automatizadas E2E (Playwright), 🛠 Requisitos del Entorno (+1 more)

### Community 63 - "10. Banco de Preguntas Trampa del Docente y Respuestas Modelo"
Cohesion: 0.29
Nodes (7): 10. Banco de Preguntas Trampa del Docente y Respuestas Modelo, 1. *"¿Por qué utilizaron PDO en lugar de MySQLi?"*, 2. *"¿Dónde está aplicada la Tercera Forma Normal (3FN)?"*, 3. *"¿Cómo garantizan transacciones atómicas al crear o actualizar recetas?"*, 4. *"¿Cómo evitan que un usuario borre datos de otro mediante peticiones HTTP manipuladas?"*, 5. *"¿La configuración del negocio (arriendo, nómina, delivery) también persiste en MySQL?"*, 6. *"¿Qué pasa si Ollama no está encendido durante una demostración?"*

### Community 65 - "4. Guion de Exposición Minuto a Minuto (8 a 10 min)"
Cohesion: 0.33
Nodes (6): 4. Guion de Exposición Minuto a Minuto (8 a 10 min), Minuto 0:00 – 1:30 | Problema y Enfoque Visual (Integrante A), Minuto 1:30 – 3:30 | Arquitectura MVC, Híbrida y Base de Datos (Integrante B), Minuto 3:30 – 6:30 | Demo Completa en Vivo (Integrante A), Minuto 6:30 – 8:30 | Transacciones ACID, Seguridad y Guardrails IA (Integrante B), Minuto 8:30 – 9:30 | Calidad Automatizada y Cierre (Ambos)

### Community 66 - "7. Lógica Matemática, Tributaria y Gastronómica de Costeo"
Cohesion: 0.40
Nodes (5): 1. Conversión Universal (`UnidadConverter` en `assets/js/models.js`), 2. Costo Real Unitario (con Merma, Empaque y Prorrateo de Gastos Fijos), 3. Markup vs. Margen Comercial sobre Venta, 4. Equivalencia Delivery e Impoconsumo, 7. Lógica Matemática, Tributaria y Gastronómica de Costeo

## Knowledge Gaps
- **45 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AsesorCostiaAgent` connect `AsesorCostiaAgent` to `README.md`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `StoreService` (e.g. with `12. Mapa de Estudio Rápido para el Compañero` and `1. Ficha Técnica del Proyecto`) actually correct?**
  _`StoreService` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `StoreService` be split into smaller, more focused modules?**
  _Cohesion score 0.13002114164904863 - nodes in this community are weakly interconnected._
- **Why does `CrearProductoController` connect `CrearProductoController` to `README.md`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `CrearProductoController` be split into smaller, more focused modules?**
  _Cohesion score 0.13800904977375567 - nodes in this community are weakly interconnected._
- **Why does `StoreService` connect `StoreService` to `.getConnection`, `4. Guion de Exposición Minuto a Minuto (8 a 10 min)`, `Usuario`, `README.md`, `UnidadConverter`, `🎓 COSTIA — Guía de Estudio y Defensa de Proyecto`, `10. Banco de Preguntas Trampa del Docente y Respuestas Modelo`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Usuario` be split into smaller, more focused modules?**
  _Cohesion score 0.10685483870967742 - nodes in this community are weakly interconnected._