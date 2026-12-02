# Graph Report - proyecto_costia  (2026-12-02)

## Corpus Check
- 74 files · ~106,970 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .css 14, .example 1, (none) 1)

## Summary
- 745 nodes · 1371 edges · 62 communities (23 shown, 39 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2422724a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- StoreService
- Producto
- AdminController
- CrearProductoController
- Usuario
- Producto
- InsumosController
- ProductosWorkstationController
- Insumo
- manifest.json
- models.js
- OfertasCierreController
- Review Focus
- UnidadConverter
- FichaTecnicaControlador
- 10. Banco de Preguntas Trampa del Docente y Respuestas Modelo
- 4. Guion de Exposición Minuto a Minuto (8 a 10 min)
- Documento de Diseño: Organización Estructural del Proyecto Costia
- Review Focus
- 4. Arquitectura de Contenido en 4 Actos (`index.html`)
- Product
- 3. Diseño por Bloque
- Reglas Globales Estrictas para el Subagente Flash (`impeccable detect` = 0 alertas)
- @playwright/test
- README.md
- sw.js
- VitrinaPublicaController
- .getConnection
- ThemeManager
- AppShell
- 7. Lógica Matemática, Tributaria y Gastronómica de Costeo
- DashboardWorkstationController
- ficha-tecnica.spec.js
- RecetaItem
- package.json
- scripts
- audit-responsive-full.spec.js
- ux-transformation.spec.js
- playwright.config.js
- AdminPanelController
- OfertaController
- dashboard.spec.js
- ConfiguracionController
- 🎓 COSTIA — Guía de Estudio y Defensa de Proyecto
- gastos-trabajadores.spec.js
- ofertas-cierre.spec.js

## God Nodes (most connected - your core abstractions)
1. `StoreService` - 55 edges
2. `CrearProductoController` - 52 edges
3. `OfertasCierreController` - 39 edges
4. `DashboardWorkstationController` - 35 edges
5. `VitrinaPublicaController` - 26 edges
6. `AdminPanelController` - 23 edges
7. `InsumosController` - 23 edges
8. `@playwright/test` - 20 edges
9. `Usuario` - 18 edges
10. `Producto` - 18 edges

## Surprising Connections (you probably didn't know these)
- `1. Ficha Técnica del Proyecto` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js
- `5. *"¿La configuración del negocio (arriendo, nómina, delivery) también persiste en MySQL?"*` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js
- `6. *"¿Cómo garantizan que el sistema opere aunque falle la conexión con el servidor?"*` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js
- `👤 Integrante B: "Arquitectura, Backend PHP, MySQL y Seguridad"` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js
- `Minuto 1:30 – 3:30 | Arquitectura MVC, Híbrida y Base de Datos (Integrante B)` --references--> `StoreService`  [INFERRED]
  docs/entregas/GUIA_PRESENTACION.md → assets/js/store.js

## Import Cycles
- None detected.

## Communities (62 total, 39 thin omitted)

### Community 4 - "Usuario"
Cohesion: 0.08
Nodes (6): Session, AuthController, Usuario, 6. Base de Datos Relacional y Modelo 3FN, 8. Seguridad, Privacidad y Blindaje Backend, Datos demo alineados:

### Community 9 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, name, orientation, scope, short_name (+2 more)

### Community 12 - "Review Focus"
Cohesion: 0.15
Nodes (11): formatoPesos(), inicializarMesaCosteo(), recalcular(), RECETAS_DEMO, Global Constraints, Rediseño Editorial de `index.html` ("Atelier Gastronómico") Implementation Plan, Review Focus, Task 1: Reestructurar el HTML semántico de `index.html` en 4 Actos Destilados (+3 more)

### Community 13 - "UnidadConverter"
Cohesion: 0.24
Nodes (4): ItemReceta, UnidadConverter, 12. Mapa de Estudio Rápido para el Compañero, 1. Conversión Universal (`UnidadConverter` en `assets/js/models.js`)

### Community 25 - "10. Banco de Preguntas Trampa del Docente y Respuestas Modelo"
Cohesion: 0.29
Nodes (7): 10. Banco de Preguntas Trampa del Docente y Respuestas Modelo, 1. *"¿Por qué utilizaron PDO en lugar de MySQLi?"*, 2. *"¿Dónde está aplicada la Tercera Forma Normal (3FN)?"*, 3. *"¿Cómo garantizan transacciones atómicas al crear o actualizar recetas?"*, 4. *"¿Cómo evitan que un usuario borre datos de otro mediante peticiones HTTP manipuladas?"*, 5. *"¿La configuración del negocio (arriendo, nómina, delivery) también persiste en MySQL?"*, 6. *"¿Cómo garantizan que el sistema opere aunque falle la conexión con el servidor?"*

### Community 27 - "4. Guion de Exposición Minuto a Minuto (8 a 10 min)"
Cohesion: 0.33
Nodes (6): 4. Guion de Exposición Minuto a Minuto (8 a 10 min), Minuto 0:00 – 1:30 | Problema y Enfoque Visual (Integrante A), Minuto 1:30 – 3:30 | Arquitectura MVC, Híbrida y Base de Datos (Integrante B), Minuto 3:30 – 6:30 | Demo Completa en Vivo (Integrante A), Minuto 6:30 – 8:30 | Transacciones ACID y Seguridad (Integrante B), Minuto 8:30 – 9:30 | Calidad Automatizada y Cierre (Ambos)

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

### Community 35 - "README.md"
Cohesion: 0.11
Nodes (3): controladorCrear, EquilibrioGlobalController, MotorFinanzas

### Community 38 - ".getConnection"
Cohesion: 0.07
Nodes (14): Database, InsumoController, ProductoController, Patrones principales del código:, 🏗 Arquitectura del Software, Costia — Sistema de Costeo Gastronómico y Fijación de Precios de Venta, 🚀 Ejecución Rápida, 📖 Mapa de Estudio Rápido (Para entender el código en 4 pasos) (+6 more)

### Community 41 - "7. Lógica Matemática, Tributaria y Gastronómica de Costeo"
Cohesion: 0.50
Nodes (4): 2. Costo Real Unitario (con Merma, Empaque y Prorrateo de Gastos Fijos), 3. Markup vs. Margen Comercial sobre Venta, 4. Equivalencia Delivery e Impoconsumo, 7. Lógica Matemática, Tributaria y Gastronómica de Costeo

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

### Community 53 - "OfertaController"
Cohesion: 0.17
Nodes (3): {closure#1}(), {closure#2}(), OfertaController

### Community 57 - "ConfiguracionController"
Cohesion: 0.27
Nodes (3): ConfiguracionController, INPUTS_PARAMETROS, SECCIONES_HASH

### Community 60 - "🎓 COSTIA — Guía de Estudio y Defensa de Proyecto"
Cohesion: 0.20
Nodes (10): 11. Plan de Contingencia, 1. Ficha Técnica del Proyecto, 2. El Problema que Resuelve (Justificación de Negocio), 3. Repartición de Roles para la Exposición, 5. Arquitectura Técnica y Patrones de Diseño, 9. Paso a Paso de la Demostración en Vivo, 🎓 COSTIA — Guía de Estudio y Defensa de Proyecto, 👤 Integrante A: "Negocio, Frontend, UX y Demostración en Vivo" (+2 more)

## Knowledge Gaps
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `StoreService` connect `StoreService` to `README.md`, `Usuario`, `.getConnection`, `UnidadConverter`, `10. Banco de Preguntas Trampa del Docente y Respuestas Modelo`, `4. Guion de Exposición Minuto a Minuto (8 a 10 min)`, `🎓 COSTIA — Guía de Estudio y Defensa de Proyecto`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `StoreService` (e.g. with `12. Mapa de Estudio Rápido para el Compañero` and `1. Ficha Técnica del Proyecto`) actually correct?**
  _`StoreService` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `StoreService` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `CrearProductoController` connect `CrearProductoController` to `README.md`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `CrearProductoController` be split into smaller, more focused modules?**
  _Cohesion score 0.13800904977375567 - nodes in this community are weakly interconnected._
- **Why does `DashboardWorkstationController` connect `DashboardWorkstationController` to `README.md`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Usuario` be split into smaller, more focused modules?**
  _Cohesion score 0.07897793263646923 - nodes in this community are weakly interconnected._