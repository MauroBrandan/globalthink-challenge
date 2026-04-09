# Architecture & Technical Decisions

Este documento explica **cómo** está construido el proyecto y, más importante, **por qué**.

---

## 1. Estrategia de rendering

### Server Components por defecto

Las páginas (`app/page.tsx`, `app/producto/[id]/page.tsx`) son **Server Components**. Fetchean los datos en el servidor (mockeados desde `articles.json` con delay simulado) y mandan HTML ya poblado al browser. Esto tiene tres consecuencias concretas:

1. **Menos JS en el cliente** — el código del listado base no viaja como bundle, solo el HTML renderizado.
2. **Sin waterfalls de cliente** — no hay `useEffect` + `fetch` + spinner. El primer byte ya trae la data.
3. **SEO nativo** — los crawlers ven el contenido sin ejecutar JavaScript.

Los componentes se vuelven **Client Components** (`'use client'`) **únicamente donde hay interactividad**: `ProductListClient` (filtros y búsqueda), `CartPopup`, `FavoriteButton`, `ThemeToggle`, etc. El resto del árbol queda server-side.

### SSG con `generateStaticParams`

Las rutas `/producto/[id]` usan `generateStaticParams` para pre-generar **todas las páginas de detalle en build time**. No hay servidor corriendo para esas rutas: se sirven como HTML estático desde el CDN de Vercel, con el tiempo de respuesta más bajo posible. En un e-commerce real donde el catálogo cambia con frecuencia, esto se combinaría con `revalidate` o tags ISR — la arquitectura lo permite sin cambios estructurales.

### Capa de "API" simulada

`src/data/api.ts` expone `getProducts()` y `getProductById(id)` como funciones `async` con un `setTimeout` artificial. Así tranquilamente se pueden conectar a una API real y **los componentes no cambien una sola línea**. El boundary está definido.

---

## 2. Estado global — Zustand

### Por qué Zustand y no Context/Redux

| Opción  | Boilerplate | Provider | DevTools | Selector granular    | Veredicto                          |
| ------- | ----------- | -------- | -------- | -------------------- | ---------------------------------- |
| Context | Bajo        | Sí       | No       | No (re-render total) | Fine para theming, no para carrito |
| Redux   | Alto        | Sí       | Sí       | Sí                   | Overkill para este scope           |
| Zustand | Mínimo      | **No**   | Sí       | Sí                   | ✅                                 |

Zustand vive **fuera del árbol de React**, así que no necesita `Provider`. Los componentes consumen el store con hooks selectores (`useCartStore((s) => s.items)`) que solo re-renderizan cuando esa parte del store cambia. Para el scope del challenge — carrito y favoritos — es la opción con mejor ratio de potencia/fricción.

### Tres stores separados, no uno monolítico

- `cartStore` — items, cantidades, operaciones
- `favoritesStore` — ids de favoritos
- `toastStore` — mensajes de feedback

Cada store tiene una responsabilidad. Un store único "global" sería más corto de escribir pero acopla conceptos que no tienen nada que ver entre sí.

---

## 3. Persistencia + SSR: el problema no obvio de la hidratación

Este es, probablemente, **el detalle técnico más interesante del proyecto**.

### El problema

Tanto el carrito como los favoritos usan `persist` de Zustand para sobrevivir al refresh. El servidor no tiene `localStorage`, así que en el primer render server-side los stores están vacíos. En el cliente, si `persist` lee `localStorage` inmediatamente, el primer render ya trae el estado persistido. Resultado: **el HTML del servidor dice "carrito vacío" y el primer render del cliente dice "carrito con 3 items"** → React detecta el mismatch, tira un warning rojo y descarta el HTML del servidor. Adiós SSR.

### La solución frágil (que descarté)

`skipHydration: true` + un componente que dispara `rehydrate()` desde un `useEffect`. Parece funcionar, pero **depende del orden exacto en que React procesa los effects durante la hidratación**. Ese orden puede romperse con commits progresivos, microtasks internos del thenable de zustand, o particularidades del bundler.

### La solución robusta (la que implementé)

Cada store expone un flag `hasHydrated: boolean` que arranca en `false`:

