// Product page, ported from the Replit /print/:slug page. Text, numbers, options and sizes are the Replit originals.
// Reads ?print=<slug>; uses PRINTS, R and the cart helpers from app.js.
const DETAIL = {
  ahimsa:     { ta: "அஹிம்சை", label: "Darshan · 01",
                desc: "A bear sitting still. Non-violence as a posture, not a position. This print started with the idea that strength can look exactly like nothing" },
  haq:        { ta: "உரிமை", label: "Darshan · 03",
                desc: "A crow on a throne. Crows have always owned Indian public space: streets, wires, compound walls. They just never filed the paperwork. This tee is about that" },
  shraddha:   { ta: "பக்தி", label: "Darshan · 04",
                desc: "Two hands in namaste, bound at the wrist. The prayer continues. This image came from a specific feeling about devotion, the kind that persists even when constrained" },
  mukt:       { ta: "விடுதலை", label: "Darshan · 05",
                desc: "A palanquin with no one carrying it. Mukt means free. The image is a vehicle with no fixed route, which felt right for what we were trying to say" },
  shikar:     { ta: "வேட்டை", label: "Darshan · 06",
                desc: "The tiger on its back, paws up. This image shows up in old Indian print culture usually as the hunt: fierce, frontal. We kept the tension and flipped the angle. It's not surrender" },
  prateeksha: { ta: "காத்திரு", label: "Darshan · 07",
                desc: "A bull at a desk. Ceiling fan. Rubber stamp. Chai going cold. Government office energy, but with horns. Prateeksha means waiting. The image is self-explanatory" },
  asli:       { ta: "உண்மை", label: "Darshan · 08",
                desc: "A peacock standing still. This is what it looks like when it's not performing. No fan, no display. Asli means original, genuine, real" },
  kismat:     { ta: "அதிர்ஷ்டம்", label: "Darshan · 09",
                desc: "The street-corner fortune parrot. It steps out of its cage, picks one card from the spread and hands you your luck. A message from nowhere, delivered by a bird" },
  // word collection: ta = how the line sounds, for anyone who can't read the script
  theethum:     { ta: "Theethum nandrum pirar thara vaaraa · Tamil", label: "Tamil 01",
                  desc: "Good and bad don't come from others. A line from the Purananuru, from the same old poem that says every town is home and everyone is kin. Still the shortest answer to blaming anyone" },
  aaruvathu:    { ta: "Aaruvathu sinam · Tamil", label: "Tamil 02",
                  desc: "Anger is the thing to cool. Two words from Avvaiyar's Aathichoodi, the verses Tamil children learn first. Sky blue laid over red: the cool over the hot" },
  achamillai:   { ta: "Achamillai · Tamil", label: "Tamil 03",
                  desc: "No fear. Bharathiyar's refrain, printed twice and slightly off register, the way it gets shouted" },
  paathukalaam: { ta: "Paathukalaam · Tamil", label: "Tamil 04",
                  desc: "We'll see. The most Tamil answer to anything: not yes, not no. Said with a shrug" },
  anbu:         { ta: "Anbu udalukku aayul adhigam · Tamil", label: "Tamil 05",
                  desc: "Love gives the body a longer life. Written by hand with a pointed pen, a heart for the dot over ன், and one loose ring drawn round the whole line" },
  yaadhum:      { ta: "Yaadhum oore yaavarum kelir · Tamil", label: "Tamil 06",
                  desc: "Every town is our town, everyone our kin. Kaniyan Poongundranar's line from the Purananuru, in signboard mustard and red with a dotted bus route stopping at small towns underneath. Comes in two styles: written by hand with a pointed pen, or bold signboard letters, worn in" },
  aana:     { ta: "Aana koduthaalum aasha kodukkaruthu · Malayalam", label: "Malayalam 01",
              desc: "Give away an elephant if you must, but never give false hope. A Malayalam saying about promises, written in two colours: the big words in indigo, the rest in vermilion" },
  kilipoyi: { ta: "Kili poyi · Malayalam", label: "Malayalam 02",
              desc: "The bird has flown: Malayalam for losing the plot. കിളി is written big, and a small parrot is just leaving the curl of its last letter" },
  athokke:  { ta: "Athokke shariyaakum · Malayalam", label: "Malayalam 03",
              desc: "It'll all work out. What every Malayali says about everything, usually before it does. A small sun coming up beside the first word" },
  mulla:    { ta: "Muttathe mullaykku manamilla · Malayalam", label: "Malayalam 04",
              desc: "The jasmine in your own yard has no scent. The Malayalam saying about never valuing what's close to home, with one jasmine flower opening from the last letter of മുല്ലയ്ക്ക്" },
  dheere:   { ta: "Dheere dheere re mana · Hindi", label: "Hindi 01",
              desc: "Slowly, slowly, O mind. Kabir's line on patience: the gardener waters a hundred pots, but the fruit comes in its season. A snail takes its time underneath" },
  johoga:   { ta: "Jo hoga dekha jaayega · Hindi", label: "Hindi 02",
              desc: "Whatever happens, we'll see. The Hindi shrug. The coin is already in the air" },
  mujhsa:   { ta: "Mujhsa bura na koy · Hindi", label: "Hindi 03",
              desc: "None worse than me. Kabir went looking for a bad person and found none, until he looked at himself. A hand mirror, held up" },
  aabail:   { ta: "Aa bail mujhe maar · Hindi", label: "Hindi 04",
              desc: "Come, bull, hit me: Hindi for asking for trouble. The red cape is already out" },
};
DETAIL["creators-club"] = { ta: "Printed back and front", label: "Black tee",
  desc: "If you cannot find art, you must create it. Bright green type and two old artworks printed across the back, The Creator's Club in small white type on the chest" };
