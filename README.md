## Nuxt Custom Directives

This repository contains a minimal Nuxt 3 application that showcases two custom Vue directives registered globally via `app/plugins`:

- `v-intersect-directive.ts` – a powered-up wrapper around the native `IntersectionObserver` API.
- `v-ripple-directive.ts` – a lightweight material-style ripple effect for any clickable element.

Each plugin is automatically loaded by Nuxt (files in `app/plugins` are registered as plugins by convention), so you can use the directives anywhere in your Vue components without additional imports.

---

## `v-intersect` Directive (`app/plugins/v-intersect-directive.ts`)

**Purpose**  
Run logic when an element enters/leaves the viewport, with sensible defaults and safety guards.

**Binding Value**

| Shape | Description |
| --- | --- |
| `function(entries, observer)` | Simplest form; receives the native `IntersectionObserver` callback signature. |
| `{ handler, options?, once?, immediate? }` | Advanced object for configuring observer options and behavior. |

**Options**

- `options` – any `IntersectionObserverInit` fields (`root`, `rootMargin`, `threshold`).
- `once` – stops observing after the first intersecting entry (can also be set via the `v-intersect.once` modifier).
- `immediate` – if `true`, the handler runs instantly for elements already in view on mount.

**Example**

```vue
<section
  v-intersect.once="{
    handler(entries) {
      if (entries.some(entry => entry.isIntersecting)) {
        animateSection();
      }
    },
    options: { threshold: 0.25 },
    immediate: true
  }"
/>
```

The directive stores its observer instance on the element (`__v_intersect_observer`) so it can clean up automatically during `unmounted`, preventing leaks.

---

## `v-ripple` Directive (`app/plugins/v-ripple-directive.ts`)

**Purpose**  
Add a pointer-driven ripple animation that adapts to the background color of the host element.

**Binding Value**

- `true` / omitted → use defaults.
- `{ color?, centered?, class? }` → customize the ripple.

**Behavior**

- Determines the background color via `getComputedStyle` and picks a contrasting ripple color if you don’t supply one (bright backgrounds get a dark ripple and vice versa).
- Forces the host element to be `position: relative` (if it was `static`) and `overflow: hidden` so the ripple stays clipped.
- Creates a `<span.v-ripple>` on `pointerdown`, animates it with CSS transitions, then removes it after the fade-out.
- Stores a cleanup callback on the element (`__v_ripple_cleanup__`) to remove the event listener when unmounted.

**Example**

```vue
<button
  class="px-4 py-2 rounded bg-primary text-white"
  v-ripple="{ centered: true, color: 'rgba(255,255,255,0.2)' }"
>
  Click me
</button>
```

---

## Development

```bash
pnpm install
pnpm dev
```

Nuxt will automatically include any additional directives you drop in `app/plugins`, so feel free to extend this playground with more custom behavior.

