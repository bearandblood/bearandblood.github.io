// The moving bears (img/bear/): header, empty bag, page not found, order placed.
// Each starts as a still picture. The video is added only when he can be seen, and the still stays if
// the phone refuses to play it (Low Power Mode) or the visitor has asked for reduced motion.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData);
  const DIR = "/img/bear/", CYCLE = 1600, STRIDE = 246 / 516;   // one step cycle in ms, and how far it carries him in his own widths

  function video(b) {
    const v = document.createElement("video"), n = b.dataset.bear;
    v.muted = v.loop = v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.innerHTML = `<source src="${DIR + n}.mov?v=1" type='video/quicktime; codecs="hvc1"'><source src="${DIR + n}.webm?v=1" type="video/webm">`;
    b.append(v);
    return v;
  }
  // true once the picture is really moving
  const moving = v => new Promise(ok => v.addEventListener("timeupdate", function go() {
    if (v.currentTime) { v.removeEventListener("timeupdate", go); ok(); }
  }));

  function start(b) {
    const road = b.closest(".bear-road"), v = video(b);
    if (!road) { moving(v).then(() => b.classList.add("on")); v.play().catch(() => {}); return; }
    // order placed: he crosses once, one stride per step so his feet do not slide, and is gone
    let late = false;
    b.style.visibility = "hidden";
    const wait = setTimeout(() => { late = true; v.remove(); b.style.visibility = ""; }, 4000);   // refused or very slow: he simply stands there
    moving(v).then(() => {
      if (late) return;
      clearTimeout(wait); b.classList.add("on");
      const home = b.offsetLeft - road.offsetLeft;
      let gone = 0, last = 0;
      requestAnimationFrame(function step(t) {
        if (last && !v.paused && v.readyState > 2) gone += Math.min(t - last, 100) / CYCLE * STRIDE;
        last = t;
        const x = (gone - 1) * b.offsetWidth;
        if (x > road.clientWidth) { b.style.visibility = "hidden"; v.pause(); return; }
        b.style.transform = `translateX(${x - home}px)`; b.style.visibility = "";
        requestAnimationFrame(step);
      });
    });
    v.play().catch(() => {});
  }

  // call again after adding a bear to the page
  window.bears = () => {
    if (still || !("IntersectionObserver" in window)) return;
    document.querySelectorAll("[data-bear]:not([data-seen])").forEach(b => {
      b.dataset.seen = "";
      new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); start(b); } }).observe(b);
    });
  };
  bears();

  // header: a few steps when the page has loaded, then back to the logo
  const mark = document.querySelector(".bb-mark");
  if (mark && !still) addEventListener("load", () => {
    const walk = new Image();
    walk.alt = ""; walk.className = "bb-walk";
    walk.onload = () => { mark.append(walk); mark.classList.add("walking"); setTimeout(() => { mark.classList.remove("walking"); walk.remove(); }, CYCLE * 3); };
    walk.src = DIR + "walk-line-cream.webp?v=1";
  });
})();
