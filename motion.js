// Motion layer, inspired by immersive sticker-brand landing pages but kept light:
// GSAP + ScrollTrigger only (~70kb), no 3D. Everything degrades to a static page
// when GSAP fails to load or the visitor prefers reduced motion.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- draggable stickers (work even without GSAP) ----------
  const layer = document.querySelector(".stickers");
  if (layer) {
    let z = 10;
    layer.querySelectorAll(".sticker").forEach(s => {
      let sx, sy, ox, oy, dragging = false;
      s.addEventListener("pointerdown", e => {
        dragging = true; s.setPointerCapture(e.pointerId);
        sx = e.clientX; sy = e.clientY;
        ox = parseFloat(s.dataset.x || 0); oy = parseFloat(s.dataset.y || 0);
        s.style.zIndex = ++z; s.classList.add("lifted");
      });
      s.addEventListener("pointermove", e => {
        if (!dragging) return;
        const x = ox + e.clientX - sx, y = oy + e.clientY - sy;
        s.dataset.x = x; s.dataset.y = y;
        s.style.translate = `${x}px ${y}px`;
      });
      const drop = () => { dragging = false; s.classList.remove("lifted"); layer.classList.add("touched"); };
      s.addEventListener("pointerup", drop);
      s.addEventListener("pointercancel", drop);
    });
  }

  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // ---------- hero: headline rises in, stickers slap on ----------
  const h1 = document.querySelector(".hero h1");
  if (h1) {
    h1.innerHTML = h1.innerHTML.split(/(\s+)/).map(w => w.trim() ? `<span class="w"><span>${w}</span></span>` : w).join("");
    gsap.from(".hero h1 .w > span", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.07, delay: 0.15 });
    gsap.from(".hero-side > *", { y: 20, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.6 });
  }
  gsap.from(".sticker", {
    scale: 1.8, opacity: 0, rotate: () => gsap.utils.random(-40, 40),
    duration: 0.55, ease: "back.out(2.2)", stagger: 0.12, delay: 0.9
  });
  // yonder hero: copy settles in, the painting drifts slower than the page
  if (document.querySelector(".yhero")) {
    // clearProps hands opacity/transform back to CSS so the per-slide fade can run
    gsap.from(".ycopy > *", { y: 24, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.1, clearProps: "opacity,transform" });
    gsap.to(".paint", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".yhero", start: "top top", end: "bottom top", scrub: true } });
  }

  // ---------- marquee speeds up and flips with scroll direction ----------
  const track = document.querySelector(".marquee-track");
  if (track) {
    const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      onUpdate: self => {
        const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
        gsap.to(loop, { timeScale: v || (self.direction > 0 ? 1 : -1), duration: 0.3, overwrite: true });
        gsap.to(loop, { timeScale: self.direction > 0 ? 1 : -1, duration: 1.2, delay: 0.3 });
      }
    });
  }

  // ---------- intro: words light up as you read ----------
  const lead = document.querySelector(".intro p");
  if (lead) {
    lead.innerHTML = lead.textContent.split(" ").map(w => `<span class="lw">${w}</span>`).join(" ");
    gsap.fromTo(".intro .lw", { opacity: 0.16 }, {
      opacity: 1, stagger: 0.05, ease: "none",
      scrollTrigger: { trigger: lead, start: "top 80%", end: "bottom 45%", scrub: true }
    });
  }

  // ---------- drop statement + places postcards ----------
  gsap.from(".ydrop > *", { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: ".ydrop", start: "top 75%" } });
  document.querySelectorAll(".ycard").forEach((c, i) => {
    gsap.fromTo(c, { y: [40, 90, 20][i] || 40 }, { y: [-10, -40, 0][i] || -10, ease: "none",
      scrollTrigger: { trigger: ".ycards", start: "top bottom", end: "bottom top", scrub: true } });
  });

  // ---------- on the rail: pinned sideways scroll on wide screens ----------
  ScrollTrigger.matchMedia({
    "(min-width: 901px)": () => {
      const rail = document.querySelector(".rail-track");
      if (!rail) return;
      const dist = () => rail.scrollWidth - rail.parentElement.clientWidth;
      gsap.to(rail, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".featured", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true }
      });
    }
  });

  // ---------- painters band ----------
  gsap.from(".yband > *", { y: 30, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".yband", start: "top 65%" } });

  // ---------- journal rows + shop cards rise in ----------
  ScrollTrigger.batch(".yjournal li, .shop > *", {
    start: "top 92%",
    onEnter: els => gsap.from(els, { y: 40, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, overwrite: true })
  });

  // footer wordmark rises as it arrives
  gsap.from(".yfoot-word", { yPercent: 30, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".yfoot", start: "top bottom", end: "top 30%", scrub: true } });
})();
