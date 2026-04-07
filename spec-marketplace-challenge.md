# SPEC: Prueba Técnica Frontend React SSR

## Resumen del proyecto

E-commerce de productos electrónicos construido con Next.js (App Router), TypeScript y CSS Modules. La app permite listar productos, buscarlos, marcarlos como favoritos, ver su detalle y gestionar un carrito de compras.

## Stack técnico

- **Framework**: Next.js 15+ (App Router)
- **Lenguaje**: TypeScript (strict mode)
- **Estilos**: CSS Modules (CSS puro, sin librerías de componentes)
- **Estado global**: Zustand (carrito + favoritos)
- **Datos**: Mock data desde `articles.json`, simulando fetch con delay

## Arquitectura

### Estrategia de rendering

- **Server Components** para el layout principal, header estático y carga inicial de productos
- **Client Components** solo donde hay interactividad: búsqueda, favoritos, carrito, botones de acción
- Usar `"use client"` solo en los componentes que lo necesiten, mantener el tree lo más server-side posible

### Estructura de carpetas

```
src/
├── app/
│   ├── layout.tsx              # Root layout (Server Component)
│   ├── page.tsx                # Home - Lista de productos (Server Component)
│   ├── producto/
│   │   └── [id]/
│   │       └── page.tsx        # Detalle del producto (Server Component)
│   └── globals.css             # Variables CSS globales y reset
├── components/
│   ├── Header/
│   │   ├── Header.tsx          # Server Component wrapper
│   │   ├── Header.module.css
│   │   └── CartIcon.tsx        # Client Component (badge con contador)
│   ├── SearchBar/
│   │   ├── SearchBar.tsx       # Client Component (input controlado)
│   │   └── SearchBar.module.css
│   ├── ProductGrid/
│   │   ├── ProductGrid.tsx     # Client Component (recibe productos filtrados)
│   │   └── ProductGrid.module.css
│   ├── ProductCard/
│   │   ├── ProductCard.tsx     # Client Component (favorito toggle)
│   │   ├── ProductCard.module.css
│   │   └── FavoriteButton.tsx  # Client Component
│   ├── ProductDetail/
│   │   ├── ProductDetail.tsx   # Client Component (botón comprar)
│   │   └── ProductDetail.module.css
│   ├── Cart/
│   │   ├── CartPopup.tsx       # Client Component
│   │   ├── CartPopup.module.css
│   │   ├── CartItem.tsx        # Client Component
│   │   ├── CartItem.module.css
│   │   ├── EmptyCart.tsx
│   │   └── EmptyCart.module.css
│   ├── Rating/
│   │   ├── Rating.tsx          # Componente de estrellas reutilizable
│   │   └── Rating.module.css
│   └── EmptyState/
│       ├── EmptyState.tsx      # Estado vacío de búsqueda
│       └── EmptyState.module.css
├── stores/
│   ├── cartStore.ts            # Zustand store del carrito
│   └── favoritesStore.ts       # Zustand store de favoritos
├── data/
│   ├── articles.json           # Mock data
│   └── api.ts                  # Funciones que simulan fetch con delay
├── types/
│   └── index.ts                # Tipos TypeScript compartidos
└── utils/
    └── formatPrice.ts          # Utilidades (formateo de precio, etc.)
```

## Rutas

### `/` — Lista de productos

**Layout (3 breakpoints según el excalidraw):**

| Breakpoint | Columnas de grilla | Ancho          |
| ---------- | ------------------ | -------------- |
| Mobile     | 1 columna          | < 768px        |
| Tablet     | 3 columnas         | 768px - 1199px |
| Desktop    | 5 columnas         | ≥ 1200px       |

**Componentes en la página:**

