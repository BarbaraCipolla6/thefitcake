# BRAVA · Gluten Free
### by The Fit Cake Factory

> Tienda online artesanal de opciones saladas 100% sin TACC — tartas, empanadas y pizzas gluten free.

---

## Stack Tecnologico

Este proyecto es una **SPA estatica** (Single Page Application) construida integramente con tecnologias web nativas, sin frameworks ni bundlers. Disenada para desplegarse directamente en **GitHub Pages** o cualquier CDN estatico.

| Capa | Tecnologia | Version |
|---|---|---|
| Estructura | HTML5 semantico | — |
| Estilos | Vanilla CSS (Custom Properties) | — |
| Logica | JavaScript ES2022 (IIFE modules) | — |
| Tipografia | Google Fonts (Inter + Plus Jakarta Sans) | CDN |
| Estado del carrito | `localStorage` API | nativa |
| Despliegue | GitHub Pages | — |

**Por que sin frameworks?**
Cero dependencias = cero vulnerabilidades, build instantaneo, y un sitio que funciona directamente desde el filesystem sin servidor ni configuracion.

---

## Arquitectura de Archivos

```
brava-glutenfree/
|
+-- index.html          # Pagina principal (SPA)
+-- checkout.html       # Flujo de checkout (3 pasos)
|
+-- styles.css          # Sistema de diseno completo
+-- checkout.css        # Estilos especificos del checkout
|
+-- app.js              # Toda la logica del sitio principal
+-- checkout.js         # Logica del proceso de compra
|
+-- images/
    +-- bravaLogo.jpeg
    +-- hero_banner.jpg
    +-- product_avellana.jpg
    +-- product_cheesecake.jpg
    +-- product_choco.jpg
    +-- product_keto.jpg
    +-- product_plantbased.jpg
```

---

## Sistema de Diseno

### CSS Custom Properties (Design Tokens)

Todos los valores visuales estan centralizados en `:root`. Cambiar el tema requiere editar un solo bloque.

```css
/* Paleta */
--bg:           #111111   /* Fondo base */
--bg-2:         #1a1a1a   /* Superficies */
--bg-3:         #222222   /* Elementos elevados */
--accent:       #904c1b   /* Acento primario */
--accent-warm:  #fa8232   /* CTA / highlights */
--fg:           #ffffff
--fg-muted:     #a1a1a1
--success:      #4bb98c
--danger:       #dd7774

/* Tipografia */
--font-body:    'Inter', sans-serif
--font-special: 'Plus Jakarta Sans', sans-serif

/* Radios */
--radius-sm: 8px  |  --radius-md: 12px
--radius-lg: 16px |  --radius-xl: 24px

/* Transicion global */
--transition: all .25s cubic-bezier(.4,0,.2,1)
```

### Principios visuales
- **Dark mode first** — paleta oscura como base unica
- **Glassmorphism** — `backdrop-filter: blur()` en overlays y modales
- **Micro-animaciones** — transiciones en todos los elementos interactivos
- **CSS Grid + Flexbox** — layout sin librerias externas
- **Mobile first** — breakpoints en 768px y 1024px

---

## Funcionalidades

### Carrito de compras
- Estado persistido en `localStorage` (sobrevive recarga)
- Drawer lateral animado con overlay y blur
- Control de cantidades por item (`+` / `-`)
- Eliminacion con animacion slide-out
- Badge de cantidad en el icono del header
- Datos sincronizados hacia `checkout.html` via localStorage

### Busqueda en vivo
- Resultados instantaneos con debounce de 160ms
- Catalogo local: busqueda por nombre, categoria y tags
- Resultados agrupados por categoria
- Resaltado del texto buscado con `<mark>`
- Navegacion con teclado (flechas, Enter, Escape)
- Cierre al hacer click fuera

### Login / Registro
- Drawer lateral con tabs (Iniciar sesion / Registrarse)
- Validacion en tiempo real de email y contrasena
- Toggle mostrar/ocultar contrasena
- Barra de fortaleza de contrasena (4 niveles)
- Flujo "Olvide mi contrasena" con sub-panel
- Sesion persistida en `localStorage`
- Panel de usuario logueado con menu de cuenta
- Boton alternativo: ingresar via TiendaNube

