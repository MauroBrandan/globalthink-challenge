# TechStore — Marketplace Challenge

Tienda de electrónicos con listado de productos, búsqueda en tiempo real, favoritos y carrito de compras.

## Stack técnico

- **Next.js 15** — App Router, Server Components, Static Site Generation
- **TypeScript** (strict mode)
- **Zustand** — gestión de estado global (carrito y favoritos)
- **CSS Modules** — estilos encapsulados por componente
- **Vitest** + **Testing Library** — tests unitarios y de componente
- **pnpm** — gestor de paquetes

## Cómo levantar el proyecto

```bash
pnpm install
pnpm dev
```

La app estará disponible en [http://localhost:3000](http://localhost:3000).

## Testing

```bash
pnpm test       # modo watch
pnpm test:run   # corrida única (CI)
```

El setup usa **Vitest** + **@testing-library/react** + **happy-dom**. Vitest comparte la pipeline de Vite, así que los mismos paths del `tsconfig` (`@/*`) y los CSS Modules funcionan sin configuración extra. `happy-dom` es más liviano que `jsdom` y suficiente para componentes que no dependen de APIs raras del browser.

La cobertura inicial apunta al **corazón de la lógica de negocio** y a un test de componente real para validar que el setup soporta render con React 19:

- `cartStore.test.ts` — `addItem` (nuevo), `addItem` (incrementa existente), `removeItem`, y los selectores `getUniqueCount` / `getTotalPrice`
- `favoritesStore.test.ts` — `toggleFavorite` agrega y luego remueve
- `Rating.test.tsx` — el componente expone el rating con `aria-label` accesible (`role="img"`)

Los tests de los stores resetean estado en `beforeEach` con `useStore.setState(...)` para evitar fugas entre tests, y `setup.ts` corre `cleanup()` después de cada test para desmontar el árbol de React.

## Decisiones técnicas

### Zustand en lugar de Context/Redux

Zustand no requiere Provider, tiene cero boilerplate y su API basada en hooks es directa. Para un estado de carrito y favoritos sin necesidad de middleware complejo, es la elección más liviana. El store vive fuera del árbol de React, lo que simplifica el acceso desde cualquier componente.

### Server Components para la home y el detalle

Las páginas `page.tsx` son Server Components que fetchen datos en el servidor. Esto elimina waterfalls de cliente, reduce el JS enviado al browser y permite que los motores de búsqueda indexen el contenido directamente — sin necesidad de SSR manual ni estrategias de hidratación custom.

### CSS Modules

Los estilos están encapsulados por componente con CSS Modules. Sin runtime cost (a diferencia de CSS-in-JS), sin colisiones de clase, y con compatibilidad nativa con SSR. Los nombres de clase usan camelCase siguiendo la convención de Next.js.

### `number[]` en lugar de `Set` para favoriteIds

`Set` no es serializable a JSON de forma directa, lo que complica la persistencia (localStorage, Zustand devtools). Un array de números es serializable nativamente y las operaciones de include/filter son suficientes para la escala del proyecto.

### Persistencia con `zustand/middleware/persist` + `hasHydrated` flag

Tanto el carrito como los favoritos persisten en `localStorage` usando el middleware `persist` de Zustand. Refrescar la página o volver al día siguiente no pierde el estado del usuario.

El detalle no obvio: con Next.js App Router, aplicar `persist` directamente provoca un **hydration mismatch**. El servidor renderiza HTML sin acceso a `localStorage`, mientras que el cliente arranca con el estado ya rehidratado. React detecta la diferencia, escupe un warning rojo y descarta el HTML del servidor.

La primera intuición es `skipHydration: true` + un componente cliente que dispara `rehydrate()` desde un `useEffect`. Funciona en condiciones controladas, pero es **frágil**: depende del orden exacto en que React procesa los effects durante la hidratación, y ese orden puede romperse con commits progresivos, microtasks del thenable interno de zustand, o quirks del bundler.

La solución robusta es expandir cada store con un flag `hasHydrated: boolean` que arranca en `false` y solo pasa a `true` desde el callback `onRehydrateStorage` — es decir, **después** de que persist confirmó que el merge desde storage terminó. Los componentes consumidores leen ese flag y, mientras esté `false`, ignoran el state real del store (favoritos siempre vacíos, carrito en cero). De esta forma el server y el primer render del cliente coinciden por construcción, sin importar cuándo o en qué orden corren los effects. Cuando el rehydrate finaliza, el store actualiza `hasHydrated` y los datos en la misma operación atómica, así que el re-render ve un estado consistente sin parpadeos intermedios.

`partialize` excluye `hasHydrated` de lo que se serializa: es un flag de runtime, no data del usuario, y debe arrancar en `false` en cada carga.

### `ImageWithFallback` wrapper

Next.js `<Image>` no expone un `onError` limpio para manejar URLs rotas de terceros. El wrapper `ImageWithFallback` encapsula el estado local del `src` y cambia al fallback SVG ante cualquier error de carga, sin afectar el resto del árbol.

### Generación estática de rutas de producto

`generateStaticParams` pre-genera todas las rutas `/producto/[id]` en build time. Las páginas de detalle no necesitan servidor — se sirven como HTML estático desde CDN, con el tiempo de respuesta más bajo posible.

## Desarrollo con IA

Este proyecto fue implementado usando **Claude Code** con el workflow **SDD (Spec-Driven Development)**.

### Flujo de trabajo

El proceso se organizó en fases orquestadas por un agente coordinador:

1. **Exploración** — análisis del challenge y detección de patrones en el stack
2. **Propuesta** — definición de arquitectura, componentes y flujo de datos
3. **Specs** — escenarios concretos por feature (product-listing, product-detail, cart-management, favorites)
4. **Design** — decisiones técnicas documentadas con tradeoffs
5. **Tasks** — checklist de implementación por fase (9 fases, 31 tareas)
6. **Apply** — sub-agentes de implementación ejecutando por batches
7. **Verify** — validación contra specs

### División de responsabilidades

| Humano | IA |
|--------|-----|
| Definición del challenge y criterios de aceptación | Exploración del codebase y detección de patrones |
| Revisión de specs y diseño | Escritura de specs, tasks y código |
| Decisiones de arquitectura aprobadas | Implementación de componentes y lógica |
| Validación final del output | Type-checking y verificación contra specs |

### Validación del output

- TypeScript strict mode sin `any` — verificado con `npx tsc --noEmit`
- Revisión manual de specs contra implementación
- Verificación de convenciones (naming, estructura, imports con alias `@/`)