// Thoppi: one cap in several colours, the same words for each
PRINTS.filter(x => x.line === CAPS).forEach(({ colour: c }) => DETAIL["cap-" + c] = {
  ta: `Bear cap · ${c}`, label: c[0].toUpperCase() + c.slice(1),
  desc: "A washed cotton six-panel cap with the Bear and Blood bear embroidered in colour on the front. Unstructured, curved brim, adjustable strap at the back" });
const CAP_FACTS = ["Washed cotton twill", "Unstructured six-panel, curved brim", "Bear embroidered in colour", "One size, adjustable strap", "Ships within 5–7 business days"];
const CAP_CARE = ["Hand wash cold", "Reshape and air dry", "Do not tumble dry", "Do not iron over the embroidery"];
// THE GALLERY STANDARD (Dec 4): every tee opens on its back print, swipe to the front, then 1 or 2 worn stills.
// Stills are full-size 2:3 photos (img/jodi, img/people) with -s/-m copies; a new tee gets its entry here.
const J = "img/jodi/", PP = "img/people/";
// silent looping films, a slide after the back and front prints (img/films/)
const FILMS = { haq: 3, shikar: 3 };
const STILLS = {
  ahimsa:     [[J + "K5-ahimsa-arcade", "raw1"]],
  haq:        [[J + "K10-haq-mustard", "raw1"]],
  shraddha:   [[J + "K6-shraddha-spin", "raw1"], [PP + "friend-shraddha-arch", "5"]],
  mukt:       [[J + "M1-mukt-room", "1"], [J + "F4-mukt-pink", "3"]],
  shikar:     [[J + "SH1-shubra-shikar", "raw1"], [PP + "me-shikar-stairs", "5"]],
  prateeksha: [[J + "K3-prateeksha-kerala", "raw1"]],
  asli:       [[PP + "friend-asli-passage", "5"], [J + "N1-asli-teal", "raw1"]],
  kismat:     [], // no portrait still yet (the window photo is landscape, and stills are portrait only), so back and front
  "creators-club": [[J + "CC-cinema-back", "2"], [J + "CC-cinema-front", "2"]],
};
const OPTS = { tee: { price: PRICE, label: "Tee" }, bundle: { price: PRICE + EDITION, label: "Tee + A3 poster" }, poster: { price: 200, label: "A3 poster" },
               word: { price: WORD_PRICE, label: "Tee" }, cap: { price: CAP_PRICE, label: "Cap" } };
const LINE_OPTS = { darshan: ["tee", "bundle", "poster"], [WORDS]: ["word"], [CAPS]: ["cap"], club: ["tee"] };
const SIZE_CHART = [["S", 21, 27.5, 9.5], ["M", 22, 28, 10], ["L", 23, 28.5, 10.5], ["XL", 24, 29, 11], ["XXL", 25, 29.5, 11.5]];

