# GlobalThink Marketplace

E-commerce de productos electrónicos construido con **Next.js 16**, **React 19** y **TypeScript**. Listado de productos con búsqueda en tiempo real, filtros por categoría, ordenamiento, favoritos persistentes, carrito de compras y modo oscuro.

**🚀 Deploy**: https://globalthink-challenge.vercel.app/

![Demo de la app](./public/web.gif)

## Stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript** en modo estricto
- **Zustand** con `persist` middleware para estado global
- **CSS Modules** (sin librerías de componentes)
- **Vitest** + **Testing Library** + **happy-dom**
- **pnpm** como package manager

## Features

- 📋 Listado de productos con grilla responsive (1 / 3 / 5 columnas)
- 🔍 Búsqueda en tiempo real por título
- 🏷️ Filtro por categoría
- ↕️ Ordenamiento por precio y rating
- ❤️ Favoritos persistentes con vista dedicada
- 🛒 Carrito con popup, control de cantidad y persistencia
- 🌓 Modo oscuro con detección de preferencia del sistema
- 🔔 Toasts para feedback de acciones
- ♿ Estados vacíos diferenciados (búsqueda vs. favoritos)
- 🧪 Tests unitarios de stores y componentes
- ⚡ SSG para las rutas de detalle (`generateStaticParams`)

## Levantar el proyecto

```bash
pnpm install
pnpm dev
```

La app queda disponible en [http://localhost:3000](http://localhost:3000).

### Otros scripts

```bash
pnpm build       # build de producción
pnpm start       # servir el build
pnpm lint        # ESLint
pnpm test        # Vitest en modo watch
pnpm test:run    # Vitest corrida única (CI)
```

## Documentación adicional

Este README es el punto de entrada. Para entender más a fondo el proyecto, preparé dos documentos complementarios:

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — decisiones técnicas, tradeoffs y los detalles no obvios de la implementación (estrategia de rendering, persistencia con Zustand en SSR, dark mode sin flash, testing, etc.).
- **[ENGINEERING-PROCESS.md](./ENGINEERING-PROCESS.md)** — cómo se desarrolló el proyecto: el flujo **Spec-Driven Development** con orquestador y sub-agentes, qué decisiones fueron humanas y cuáles delegadas a AI, y por qué este enfoque produce software más robusto que "pedirle código a un LLM".

## Estructura del repositorio

```
src/
├── app/                    # App Router (Server Components por defecto)
│   ├── layout.tsx          # Root layout + script anti-flash del theme
│   ├── page.tsx            # Home — lista de productos (Server Component)
│   └── producto/[id]/      # Detalle con generateStaticParams
├── components/             # Componentes UI (Client Components donde hace falta)
├── stores/                 # Zustand stores: cart, favorites, toast
├── data/                   # Mock data + capa simulada de API
├── types/                  # Tipos TS compartidos
├── utils/                  # Helpers (formatPrice, etc.)
└── test/                   # Setup de Vitest
```
