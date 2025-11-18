interface RippleOptions {
  color?: string;
  centered?: boolean;
  class?: string;
}

function getBrightness(rgb: string): number {
  // expects rgb(r, g, b) or rgba(r,g,b,a)
  const match = rgb.match(/\d+/g)?.map(Number);
  if (!match || match.length < 3) return 255;
  const [r, g, b] = match;
  console.log(match);
  // formula from WCAG
  return ((r || 255) * 299 + (g || 255) * 587 + (b || 255) * 114) / 1000;
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive("ripple", {
    mounted(
      el: HTMLElement,
      binding: DirectiveBinding<RippleOptions | boolean>
    ) {
      const options: RippleOptions =
        typeof binding.value === "object" ? binding.value : {};

      const bgColor = getComputedStyle(el).backgroundColor;
      console.log(bgColor);
      const brightness = getBrightness(bgColor);

      let color =
        options.color ||
        (brightness < 60 ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.2)");

      const centered = options.centered ?? false;

      el.style.position =
        getComputedStyle(el).position === "static"
          ? "relative"
          : el.style.position;
      el.style.overflow = "hidden";

      function createRipple(event: MouseEvent) {
        console.log("asdfds", brightness);
        const rect = el.getBoundingClientRect();

        const ripple = document.createElement("span");
        ripple.className = "v-ripple";
        ripple.style.position = "absolute";
        ripple.style.zIndex = "10";
        ripple.style.borderRadius = "50%";
        ripple.style.transform = "scale(0)";
        ripple.style.opacity = "0.75";
        ripple.style.background = color;
        ripple.style.pointerEvents = "none";
        ripple.style.transition =
          "transform 0.4s ease-out, opacity 0.6s ease-out";

        const size = Math.max(rect.width, rect.height) * 2;
        ripple.style.width = ripple.style.height = `${size}px`;

        const x = centered ? rect.width / 2 : event.clientX - rect.left;
        const y = centered ? rect.height / 2 : event.clientY - rect.top;
        ripple.style.left = `${x - size / 2}px`;
        ripple.style.top = `${y - size / 2}px`;

        el.appendChild(ripple);

        requestAnimationFrame(() => {
          ripple.style.transform = "scale(1)";
          ripple.style.opacity = "0.25";
        });

        setTimeout(() => {
          ripple.style.opacity = "0";
          setTimeout(() => {
            ripple.remove();
          }, 300);
        }, 400);
      }

      el.addEventListener("pointerdown", createRipple);
      (el as any).__v_ripple_cleanup__ = () =>
        el.removeEventListener("pointerdown", createRipple);
    },
    unmounted(el: HTMLElement) {
      const cleanup = (el as any).__v_ripple_cleanup__;
      if (cleanup) cleanup();
      delete (el as any).__v_ripple_cleanup__;
    },
  });
});
