type Handler = (
  entries: IntersectionObserverEntry[],
  observer: IntersectionObserver
) => void;

type ValueObject = {
  handler: Handler;
  options?: IntersectionObserverInit;
  once?: boolean;
  immediate?: boolean;
};

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive("intersect", {
    mounted(el: HTMLElement, binding: DirectiveBinding<Handler | ValueObject>) {
      const value = binding.value;
      let handler: Handler | null = null;
      let options: IntersectionObserverInit = {
        root: null,
        rootMargin: "0px",
        threshold: 0,
      };
      let once = false;
      let immediate = false;

      if (typeof value === "function") {
        handler = value as Handler;
      } else if (value && typeof value === "object") {
        handler = (value as ValueObject).handler;
        options = { ...options, ...(value as ValueObject).options };
        once = Boolean((value as ValueObject).once);
        immediate = Boolean((value as ValueObject).immediate);
      }

      if (binding.modifiers && binding.modifiers.once) once = true;

      if (!handler) {
        console.warn(
          `[v-intersect] Missing handler for v-intersect on element: `,
          el
        );
        return;
      }

      const observer = new IntersectionObserver((entries, obs) => {
        try {
          handler!(entries, obs);
        } catch (err) {
          console.error("[v-intersect] error in handler", err);
        }

        if (once) {
          const anyIntersecting = entries.some((e) => e.isIntersecting);
          if (anyIntersecting) {
            obs.unobserve(el);
            (el as any).__v_intersect_removed = true;
          }
        }
      }, options);

      (el as any).__v_intersect_observer = observer;
      (el as any).__v_intersect_handler = handler;

      observer.observe(el);

      if (immediate) {
        const rect = el.getBoundingClientRect();
        const inView =
          rect.top <
          (window.innerHeight || document.documentElement.clientHeight);

        if (inView) {
          try {
            const entry = {
              time: performance.now(),
              rootBounds: null,
              boundingClientRect: rect,
              intersectionRect: rect,
              isIntersecting: true,
              intersectionRatio: 1,
              target: el,
            } as IntersectionObserverEntry;

            handler([entry], observer);
            if (once) {
              observer.unobserve(el);
              (el as any).__v_intersect_removed = true;
            }
          } catch (error) {
            // eslint-disable-next-line no-console
            console.error("[v-intersect] immediate handler error", error);
          }
        }
      }
    },

    updated(el: HTMLElement, binding: DirectiveBinding<Handler | ValueObject>) {
      const currentHandler = (el as any).__v_intersect_handler;
      const newVal = binding.value;
      const newHandler =
        typeof newVal === "function" ? newVal : newVal && newVal.handler;

      if (currentHandler !== newHandler) {
        (el as any).__v_intersect_handler = newHandler;
      }

      // If observer options changed, recreate observer (simple approach)
      const observer: IntersectionObserver | undefined = (el as any)
        .__v_intersect_observer;
      const newOptions = typeof newVal === "object" && newVal?.options;

      // Very small heuristic: if new options exist and differ, recreate observer
      if (observer && newOptions) {
        // disconnect old
        observer.unobserve(el);
        observer.disconnect();
        delete (el as any).__v_intersect_observer;
        // Remount logic will run? We re-create inline for simplicity
        // Create a fresh observer using the mounted code flow (duplicate logic kept intentionally small)
        const handler = typeof newVal === "function" ? newVal : newVal.handler;
        const opts = {
          root: null,
          rootMargin: "0px",
          threshold: 0,
          ...(newOptions as IntersectionObserverInit),
        };
        const once = Boolean(typeof newVal === "object" && newVal?.once);
        const obs = new IntersectionObserver((entries, _) => {
          try {
            handler(entries, obs as IntersectionObserver);
          } catch (error) {
            console.error(error);
          }

          if (once && entries.some((e) => e.isIntersecting)) {
            obs.unobserve(el);
            (el as any).__v_intersect_removed = true;
          }
        }, opts);

        (el as any).__v_intersect_observer = obs;
        obs.observe(el);
      }
    },

    unmounted(el: HTMLElement) {
      const observer: IntersectionObserver | undefined = (el as any)
        .__v_intersect_observer;
      if (observer && !(el as any).__v_intersect_removed) {
        observer.unobserve(el);
        observer.disconnect();
      }
      delete (el as any).__v_intersect_observer;
      delete (el as any).__v_intersect_handler;
      delete (el as any).__v_intersect_removed;
    },
  });
});