### Checkout (3 pasos)
- **Paso 1 — Entrega**: codigo postal + calculo de envio
- **Paso 2 — Pago**: tarjeta con formateo automatico de numero/vencimiento/CVV, o transferencia/efectivo
- **Paso 3 — Confirmacion**: numero de pedido generado localmente
- Cupones: `FIT10` (10%) / `BIENVENIDO` (15%) / `KETO20` (20%)
- Validacion campo a campo antes de avanzar
- Envio gratis automatico en pedidos >= $250.000
- Boton "Comprar en TiendaNube" como alternativa

### Hero Slider
- Autoplay cada 5.2 segundos
- Navegacion por dots y flechas
- Swipe tactil en mobile via Touch Events API
- Re-trigger de animaciones CSS al cambiar slide

### Otras funcionalidades
- Announcement bar con rotacion automatica de mensajes
- Header sticky con elevacion al hacer scroll
- Formulario de contacto con validacion
- Scroll suave nativo a anclas
- Animaciones de entrada por `IntersectionObserver`
- Nav link activo segun seccion visible
- Cookie banner con persistencia en localStorage
- Toast notifications globales

---

## Rendimiento

| Optimizacion | Implementacion |
|---|---|
| Zero JS dependencies | Sin npm, sin bundler |
| Lazy loading | `loading="lazy"` en todas las imagenes de producto |
| Debounce en busqueda | 160ms, sin requests innecesarios |
| Animaciones no bloqueantes | `IntersectionObserver` + `requestAnimationFrame` |
| CSS contenido | Custom Properties, sin utility-class bloat |
| Fonts optimizadas | `font-display: swap` via Google Fonts CDN |

---

## Despliegue en GitHub Pages

```bash
# 1. Inicializar repo
git init
git remote add origin https://github.com/BarbaraCipolla6/brava-glutenfree.git

# 2. Commit inicial
git add .
git commit -m "Initial commit — BRAVA Gluten Free"

# 3. Push
git push -u origin main

# 4. Activar GitHub Pages
# GitHub → Settings → Pages → Source: main / root
```

### Workflow seguro (evitar conflictos de merge)

GitHub Pages usa servidores Linux (case-sensitive). Antes de cada push:

```bash
# Siempre primero
git pull --rebase origin main

# Resolver conflictos si los hay, luego:
git add .
git commit -m "descripcion del cambio"
git push
```

> **Aviso:** Los marcadores de conflicto Git (`<<<<<<< HEAD`) dentro de un archivo `.css` o `.html` invalidan completamente el archivo para el navegador. Siempre verificar con `git diff --check` antes de hacer push.

---

## Integracion con TiendaNube

El sitio convive con la tienda oficial. Los botones de "Comprar en TiendaNube" redirigen al checkout nativo de la plataforma.

| Destino | URL |
|---|---|
| Tienda | `thefitcakefactory.mitiendanube.com` |
| Login | `thefitcakefactory.mitiendanube.com/account/login/` |
| Cuenta | `thefitcakefactory.mitiendanube.com/account/` |

---

## Estructura del CSS

```
styles.css (~46 KB)
|-- CSS Custom Properties (design tokens)
|-- Reset & Base
|-- Scrollbar personalizado
|-- Announcement Bar
|-- Header sticky
|-- Logo tipografico (BRAVA)
|-- Nav desktop + Mobile menu
|-- Hero Slider + Hero Logo Slide
|   |-- Animacion heroLogoIn
|   +-- Animacion logoPulse (glow breathing)
|-- Services / Info Banners
|-- Welcome Section
|-- Products Grid + Product Cards
|-- Variant Buttons
|-- Categories Banner
|-- Institutional Section
|-- Promo Banner
|-- News Cards
|-- Contact Section
|-- Footer (logo tipografico, social, nav, pagos)
|-- Cart Drawer
|-- Search Bar + Live Results
|-- Modal Overlay (compartido)
|-- Login Drawer + Forms
|   |-- Floating labels
|   |-- Password strength bar
|   +-- User menu (sesion activa)
+-- Responsive (768px / 1024px)
```

---

## Proximos pasos sugeridos

- [ ] Imagenes reales de productos salados (tartas, empanadas, pizzas)
- [ ] Conectar formulario de contacto a Formspree o EmailJS
- [ ] Autenticacion real con TiendaNube OAuth
- [ ] Filtros de categoria funcionales en la grilla
- [ ] Integrar MercadoPago Checkout Pro en el flujo de pago
- [ ] PWA manifest + service worker para funcionamiento offline

---

## Licencia

Proyecto privado · (c) 2024 BRAVA Gluten Free by The Fit Cake Factory · Buenos Aires, Argentina