1. **Header**: Título de la tienda + ícono de carrito con badge (cantidad de productos distintos)
2. **SearchBar**: Label "Buscar", input con placeholder "Ingrese un nombre", contador de resultados ("10 productos" / "0 productos")
3. **ProductGrid**: Grilla responsive de ProductCards
4. **EmptyState**: Se muestra cuando el filtro no encuentra resultados. Incluye imagen ilustrativa, título "No se encontraron productos" y texto descriptivo

**Comportamiento:**

- El filtro de búsqueda es en tiempo real (onChange), sin botón de submit
- Filtra por título del producto (case insensitive, partial match)
- El contador de productos se actualiza con el filtro
- Los favoritos persisten mientras la app esté abierta (Zustand, sin localStorage)

### `/producto/[id]` — Detalle del producto

**Layout:**

- **Mobile**: Todo en una columna (imagen arriba, info abajo, descripción al final)
- **Tablet**: Imagen grande arriba, info y descripción abajo
- **Desktop**: Layout de 2 columnas — imagen a la izquierda, info a la derecha (título, rating con estrellas y número, precio, botón "Comprar"). Descripción completa debajo

**Componentes en la página:**

1. **Header**: Mismo header global
2. **Botón volver**: Navega de vuelta al listado
3. **Imagen del producto**: Grande, destacada
4. **Info**: Título, rating (estrellas + número), precio, botón "Comprar" (agrega al carrito)
5. **Descripción**: Texto completo del producto

**Comportamiento:**

- El botón "Comprar" agrega el producto al carrito (si ya existe, incrementa cantidad)
- Feedback visual al agregar (opcional: toast o animación en el ícono del carrito)
- El botón volver usa `router.back()` o `<Link href="/">`

## Componentes — Especificaciones

### Header

- Posición fixed o sticky en top
- Título/logo de la tienda a la izquierda
- Ícono de carrito a la derecha con badge numérico
- El badge muestra cantidad de productos **distintos** en el carrito
- El badge se oculta si el carrito está vacío
- Click en el ícono abre/cierra el CartPopup

### ProductCard

- Imagen del producto (con fallback si la URL falla)
- Título (Headline) — clickeable, navega al detalle
- Categoría (Subhead)
- Descripción truncada (3 líneas max, con ellipsis CSS)
- Precio formateado
- Rating con estrellas (componente Rating)
- Botón de favorito (corazón lleno/vacío)
- Hover effect sutil

### Rating

- Componente reutilizable
- Recibe `rating: number` (1-5)
- Muestra estrellas llenas/vacías según el valor
- Muestra el número al lado (ej: "4.5")
- Implementar con SVG o caracteres unicode para las estrellas

### CartPopup

- Popup/dropdown anclado al ícono del carrito en el header
- Botón "x" para cerrar
- **Estado vacío**: Ícono ilustrativo, texto "Tu carrito está vacío", texto secundario, botón "Seguí comprando" que cierra el popup
- **Con items**: Lista de CartItems
- Click fuera del popup lo cierra
- Overlay o backdrop sutil

### CartItem

- Thumbnail del producto (imagen pequeña)
- Nombre del producto
- Precio unitario
- Botones "-" y "+" para modificar cantidad
- Cantidad actual entre los botones
- Ícono de eliminar (basura)
- Si la cantidad llega a 0 con "-", se elimina del carrito

### EmptyState (búsqueda sin resultados)

- Imagen/ilustración centrada
- Título: "No se encontraron productos"
- Texto: "No hay productos que coincidan con tu búsqueda. Intenta ajustar tus filtros o verifica que el nombre que estás buscando sea correcto."

## Stores (Zustand)

### cartStore

```typescript
interface CartItem {
	product: Product
	quantity: number
}

interface CartStore {
	items: CartItem[]
	addItem: (product: Product) => void // Agrega o incrementa
	removeItem: (productId: number) => void // Elimina del carrito
	updateQuantity: (productId: number, quantity: number) => void
	getUniqueCount: () => number // Productos distintos
	getTotalPrice: () => number // Precio total
	clearCart: () => void
}
```

### favoritesStore

