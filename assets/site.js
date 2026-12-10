// Stirwell site: language menu, header state, scroll/pointer parallax and reveal-on-scroll.
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Stacked one-column layouts leave little room between blocks, so motion is toned down there.
  const narrow = window.matchMedia("(max-width: 860px)");

  document.addEventListener("DOMContentLoaded", () => {
    // The root page sends visitors to their language; a choice made here wins over the browser's.
    document.querySelectorAll(".langs a").forEach((link) => link.addEventListener("click", () => {
      try { localStorage.setItem("lang", link.hreflang); } catch { /* storage is blocked: nothing to remember */ }
    }));
    const menu = document.querySelector(".lang");
    document.addEventListener("click", (event) => {
      if (menu?.open && !menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu?.open) {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    });

    const header = document.querySelector(".site-header");
    const revealTargets = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -12% 0px" });
      revealTargets.forEach((el) => io.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add("is-in"));
    }

    // Each moving element shifts by (its anchor's distance from the viewport centre) × speed.
    const movers = [...document.querySelectorAll("[data-speed], [data-speed-x], [data-depth]")].map((el) => {
      const anchor = el.closest("[data-parallax-root]") || el.parentElement;
      return {
        el,
        anchor,
        // A root marked "top" (the first screen) starts at rest when the page is at the top.
        fromTop: anchor.dataset.parallaxRoot === "top",
        speedY: Number(el.dataset.speed) || 0,
        speedX: Number(el.dataset.speedX) || 0,
        depth: Number(el.dataset.depth) || 0,
      };
    });

    const pointer = { x: 0, y: 0 };
    let queued = false;

    const render = () => {
      queued = false;
      header?.classList.toggle("is-scrolled", window.scrollY > 24);
      if (reducedMotion.matches) return;
      const viewportCentre = window.innerHeight / 2;
      const amount = narrow.matches ? 0.4 : 1;
      for (const m of movers) {
        const box = m.anchor.getBoundingClientRect();
        if (box.bottom < -200 || box.top > window.innerHeight + 200) continue;
        const delta = m.fromTop ? box.top : box.top + box.height / 2 - viewportCentre;
        const x = delta * m.speedX * amount + pointer.x * m.depth;
        const y = delta * m.speedY * amount + pointer.y * m.depth;
        m.el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      }
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(render);
    };

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
      queue();
    }, { passive: true });
    reducedMotion.addEventListener?.("change", () => {
      movers.forEach((m) => { m.el.style.translate = ""; });
      queue();
    });
    render();
  });
})();