(() => {
  const q = new URLSearchParams(location.search);
  const slug = q.get("print") || "shikar";
  const p = PRINTS.find(x => x.id === slug) || PRINTS.find(x => x.id === "shikar");
  bbTrack("ViewContent", { content_ids: [p.id], content_name: p.name, content_type: "product", value: p.price, currency: "INR" });
  const d = DETAIL[p.id];
  const choices = LINE_OPTS[p.line];
  const cap = p.line === CAPS;
  let opt = choices.includes(q.get("opt")) ? q.get("opt") : choices[0], size = cap ? "One size" : "M";

  // word tees and caps are one thing each (no poster): the tee with its back print, or the cap
  if (p.line !== "darshan") {
    document.querySelector(".pd-opts").innerHTML = choices.map(k =>
      `<button class="pd-opt" role="radio" aria-checked="false" data-opt="${k}"><span>${OPTS[k].label} <small>${cap ? "one size" : p.line === "club" ? "back and front" : "back print"}</small></span><i>Rs. ${OPTS[k].price.toLocaleString("en-IN")}</i></button>`).join("");
  }
  if (cap) {
    document.querySelector(".pd-facts").innerHTML = CAP_FACTS.map(f => `<li>${f}</li>`).join("");
    document.getElementById("careList").innerHTML = CAP_CARE.map(f => `<li>${f}</li>`).join("");
  }

  document.title = `${p.name} · Bear and Blood`;
  // search: a real title, description, canonical URL and Product data for each print
  (() => {
    const kind = cap ? "cap" : "oversized tee";
    const url = `https://www.bearandblood.com/product?print=${p.id}`;
    const descText = `${p.name}: ${cap ? "a cap with the bear embroidered" : "an oversized 220 GSM cotton tee with an Indian folk art back print, screen printed in India"}. Rs. ${p.price}, free shipping across India.`;
    document.title = `${p.name} ${kind} · Bear and Blood`;
    const meta = (sel, make) => document.head.querySelector(sel) || document.head.appendChild(make());
    meta('meta[name="description"]', () => Object.assign(document.createElement("meta"), { name: "description" })).content = descText;
    meta('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" })).href = url;
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "Product",
      name: `${p.name} ${kind}`, description: (d && d.desc) || descText,
      image: [new URL(p.cut, location.origin + "/").href], sku: p.id, url,
      brand: { "@type": "Brand", name: "Bear and Blood" },
      offers: { "@type": "Offer", url, priceCurrency: "INR", price: String(p.price), availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition",
        shippingDetails: { "@type": "OfferShippingDetails", shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "INR" }, shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" } } }
    });
    document.head.appendChild(ld);
  })();
  document.getElementById("pdLabel").textContent = p.line === "darshan" ? d.label : `${SHOP_LINES[p.line].title} · ${d.label}`;
  // the name in English, bold; the Hindi and Tamil words side by side underneath
  document.getElementById("pdHi").textContent = p.name;
  const ta = document.getElementById("pdTa");
  ta.innerHTML = scripts(p);
  ta.hidden = !ta.innerHTML;
  document.getElementById("pdDesc").textContent = d.desc;

  // gallery (the standard above): back print, front, then the stills, as one swipeable carousel.
  // A word tee sold in several colours redraws it for the colour picked.
  const words = p.line === WORDS;
  let colour = words && p.colours.includes(q.get("colour")) ? q.get("colour") : p.tee;
  let style = p.styles ? (p.styles.find(x => x[0] === q.get("style")) || p.styles[0])[0] : null;
  const still = ([base, v, wide]) => ({ src: `${base}-m.webp?v=${v}`, wide,
    srcset: wide ? "" : `${base}-s.webp?v=z${v} 667w, ${base}-m.webp?v=${v} 933w, ${base}.webp?v=${v} 1600w`, alt: `The ${p.name} tee, worn` });
  const drawGallery = () => {
    const v = words ? p.look(colour, style) : p;
    const worn = colour === p.tee ? WORN[p.id] : WORN_COLOUR[p.id + "-" + colour];
    const stills = STILLS[p.id] ? STILLS[p.id].slice(0, 2).map(still) : worn && !cap ? [{ src: worn, alt: `The ${p.name} tee, worn` }] : [];
    const shots = [
      { src: v.cut, alt: cap ? `The ${p.name}` : `The ${p.name} tee, back print`, cut: true },
      { src: v.cutFront, alt: cap ? `The ${p.name}, close up` : `The ${p.name} tee, front`, cut: true },
      FILMS[p.id] && !words && { src: `/img/films/${p.id}-poster.webp?v=${FILMS[p.id]}`, film: `/img/films/${p.id}.mp4?v=${FILMS[p.id]}`, alt: `The ${p.name} tee, film` },
      ...stills,
    ].filter((s, i, all) => s && s.src && all.findIndex(o => o.src === s.src) === i);
    carousel(document.getElementById("pdGallery"), shots);
  };
  drawGallery();
  const multi = words && p.colours.length > 1;
  if (p.styles) {
    document.querySelector(".pd-panel .pd-sub").insertAdjacentHTML("beforebegin", `
      <p class="rp-label pd-sub">Style</p>
      <div class="pd-opts" role="radiogroup" aria-label="Style">${p.styles.map(([k, label]) =>
        `<button class="pd-opt${k === style ? " on" : ""}" role="radio" aria-checked="${k === style}" data-style="${k}"><span>${label}</span></button>`).join("")}</div>`);
  }
  if (multi) {
    document.querySelector(".pd-panel .pd-sub").insertAdjacentHTML("beforebegin", `
      <p class="rp-label pd-sub">Tee colour</p>
      <div class="pd-opts" role="radiogroup" aria-label="Tee colour">${p.colours.map(c =>
        `<button class="pd-opt${c === colour ? " on" : ""}" role="radio" aria-checked="${c === colour}" data-colour="${c}"><span>${c[0].toUpperCase() + c.slice(1)}</span></button>`).join("")}</div>`);
  }

  const sizes = document.getElementById("pdSizes");
  sizes.innerHTML = SIZE_CHART.map(([s]) => `<button role="radio" aria-checked="${s === size}" class="${s === size ? "on" : ""}" data-size-pick="${s}">${s}</button>`).join("");
  const rows = () => document.getElementById("guideRows").innerHTML = SIZE_CHART.map(([s, c, b, sl]) =>
    `<div class="pd-guide-row${s === size ? " on" : ""}"><span>${s}</span><span>${c}"</span><span>${b}"</span><span>${sl}"</span></div>`).join("");
  rows();

  const add = document.getElementById("pdAdd");
  const refresh = () => {
    add.textContent = `Add to cart · Rs. ${OPTS[opt].price.toLocaleString("en-IN")}`;
    const noSize = opt === "poster" || cap;
    sizes.parentElement.querySelector(".pd-size-head").style.display = noSize ? "none" : "";
    sizes.style.display = noSize ? "none" : "";
  };

  document.addEventListener("click", e => {
    const o = e.target.closest("[data-opt]");
    if (o) {
      opt = o.dataset.opt;
      document.querySelectorAll("[data-opt]").forEach(b => { b.classList.toggle("on", b === o); b.setAttribute("aria-checked", b === o); });
      refresh();
    }
    const c = e.target.closest("[data-colour]");
    if (c) {
      colour = c.dataset.colour;
      document.querySelectorAll("[data-colour]").forEach(b => { b.classList.toggle("on", b === c); b.setAttribute("aria-checked", b === c); });
      drawGallery();
    }
    const st = e.target.closest("[data-style]");
    if (st) {
      style = st.dataset.style;
      document.querySelectorAll("[data-style]").forEach(b => { b.classList.toggle("on", b === st); b.setAttribute("aria-checked", b === st); });
      drawGallery();
    }
    const s = e.target.closest("[data-size-pick]");
    if (s) {
      size = s.dataset.sizePick;
      sizes.querySelectorAll("button").forEach(b => { b.classList.toggle("on", b === s); b.setAttribute("aria-checked", b === s); });
      rows();
    }
    if (e.target.closest("#guideBtn")) {
      const g = document.getElementById("pdGuide"); g.hidden = !g.hidden;
      e.target.closest("#guideBtn").setAttribute("aria-expanded", !g.hidden);
    }
    if (e.target.closest("#careBtn")) {
      const c = document.getElementById("careList"); c.hidden = !c.hidden;
      e.target.closest("#careBtn").setAttribute("aria-expanded", !c.hidden);
    }
    if (e.target.closest("#pdAdd")) {
      const what = words ? [multi && `${colour[0].toUpperCase() + colour.slice(1)} tee`, p.styles && p.styles.find(x => x[0] === style)[1] + " style"].filter(Boolean).join(", ") : cap ? "" : OPTS[opt].label;
      cart.push({ p, size: opt === "poster" ? "A3" : cap ? "One size" : size, price: OPTS[opt].price, what, opt });
      bbTrack("AddToCart", { content_ids: [p.id], content_name: p.name, content_type: "product", value: OPTS[opt].price, currency: "INR" });
      drawCart();
      add.textContent = "Added to cart";
      setTimeout(refresh, 1400);
      setTimeout(openBag, 350);
    }
  });

  // more prints: four others from the same collection, artwork on cream, like Replit
  const moreLine = p.line === "club" ? "darshan" : p.line;   // the club is one tee: suggest Darshan under it
  const more = PRINTS.filter(x => x.line === moreLine && x.id !== p.id)
    .sort((a, b) => (b.lang === p.lang) - (a.lang === p.lang)).slice(0, 4);   // a Chitti tee shows its own language first
  document.getElementById("pdMoreLabel").textContent = `More from ${SHOP_LINES[moreLine].title}`;
  document.getElementById("pdMore").innerHTML = more.map(x => `
    <a href="product.html?print=${x.id}" class="pd-more-card">
      <span class="pd-more-img"><img src="${small(x.cut)}" alt="The ${x.name} print" loading="lazy" decoding="async"></span>
      <b class="rp-name">${x.name}</b><span class="rp-scripts">${scripts(x)}</span><span class="rp-price">Rs. ${x.price.toLocaleString("en-IN")}</span>
    </a>`).join("");

  document.querySelectorAll("[data-opt]").forEach(b => { b.classList.toggle("on", b.dataset.opt === opt); b.setAttribute("aria-checked", b.dataset.opt === opt); });
  refresh();
  revealOnScroll();

  // phones: a slim add-to-cart bar at the bottom while the real button is off screen
  const stick = document.createElement("div");
  stick.className = "pd-stick"; stick.setAttribute("aria-hidden", "true");
  stick.innerHTML = `<span class="pd-stick-name">${p.name}</span><button type="button" tabindex="-1"></button>`;
  document.body.appendChild(stick);
  const sb = stick.querySelector("button");
  const sync = () => sb.textContent = add.textContent;
  sync(); new MutationObserver(sync).observe(add, { childList: true, characterData: true, subtree: true });
  sb.addEventListener("click", () => add.click());
  new IntersectionObserver(([e]) => stick.classList.toggle("on", !e.isIntersecting), { rootMargin: "0px 0px -40px 0px" }).observe(add);
})();