```typescript
interface FavoritesStore {
	favoriteIds: Set<number> // O number[] para serialización
	toggleFavorite: (productId: number) => void
	isFavorite: (productId: number) => boolean
}
```

Inicializar favoritos con los productos que tienen `fav: true` en el JSON.

## Data layer

### types/index.ts

```typescript
interface Product {
	id: number
	titulo: string
	descripcion: string
	precio: number
	imagen: string
	fav?: boolean
	rating: number
	categoria: string
}
```

### data/api.ts

Funciones que simulan llamadas a API:

```typescript
// Simula latencia de red
async function getProducts(): Promise<Product[]> // delay de 500ms
async function getProductById(id: number): Promise<Product | null> // delay de 300ms
```

Importan los datos de `articles.json` y agregan un delay artificial con `setTimeout` wrapeado en una Promise.

## Diseño visual

### Dirección estética

Estilo **clean e-commerce moderno**: fondo claro, cards con sombras sutiles, tipografía legible, acentos de color en acciones principales (botones de compra, favoritos). Inspirado en tiendas como MercadoLibre (que es lo que el excalidraw sugiere con el formato de precio y detalles).

### Variables CSS globales (globals.css)

Definir un sistema de design tokens:

- Colores: primary, secondary, background, surface, text, text-secondary, border, error, success
- Tipografía: font-family, tamaños (sm, base, lg, xl, 2xl), line-heights, font-weights
- Espaciado: escala consistente (4px, 8px, 12px, 16px, 24px, 32px, 48px)
- Border radius: sm, md, lg
- Sombras: sm, md, lg
- Breakpoints como referencia en comentarios (no se pueden usar variables CSS en media queries)
- Transiciones: duración y easing por defecto

### Responsive breakpoints

```css
/* Mobile first */
/* Tablet: @media (min-width: 768px) */
/* Desktop: @media (min-width: 1200px) */
```

### Imágenes

- Usar `next/image` para optimización automática
- Fallback con `onError` para imágenes rotas (varias URLs del JSON están caídas)
- Placeholder mientras carga (blur o skeleton)
- Aspect ratio consistente en las cards

## Extras y diferenciales

### Obligatorios (del enunciado)

- [x] Lista de artículos con datos mockeados simulando API
- [x] Marcar/desmarcar favoritos
- [x] Filtrar por título
- [x] Detalle del artículo al hacer click
- [x] Botón volver al listado
- [x] Botón agregar al carrito en detalle
- [x] Ícono carrito en header con contador de productos distintos
- [x] Popup del carrito con listado de items
- [x] Eliminar producto del carrito
- [x] Botones +/- para cantidad
- [x] README con instrucciones para levantar el proyecto

### Diferenciales sugeridos

- **Loading states**: Skeletons o spinners durante la simulación de carga
- **Animaciones**: Transiciones suaves en el popup del carrito, hover en cards, toggle de favoritos
- **Accesibilidad**: Roles ARIA, focus management en el popup, navegación por teclado
- **SEO**: Metadata dinámica en la página de detalle con `generateMetadata`
- **Error handling**: Fallback de imágenes rotas, producto no encontrado (404)
- **Deploy**: Desplegar en Vercel (es opcional pero lo piden como "deseable")

### Documentación en README

- Cómo levantar el proyecto (instalación, dev server)
- Decisiones técnicas (por qué Zustand, Server Components, CSS Modules)
- Sección "Desarrollo con IA": describir brevemente el flujo de trabajo con Claude Code (orquestador + subagentes), qué decisiones fueron humanas vs. asistidas, y cómo se validó el output

## Criterios de calidad

- TypeScript strict, sin `any`
- Componentes pequeños y con responsabilidad única
- CSS Modules con naming descriptivo (camelCase)
- Sin warnings en consola
- Responsive funcional en los 3 breakpoints
- Imágenes optimizadas con next/image
- Git: commits atómicos con mensajes descriptivos