```ts
export const useFavoritesStore = create<FavoritesStore>()(
	persist(
		(set, get) => ({
			favoriteIds: initialFavoriteIds,
			hasHydrated: false,
			setHasHydrated: (value) => set({ hasHydrated: value })
			// ...
		}),
		{
			name: 'globalthink-favorites',
			skipHydration: true,
			partialize: (state) => ({ favoriteIds: state.favoriteIds }),
			onRehydrateStorage: () => (state) => {
				state?.setHasHydrated(true)
			}
		}
	)
)
```

Tres piezas clave trabajando juntas:

1. **`skipHydration: true`** — persist no toca `localStorage` en el momento de creación del store.
2. **`StoreHydrator`** — un Client Component montado una vez cerca del root que llama a `.persist.rehydrate()` dentro de un `useEffect`.
3. **`hasHydrated` gate** — los componentes consumidores **ignoran el state real del store mientras `hasHydrated` sea `false`**. El flag se flipea a `true` **dentro del mismo set atómico en el que persist termina de mergear** la data desde storage (vía `onRehydrateStorage`).

El resultado: el servidor y el primer render del cliente siempre ven lo mismo (carrito vacío, favoritos iniciales del JSON) **por construcción**. No importa cuándo corra el `useEffect` del `StoreHydrator`, no importa el orden de commits — el primer render siempre matchea porque el gate bloquea la lectura del estado persistido.

### El detalle fino: `partialize`

`partialize` excluye `hasHydrated` de lo que se serializa a `localStorage`. Es un flag de runtime, no data del usuario, y tiene que arrancar en `false` en cada carga. Si lo persistiera, la segunda vez cargaría directamente en `true` y el gate no serviría.

### Ejemplo de consumo

```ts
const favoriteIds = useFavoritesStore((s) => s.favoriteIds)
const hasHydrated = useFavoritesStore((s) => s.hasHydrated)

const matchesFavorites =
	favoritesOnly && hasHydrated ? favoriteIds.includes(p.id) : true
```

Mientras `hasHydrated` sea `false`, el filtro de favoritos se comporta como si estuviera apagado. No hay parpadeos, no hay mismatch, no hay warnings.

---

## 4. CSS Modules

Elección deliberada sobre Tailwind, styled-components o CSS-in-JS runtime:

- **Zero runtime cost** — los estilos se compilan a CSS estático, no hay código de estilos ejecutándose en el cliente.
- **SSR nativo** — no requiere configuración especial para que los estilos lleguen en el primer HTML.
- **Scoped por archivo** — sin colisiones de clases ni necesidad de convenciones tipo BEM.
- **Compatible con design tokens vía CSS variables** — ver la siguiente sección.

Los nombres de clase usan `camelCase` (convención de Next.js) y cada componente tiene su propio `.module.css` colocado.

### Design tokens en `globals.css`

Todos los valores visuales del proyecto — colores, espaciado, tipografía, radios, sombras, transiciones — viven como **CSS custom properties** en `:root`. Los componentes los consumen vía `var(--token)`. Esto tiene un efecto secundario muy concreto: implementar dark mode fue trivial.

---

## 5. Dark mode sin flash

El modo oscuro es fácil, se pudo implementar dark mode **sin el flash blanco** en el primer paint.

### Cómo funciona

1. **Override via `data-theme`** — `globals.css` define las variables en `:root` para el modo claro y las sobrescribe en `html[data-theme="dark"]`. Cambiar el atributo repinta toda la paleta sin re-renders de React.

2. **Script inline en `<head>`** — antes de que React hidrate, corre un script síncrono que lee `localStorage.theme` (y cae en `prefers-color-scheme` si no hay preferencia guardada) y aplica el atributo. El browser pinta **directamente** con el tema correcto.