// ---------- product carousel: native swipe (scroll-snap), small arrows + thumbnails on desktop, dots on phones ----------
function carousel(el, shots) {
  const n = shots.length, pad = i => String(i + 1).padStart(2, "0");
  el.innerHTML = `
    <div class="pc-frame">
      <div class="pc-track" tabindex="0" aria-roledescription="carousel" aria-label="Photos, ${n}">
        ${shots.map((s, i) => `<figure class="pc-slide${s.cut ? " cut" : ""}${s.wide ? " pc-wide" : ""}" aria-label="${pad(i)} of ${n}">
          ${s.film ? `<video poster="${s.src}" data-src="${s.film}" muted loop playsinline preload="none" aria-label="${s.alt}"></video>` : `<img src="${s.src}"${s.srcset ? ` srcset="${s.srcset}" sizes="(max-width:860px) 100vw, 46vw"` : ""} alt="${s.alt}"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async" draggable="false">`}</figure>`).join("")}
      </div>
      ${n > 1 ? `<button class="pc-arrow prev" type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button class="pc-arrow next" type="button" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>` : ""}
    </div>
    ${n > 1 ? `<div class="pc-dots" aria-hidden="true">${shots.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>
    <div class="pc-thumbs">${shots.map((s, i) => `<button type="button" class="pc-thumb${s.cut ? " cut" : ""}${i ? "" : " on"}" aria-label="Show photo ${i + 1}"><img src="${s.src}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}`;
  const track = el.querySelector(".pc-track");
  // a film loads only when its slide is in view, plays while seen, pauses when swiped away
  el.querySelectorAll("video[data-src]").forEach(v => {
    v.muted = true;
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(e => e.forEach(x => {
      if (x.intersectionRatio > .6) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else v.pause();
    }), { root: track, threshold: [0, .6] }).observe(v);
  });
  if (n < 2) return;
  const go = i => track.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * track.clientWidth, behavior: "smooth" });
  let cur = 0;
  const mark = () => {
    const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    if (i === cur && el.dataset.ready) return;
    cur = i; el.dataset.ready = 1;
    el.querySelectorAll(".pc-dots i").forEach((d, k) => d.classList.toggle("on", k === i));
    el.querySelectorAll(".pc-thumb").forEach((d, k) => d.classList.toggle("on", k === i));
    el.querySelector(".prev").disabled = i === 0;
    el.querySelector(".next").disabled = i === n - 1;
  };
  track.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
  el.querySelector(".prev").onclick = () => go(cur - 1);
  el.querySelector(".next").onclick = () => go(cur + 1);
  el.querySelectorAll(".pc-thumb").forEach((t, k) => t.onclick = () => go(k));
  track.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });
  window.addEventListener("resize", () => track.scrollTo({ left: cur * track.clientWidth }), { passive: true });
  mark();
}
