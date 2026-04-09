# Engineering Process

Este documento describe cómo fue desarrollado el proyecto: el flujo de trabajo, qué herramientas usé, y cómo se distribuyó el trabajo entre mí y la IA.

> **Nota sobre el scope.** Soy consciente de que aplicar un flujo formal como SDD a un challenge de este tamaño puede parecer overkill. Para un proyecto más chico como este, el mismo proceso se puede correr con menos pasos y fases más livianas, no es "todo o nada". La razón por la que lo hice así es que el challenge no era mi objetivo en sí: mi objetivo es mostrar **cómo trabajo en proyectos reales**, donde el stack y el manejo de herramientas de IA importan tanto como la feature que se está construyendo. Y aclaro algo importante: tener este flujo ya armado de antes hace que el overhead sea mínimo. Resolver el challenge me tomó un par de horas. Más rápido que si lo hubiera hecho con IA sin SDD (prompts sueltos, idas y vueltas, inconsistencias que corregir después), y obvio que mucho más rápido que si lo hubiera hecho sin IA directamente. Este documento existe para que quede claro el proceso detrás del código, no para inflar el proyecto.

---

## 1. Spec-Driven Development (SDD)

El flujo que uso se llama **Spec-Driven Development**. La idea central:

> Antes de escribir código, el problema tiene que estar descrito formalmente. Un LLM produce mejor output cuando las instrucciones son precisas. Si el input es vago, el output es vago.

El flujo tiene siete fases, cada una con entregables concretos:

```
explore → propose → spec → design → tasks → apply → verify
```

Cada fase la ejecuta un **sub-agente especializado**. Un **orquestador** coordina el flujo: lanza cada sub-agente con el contexto que necesita, recibe el resultado, y decide si avanzar o pedir iteración. Yo no escribo prompts uno a uno — opero a nivel del orquestador, definiendo el problema y revisando los entregables.

### Por qué sub-agentes en vez de una sola conversación

Una conversación larga con un LLM acumula contexto hasta saturar la ventana. Cuando eso pasa, el modelo pierde precisión: olvida decisiones tempranas, repite trabajo, introduce inconsistencias. Los sub-agentes resuelven esto con **contextos aislados**: cada uno arranca fresco con la información que necesita para su fase, y devuelve un entregable concreto. El orquestador mantiene el hilo global.

Es el mismo principio de la programación modular aplicado al trabajo cognitivo: responsabilidad única por agente, interfaces claras entre fases.

---

## 2. Las fases

### Explore
Analiza el enunciado, identifica requisitos funcionales y no funcionales, explora referencias del stack (Next.js 16 App Router, Zustand + SSR, CSS Modules) y devuelve un reporte de "qué hay que saber antes de diseñar esto".

### Propose
Propone opciones de arquitectura con tradeoffs: para el estado global, Context vs Redux vs Zustand; para rendering, Server Components vs Client; para testing, Jest vs Vitest. Acá elijo yo despues de analizar las opciones propuestas.

### Spec
Specs en formato BDD-ish por feature. Ejemplo del carrito:

```
GIVEN un usuario en la página de detalle de un producto
WHEN hace click en "Comprar"
THEN el producto se agrega al carrito
AND el contador del header se incrementa en 1
AND si el producto ya estaba en el carrito, solo aumenta la cantidad
```

Las specs se vuelven la fuente de verdad contra la cual se valida el código en la fase de verify.

### Design
Baja las decisiones arquitectónicas al detalle técnico. Acá aparecieron los problemas no obvios de este proyecto — por ejemplo, el issue de hidratación de Zustand persist con App Router, y el patrón del flag `hasHydrated` como solución robusta (ver [ARCHITECTURE.md](./ARCHITECTURE.md)).

### Tasks
Rompe el design en una checklist ejecutable. Cada tarea es lo suficientemente chica para implementarse y verificarse de forma independiente.

### Apply
Implementación de las tareas, en batches paralelos cuando son independientes. Si las fases anteriores estuvieron bien hechas, esta fase es casi mecánica.

### Verify
Compara cada spec contra el código real y genera un reporte de cobertura + issues.

---

## 3. División del trabajo

| Responsabilidad | Yo | IA |
|---|---|---|
| Definir el problema y criterios de éxito | ✅ | |
| Elegir stack y arquitectura | ✅ | Propone opciones |
| Escribir specs | Revisa | ✅ |
| Detectar problemas técnicos no obvios | Valida | ✅ Propone |
| Decidir frente a tradeoffs | ✅ | Muestra alternativas |
| Escribir código | Revisa | ✅ |
| Commits atómicos con conventional commits | Dirige | Ejecuta |
| Decidir scope (qué NO hacer) | ✅ | |

Las decisiones con impacto a largo plazo — stack, arquitectura, patrones, alcance — pasan por revisión mía. La IA escribe la mayor parte del código, pero no elige qué código escribir.

---

## 4. Ejemplos concretos de este proyecto

### El patrón `hasHydrated`

En la fase de design, el agente detectó que `persist` + SSR iba a romper la hidratación. Propuso dos caminos: `skipHydration` + rehidratar en `useEffect` (frágil, depende del orden de los effects), o un flag `hasHydrated` con gate en los consumidores y rehidratación atómica vía `onRehydrateStorage` (robusta).

Elegí la segunda porque conocía por qué la primera falla en escenarios con commits progresivos. El agente propuso la solución; la validé con criterio propio. Si hubiera aceptado la primera, el bug habría aparecido recién en producción.

### El bug de persistir `hasHydrated`

Primera iteración del store: el agente incluía `hasHydrated` en lo que se serializaba a `localStorage`. Detecté que eso rompe el propio mecanismo — si el flag persiste como `true`, la próxima carga arranca en `true` y el gate no protege nada. Agregué `partialize` para excluirlo. Corrección humana sobre output de IA.

### No hacer E2E

En la fase de tasks, el agente propuso Playwright. Lo saqué del scope: para un challenge de este tamaño, E2E genera más ruido que señal — requiere CI adicional, tiempo de tooling, y en un proyecto sin backend real termina validando mocks. Dónde poner el límite del testing es una decisión de scope que no delego.

### El script anti-flash del theme

Durante el design del dark mode, consideramos un `themeStore` de Zustand. Lo descarté porque el tema tiene que resolverse antes del primer paint, y React no está ahí todavía. La única solución correcta es un script síncrono inline en el `<head>`. Meter un store encima era complejidad sin valor.

---

## 5. Herramientas

- **Claude Code** — CLI con soporte nativo para sub-agentes, memoria persistente y hooks.
- **SDD workflow** — conjunto de sub-agentes que implementa el flujo descripto arriba.
- **Memoria persistente (Engram)** — contexto del proyecto que sobrevive a compactaciones y reinicios de sesión.
- **Git con conventional commits** — cada commit es atómico y describe el "por qué". El `git log` del repo cuenta la historia del proyecto.

---

Para el detalle técnico de cada decisión (rendering, estado, persistencia, dark mode, testing, tradeoffs), ver **[ARCHITECTURE.md](./ARCHITECTURE.md)**.