```tsx
<script
	dangerouslySetInnerHTML={{
		__html: `
  try {
    var t = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (t === 'dark' || (!t && prefersDark)) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch(e) {}
`
	}}
/>
```

3. **`ThemeToggle`** — un Client Component que lee el atributo actual en `useEffect` y flipea tanto el atributo del `<html>` como `localStorage`.

### Por qué no uso un `themeStore` de Zustand

Lo pensé. Pero el tema se necesita **antes de que React hidrate** para evitar el flash, y Zustand no puede resolver eso. El script inline es la única solución real. Meter un store encima sería complejidad sin valor.

---

## 6. Imágenes

### `ImageWithFallback` wrapper

Varias URLs de imágenes del `articles.json` están rotas (realidad común con catálogos de terceros). Next.js `<Image>` no expone un `onError` que permita cambiar el `src` de forma limpia. El wrapper `ImageWithFallback` encapsula el estado local del `src` y cae en un SVG placeholder ante cualquier error de carga:

```tsx
<ImageWithFallback src={product.imagen} alt={product.titulo} fill />
```

El fallback vive en `public/` como asset estático, así que no hay request extra a un servicio externo cuando se usa.

### `next/image`

Las imágenes válidas se sirven vía `next/image` con:

- Optimización automática (WebP, resize)
- Lazy loading nativo
- Prevención de layout shift con `fill` + contenedor con aspect ratio fijo

---

## 7. Testing

### Stack: Vitest + Testing Library + happy-dom

- **Vitest** en vez de Jest: comparte la pipeline de Vite, así que los paths de `tsconfig.json` (`@/*`) y los CSS Modules funcionan sin configuración extra. Arranca más rápido.
- **happy-dom** en vez de jsdom: más liviano, suficiente para componentes que no dependen de APIs oscuras del browser.
- **@testing-library/react** para render y queries accesibles.

### Qué testeé y por qué

La cobertura apunta al **los mas importante del challenge**:

| Test                     | Qué valida                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `cartStore.test.ts`      | `addItem` (nuevo), `addItem` (incrementa existente), `removeItem`, selectores `getUniqueCount` y `getTotalPrice` |
| `favoritesStore.test.ts` | `toggleFavorite` agrega y luego remueve                                                                          |
| `Rating.test.tsx`        | El componente expone el rating con `aria-label` accesible (`role="img"`)                                         |

Los tests de stores resetean estado con `useStore.setState(...)` en `beforeEach` para evitar fugas entre tests. `setup.ts` corre `cleanup()` después de cada test para desmontar el árbol.

### Lo que NO testeé (y por qué)

No hay tests E2E. Para el scope de un challenge, E2E sería ruido: requiere tooling extra (Playwright/Cypress), más tiempo de CI, y en un proyecto sin backend real termina validando mocks.

---

## 8. Accesibilidad y UX

Cosas pequeñas que hacen diferencia:

- **`aria-label` en botones de íconos** (favoritos, tema, cerrar popup)
- **`role="img"` + `aria-label`** en `Rating` para que lectores de pantalla lean "4.5 de 5 estrellas" en vez de enumerar estrellas vacías
- **Estados vacíos diferenciados**: la misma ruta puede mostrar "no se encontraron productos" (búsqueda sin match) o "todavía no tenés favoritos" (toggle de favorites-only activo sin favoritos) — la copy importa
- **Focus visible** en todos los elementos interactivos
- **Loading states** con `loading.tsx` a nivel de ruta (Suspense boundary nativo de Next.js)
- **Toast feedback** al agregar al carrito
- **`prefers-color-scheme`** como default del tema

---

## 9. TypeScript strict

`strict: true` en `tsconfig.json` y **cero `any` en todo el proyecto**. Tipos compartidos en `src/types/index.ts`. Las props de componentes tienen su interface explícita. La capa de API tipa su retorno con `Promise<Product[]>`. Validado con `tsc --noEmit` antes de cada commit relevante.

---

## 10. Convenciones de código

- **Commits atómicos con Conventional Commits** — `feat(cart):`, `fix(state):`, `test:`, `chore:`, etc. Un commit = un cambio coherente.
- **Paths con alias `@/`** — nada de `../../../components/Foo`. El alias está configurado en `tsconfig.json` y Vitest lo respeta vía `vite-tsconfig-paths`.
- **Componentes colocados** — cada componente tiene su carpeta con `Foo.tsx` + `Foo.module.css`. Fácil de mover, fácil de borrar.
- **Client Components al mínimo** — la directiva `'use client'` se aplica solo donde realmente hay interactividad.
