// Meta Pixel. Paste the Pixel ID from Meta Events Manager to switch tracking on; empty = off.
const META_PIXEL_ID = "612638841718788";
if (META_PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", META_PIXEL_ID); fbq("track", "PageView");
}
function bbTrack(ev, data, eventID) { try { if (window.fbq) fbq("track", ev, data, eventID ? { eventID } : undefined); } catch (e) {} }

// The catalogue: Darshan (text-free folk-art back prints), Chitti, the word collection (famous lines from
// Indian languages, back prints with a small bear on the front) and Thoppi (caps with the bear embroidered in
// colour). Images live in img/nt/.
// cut = the card's main cut-out, cutFront = the one shown on hover, tee = which shared front cut-out a Darshan tee
// uses, wall = the tee hanging on a painted wall (hero, product gallery), art = the flat artwork.
const R = "img/replit/";
const N = "img/nt/";
const WORDS = "words";     // the word collection's key; its display name lives in SHOP_LINES
const CAPS = "caps";       // Thoppi
const PRICE = 1100, EDITION = 150, WORD_PRICE = 1100;   // Darshan tees at PRICE, Chitti tees at WORD_PRICE (the same for now)
const CAP_PRICE = 700;
const PRINTS = [
  { id: "ahimsa",     name: "Ahimsa",     hi: "अहिंसा",   line: "darshan", ta: "அஹிம்சை", tee: "white" },
  { id: "haq",        name: "Haq",        hi: "हक़",      line: "darshan", ta: "உரிமை", tee: "white" },
  { id: "shraddha",   name: "Shraddha",   hi: "श्रद्धा",   line: "darshan", ta: "பக்தி", tee: "black" },
  { id: "mukt",       name: "Mukt",       hi: "मुक्त",     line: "darshan", ta: "விடுதலை", tee: "black" },
  { id: "shikar",     name: "Shikar",     hi: "शिकार",    line: "darshan", ta: "வேட்டை", tee: "black" },
  { id: "prateeksha", name: "Prateeksha", hi: "प्रतीक्षा",  line: "darshan", ta: "காத்திரு", tee: "white" },
  { id: "asli",       name: "Asli",       hi: "असली",     line: "darshan", ta: "உண்மை", tee: "black" },
  { id: "kismat",     name: "Kismat",     hi: "किस्मत",   line: "darshan", ta: "அதிர்ஷ்டம்", tee: "black", noWall: true },
  { id: "theethum",     name: "Theethum Nandrum", hi: "தீதும் நன்றும் பிறர்தர வாரா", lang: "Tamil", line: WORDS, tee: "white" },
  { id: "aaruvathu",    name: "Aaruvathu Sinam",  hi: "ஆறுவது சினம்",           lang: "Tamil", line: WORDS, tee: "black", colours: ["black", "white"] },
  { id: "achamillai",   name: "Achamillai",       hi: "அச்சமில்லை",             lang: "Tamil", line: WORDS, tee: "white" },
  { id: "paathukalaam", name: "Paathukalaam",     hi: "பாத்துக்கலாம்",           lang: "Tamil", line: WORDS, tee: "white" },
  { id: "creators-club", name: "Creator's Club", hi: "", line: "club", tee: "black", noWall: true },
  { id: "cap-cream", name: "Bear Cap · Cream", hi: "टोपी", ta: "தொப்பி", line: CAPS, colour: "cream" },
  { id: "cap-khaki", name: "Bear Cap · Khaki", hi: "टोपी", ta: "தொப்பி", line: CAPS, colour: "khaki" },
  { id: "cap-black", name: "Bear Cap · Black", hi: "टोपी", ta: "தொப்பி", line: CAPS, colour: "black" },
  { id: "cap-navy",  name: "Bear Cap · Navy",  hi: "टोपी", ta: "தொப்பி", line: CAPS, colour: "navy" },
];
PRINTS.forEach(p => {
  if (p.line === CAPS) {   // from replit-originals/thoppi/caps.py: the cut-out cap, then the same cap on studio grey
    p.price = CAP_PRICE;
    p.cut = N + "cap-" + p.colour + ".webp?v=4";
    p.cutFront = p.art = N + "cap-" + p.colour + "-flat.webp?v=4";
    p.noWall = true; p.wall = p.front = p.flat = p.cut;
    return;
  }
  if (p.line === WORDS) {   // cut-outs from replit-originals/chitti/word_cuts.py: the back print, then the plain front
    // a tee sold in more than one colour: its first colour uses <id>, the others <id>-<colour>
    p.price = WORD_PRICE;
    p.colours = p.colours || [p.tee];
    // a tee printed in more than one style (p.styles) takes its images from the style's own id
    p.look = (c, st) => {
      const k = p.styles ? (p.styles.find(x => x[0] === st) || p.styles[0])[2] : c === p.tee ? p.id : p.id + "-" + c;
      return { cut: N + "cut-word-back-" + k + ".webp?v=8", cutFront: N + "cut-word-plain-" + c + ".webp?v=3", art: N + "art-" + k + ".webp?v=6" };
    };
    Object.assign(p, p.look(p.tee));
    if (p.styles) p.cutFront = p.look(p.tee, p.styles[1][0]).cut;   // on the shop card, hovering shows the other style
    p.noWall = true; p.wall = p.front = p.flat = p.cut;
    return;
  }
  if (p.line === "club") {   // the Creator's Club tee: its own back and front shots (from the print mocks)
    p.price = PRICE;
    p.cut = N + "cc-back.webp?v=1"; p.cutFront = N + "cc-front.webp?v=1";
    p.art = p.wall = p.front = p.flat = p.cut;
    return;
  }
  p.price = PRICE;
  p.cut = N + "cut-back-" + p.id + ".webp?v=6";            // ?v: cut-outs are rebuilt by replit-originals/text-free/compose.py
  p.cutFront = N + "cut-front-" + p.tee + ".webp?v=7";
  p.art = N + "art-" + p.id + ".webp?v=4";
  p.wall = p.noWall ? p.cut : N + "wall-" + p.id + ".webp?v=4";
  p.front = p.wall; p.flat = p.cut;
});
// collections switched off for now (Chitti, Dec 2026): their products drop out of every list and page.
// Bring one back by removing its key here (and its filter button in shop.html, footer links, homepage row).
const HIDDEN_LINES = [WORDS];
for (let i = PRINTS.length - 1; i >= 0; i--) if (HIDDEN_LINES.includes(PRINTS[i].line)) PRINTS.splice(i, 1);
const DARSHAN = PRINTS.filter(p => p.line === "darshan");   // only Darshan prints come as A3 posters
const rupees = n => "₹" + n.toLocaleString("en-IN");
// every cut-out and cap photo also comes as a small "-s" copy (replit-originals/web_images.py)
const small = u => u.replace(".webp", "-s.webp");
const cardImg = (u, cls, alt) => `<img class="${cls}" src="${small(u)}" srcset="${small(u)} 460w, ${u} 900w" sizes="(max-width: 900px) 50vw, 25vw" alt="${alt}" loading="lazy" decoding="async">`;

// shop page: the collection block, same section head and cards as the homepage grid
const SHOP_LINES = {
  darshan: { title: "Darshan", hi: "दर्शन", note: "Folk art back prints", price: "Rs. 1,100 each", photo: ["img/people/friend-asli-passage", "5", "The Asli tee, worn"] },
  [WORDS]: { title: "Chitti", hi: "கடிதம்", note: "Lines in Tamil", price: "Rs. 1,100 each" },
  club: { title: "The Creator's Club", hi: "If you cannot find art, you must create it", note: "Black tee, printed back and front", price: "Rs. 1,100", photo: ["img/jodi/CC-cinema-back", "2", "The Creator's Club tee, worn in a dim room of an old house, facing an open doorway"], extra: ["img/jodi/CC-cinema-front", "2", "The Creator's Club tee, front, worn in a beam of evening light in an old house", "product.html?print=creators-club"] },
  [CAPS]: { title: "Thoppi", hi: "தொப்பி", note: "Caps with the bear, embroidered", price: `Rs. ${CAP_PRICE} each`, photo: ["img/jodi/K3-prateeksha-kerala", "raw1", "A cap and the Prateeksha tee, worn on a garden path"] },
};
HIDDEN_LINES.forEach(k => delete SHOP_LINES[k]);
// A3 posters: the flat artwork, opening the product page with "A3 Poster only" picked
function posterCard(p) {
  return `
  <article class="bd-card bd-poster">
    <a class="bd-img" href="product.html?print=${p.id}&opt=poster" aria-label="${p.name} A3 poster">
      <img class="front" src="${p.art}" alt="${p.name} A3 poster" loading="lazy">
    </a>
    <div class="rp-row"><span class="rp-name">${p.name} · A3 poster</span></div>
    <div class="rp-row"><span class="rp-scripts">${scripts(p)}</span><span class="rp-price">Rs. 200</span></div>
  </article>`;
}
// the Hindi and Tamil words, side by side, under the English name
const scripts = p => [p.hi, p.ta].filter(Boolean).map((w, i) => `<span lang="${i ? "ta" : p.lang === "Tamil" ? "ta" : "hi"}">${w}</span>`).join("");
const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
// Chitti's languages, in the order they're shown, with each name in its own script
const LANGS = [["Tamil", "தமிழ்"]];
function cardsHTML(k) {
  const items = PRINTS.filter(p => p.line === k);
  if (k !== WORDS) return `<div class="bd-grid">${items.map(dropCard).join("")}</div>`;
  return LANGS.map(([lang, own]) => {
    const group = items.filter(p => p.lang === lang);
    return group.length ? `<h3 class="sh-lang"><span>${lang}</span><span class="rp-hi">${own}</span><span class="mono">${count(group.length, "print")}</span></h3>
      <div class="bd-grid">${group.map(dropCard).join("")}</div>` : "";
  }).join("");
}
// one block per collection (head + cards); the shop page filters them, the homepage shows them all.
// On the shop page each collection is a split: a tall campaign photo pinned on the left while its cards scroll
// on the right (3 across for big collections, 2 across for small ones), so products show without long scrolling.
const srcset = ph => `${ph[0]}-s.webp?v=z${ph[1]} 1000w, ${ph[0]}-m.webp?v=${ph[1]} 1400w, ${ph[0]}.webp?v=${ph[1]} 2400w`;
const linePhoto = (k, c) => c.photo ? `<a class="sh2-photo" href="shop.html?c=${k}"><img srcset="${srcset(c.photo)}" sizes="(max-width:860px) 100vw, 40vw" src="${c.photo[0]}-m.webp?v=${c.photo[1]}" alt="${c.photo[2]}" loading="lazy"><span class="jd-box">${c.title}</span></a>` : "";
const lineExtra = c => c.extra ? `<figure class="sh2-extra"><a href="${c.extra[3]}"><img srcset="${srcset(c.extra)}" sizes="(max-width:860px) 50vw, 28vw" src="${c.extra[0]}-m.webp?v=${c.extra[1]}" alt="${c.extra[2]}" loading="lazy"></a></figure>` : "";
const lineHead = (k, c, filter) => `<div class="rp-head"><div><h2>${c.title}</h2><p class="rp-sub">${c.hi}</p></div><div class="rp-meta"><span>${c.note}</span><span>${c.price}</span>${filter === "all" ? `<a href="shop.html?c=${k}">Shop ${c.title} →</a>` : ""}</div></div>`;
function linesHTML(filter = "all", photos = false) {
  return Object.entries(SHOP_LINES).filter(([k]) => filter === "all" || k === filter).map(([k, c]) => {
    if (!photos) return `
    <section class="bd-shop sh-line" aria-label="${c.title}">
      ${lineHead(k, c, filter)}
      ${cardsHTML(k)}
    </section>`;
    const n = PRINTS.filter(p => p.line === k).length + (c.extra ? 1 : 0);
    const grid = cardsHTML(k).replace('class="bd-grid">', `class="bd-grid sh2-grid c${n >= 5 ? 3 : n === 4 ? 4 : 2}">`).replace(/<\/div>\s*$/, `${lineExtra(c)}</div>`);
    return `
    <section class="bd-shop sh-line sh2-line" aria-label="${c.title}">
      ${linePhoto(k, c)}
      <div class="sh2-body">${lineHead(k, c, filter)}${grid}</div>
    </section>`;
  }).join("");
}
function renderShop(filter = "all") {
  const el = document.getElementById("shopGrid");
  if (!el) return;
  if (filter === "posters") {
    el.innerHTML = `
    <section class="bd-shop sh-line" aria-label="Posters">
      <div class="rp-head"><div><h2>Posters</h2><p class="rp-sub">A3 · 200gsm art paper</p></div><div class="rp-meta"><span>${DARSHAN.length} prints</span><span>Rs. 200 each</span></div></div>
      <div class="bd-grid">${DARSHAN.map(posterCard).join("")}</div>
    </section>`;
    countFilters();
    return;
  }
  el.innerHTML = linesHTML(filter, true);
  countFilters();
}
function countFilters() {
  document.querySelectorAll("[data-count]").forEach(c => {
    const k = c.dataset.count;
    c.textContent = k === "all" ? PRINTS.length : k === "posters" ? DARSHAN.length : PRINTS.filter(p => p.line === k).length;
  });
}

// ---------- bag: kept in localStorage so it follows you from page to page and into checkout ----------
// Tee bundles (tees only; caps and posters keep their own prices):
// 1 tee Rs. 1,100 · 2 tees Rs. 1,900 · 3 tees Rs. 2,700 · 4 or more Rs. 850 each
const COD_FEE = 40;
const PREPAID_OFF = 40; // Rs. off when the order is paid online
const teeBundle = n => n <= 0 ? 0 : n === 1 ? PRICE : n === 2 ? 1900 : n === 3 ? 2700 : 850 * n;
const BUNDLE_NOTE = "2 tees Rs. 1,900 · 3 tees Rs. 2,700 · 4 or more Rs. 850 each";
const cart = [];
try { (JSON.parse(localStorage.getItem("bbCart") || "[]")).forEach(c => { const p = PRINTS.find(x => x.id === c.id); if (p) cart.push({ ...c, p }); }); } catch (e) {}
const saveCart = () => localStorage.setItem("bbCart", JSON.stringify(cart.map(({ p, ...c }) => ({ ...c, id: p.id }))));
// a line is a tee unless it is a cap or a poster on its own
const isTee = c => c.p.line !== CAPS && c.opt !== "poster";
function cartTotals(cod = false, prepaid = false) {
  const subtotal = cart.reduce((t, c) => t + c.price, 0);
  const tees = cart.filter(isTee).length;
  const discount = tees * PRICE - teeBundle(tees);
  const codFee = cod && cart.length ? COD_FEE : 0;
  const prepaidOff = prepaid && !cod && cart.length ? PREPAID_OFF : 0;
  return { subtotal, tees, discount, codFee, prepaidOff, total: subtotal - discount + codFee - prepaidOff };
}
const cartLineText = c => `${c.p.name}${c.what ? " · " + c.what : ""}${c.size && c.size !== "One size" ? " · " + c.size : ""}`;
function openBag() { const d = document.getElementById("drawer"); if (d) d.hidden = false; }
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 1800);
}
function nudge(tees) {
  if (tees === 0) return "";
  if (tees === 1) return "Add one more tee: 2 for Rs. 1,900";
  if (tees === 2) return "Add one more tee: 3 for Rs. 2,700";
  if (tees === 3) return "Add one more tee: Rs. 850 each from 4";
  return "Bundle price applied: Rs. 850 a tee";
}
function drawCart() {
  saveCart();
  document.querySelectorAll("[data-cart]").forEach(n => (n.textContent = cart.length));
  const ul = document.getElementById("cartItems");
  if (!ul) return;
  ul.innerHTML = cart.length
    ? cart.map((c, i) => `<li><img src="${c.p.flat}" alt=""><span>${c.p.name}${c.what ? " · " + c.what : ""}<br><span class="mono">${c.size === "A3" ? "A3" : c.size === "One size" ? "One size" : "Size " + c.size}</span></span><span class="bag-right"><span class="mono">${rupees(c.price)}</span><button class="bag-x" data-remove="${i}" aria-label="Remove ${c.p.name}">Remove</button></span></li>`).join("")
    : `<li class="bag-empty"><div class="bear" data-bear="empty-bag"><img src="/img/bear/empty-bag-still.webp?v=1" alt="" width="640" height="344" loading="lazy"></div><span class="mono">Your bag is empty</span></li>`;
  if (!cart.length && window.bears) bears();
  const s = cartTotals();
  const sum = document.getElementById("cartSummary");
  if (sum) sum.innerHTML = cart.length ? `
    <p class="bag-nudge">${nudge(s.tees)}</p>
    <div class="bag-row"><span>Subtotal</span><span>${rupees(s.subtotal)}</span></div>
    ${s.discount ? `<div class="bag-row save"><span>Bundle, ${s.tees} tees</span><span>− ${rupees(s.discount)}</span></div>` : ""}
    <div class="bag-row total"><span>Total</span><span>${rupees(s.total)}</span></div>` : `<p class="bag-nudge">${BUNDLE_NOTE}</p>`;
  const tot = document.getElementById("cartTotal");
  if (tot) tot.textContent = rupees(s.total);
  const go = document.getElementById("cartCheckout");
  if (go) go.classList.toggle("off", !cart.length);
  if (typeof drawCheckout === "function") drawCheckout();
}

document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    e.preventDefault();
    const p = PRINTS.find(x => x.id === add.dataset.add);
    cart.push({ p, size: add.dataset.size, price: p.price, opt: p.line === CAPS ? "cap" : "tee" });
    bbTrack("AddToCart", { content_ids: [p.id], content_name: p.name, content_type: "product", value: p.price, currency: "INR" });
    drawCart();
    openBag();
    return;
  }
  const f = e.target.closest("[data-filter]");
  if (f) {
    document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("on", b === f));
    renderShop(f.dataset.filter);
    revealOnScroll();
    return;
  }
  const rm = e.target.closest("[data-remove]");
  if (rm) { cart.splice(+rm.dataset.remove, 1); drawCart(); return; }
  if (e.target.closest("[data-open-cart]")) { e.preventDefault(); openBag(); }
  if (e.target.closest("[data-close-cart]")) document.getElementById("drawer").hidden = true;
  if (e.target.closest(".ph") && !e.target.closest("button")) e.preventDefault();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") document.getElementById("drawer").hidden = true; });
// no mailing-list service yet: the form opens an email to the studio address from the Replit site
document.querySelectorAll(".bd-signup").forEach(f => f.addEventListener("submit", e => {
  e.preventDefault();
  const email = f.querySelector("input").value;
  location.href = `mailto:bearandblood@gmail.com?subject=${encodeURIComponent("Add me to the list")}&body=${encodeURIComponent("Please add " + email + " to the Bear and Blood list.")}`;
  toast("Opening your email app");
  f.reset();
}));

// no scroll animations: the owner wants the page static. Kept as a no-op because product.js calls it.
function revealOnScroll() {}

// full-screen menu (the round button): all links on phones, where the header links are hidden
(() => {
  const menu = document.getElementById("ymenu"), btn = document.querySelector("[data-menu]");
  if (!menu || !btn) return;
  const set = open => {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
  };
  btn.addEventListener("click", () => set(menu.hidden));
  menu.addEventListener("click", e => { if (e.target.closest("a, button")) set(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { set(false); btn.focus(); } });
})();

// header: rides along for the first stretch, hides while scrolling down, reappears on any scroll up.
// While the header is hidden the bear stays pinned on its own, a little smaller, and travels down the page.
(() => {
  const nav = document.querySelector(".ynav");
  if (!nav) return;
  const mark = document.querySelector(".bb-mark");
  let lastY = scrollY, ticking = false;
  const update = () => {
    const y = scrollY, h = nav.offsetHeight;
    if (y > lastY + 4 && y > h * 1.5) nav.classList.add("nav-hidden");
    else if (y < lastY - 4 || y <= h) nav.classList.remove("nav-hidden");
    nav.classList.toggle("nav-scrolled", y > 4);
    if (mark) mark.classList.toggle("small", nav.classList.contains("nav-hidden"));
    lastY = y; ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
})();

// "See it worn": the prints that have a photo of someone wearing them.
// Darshan: the Dec 2026 old-house shoot, three of us (img/people/). Chitti: the earlier Kolkata shoot (img/nt/).
const P = "img/people/";
const WORN = {
  kismat: P + "me-kismat-window-bw.webp?v=1",
  shraddha: "img/jodi/K6-shraddha-spin.webp?v=raw1",
  ahimsa: "img/jodi/K5-ahimsa-arcade.webp?v=raw1",
  prateeksha: "img/jodi/K3-prateeksha-kerala.webp?v=raw1",
  asli: P + "friend-asli-passage.webp?v=5",
  shikar: P + "me-shikar-stairs.webp?v=5",
  mukt: "img/jodi/M1-mukt-room.webp?v=1",
  haq: "img/jodi/K10-haq-mustard.webp?v=raw1",
  "creators-club": "img/jodi/CC-cinema-back.webp?v=2",
  ...Object.fromEntries(["theethum", "aaruvathu", "achamillai", "paathukalaam"].map(id => [id, N + `worn-${id}-m.webp?v=11`])),
};
// the homepage "See it worn" list: only the new shoot
const LOOK = ["shraddha", "ahimsa", "mukt", "haq", "asli", "shikar", "prateeksha", "kismat"];
// worn photos of a tee's other colours (shown on its product page when that colour is picked)
const WORN_COLOUR = { "aaruvathu-white": N + "worn-aaruvathu-white-m.webp?v=11" };

// ---------- homepage drop grid (Brain Dead layout, Better Gift Shop front/back swap) ----------

// card text follows the Replit card: Hindi name bold + square "+", English in spaced caps, italic price
function dropCard(p) {
  return `
  <article class="bd-card" data-line="${p.line}">
    <a class="bd-img" href="product.html?print=${p.id}" aria-label="${p.name}">
      ${cardImg(p.cut, "front", p.line === CAPS ? p.name : p.name + " tee, back")}
      ${cardImg(p.cutFront, "back", p.styles ? `${p.name} tee, ${p.styles[1][1].toLowerCase()} style` : "")}
    </a>
    <div class="rp-row"><span class="rp-name">${p.name}${p.styles ? ` <span class="rp-styles">· ${p.styles.length} styles</span>` : ""}</span><button class="rp-plus" data-add="${p.id}" data-size="${p.line === CAPS ? "One size" : "M"}" aria-label="Add ${p.name} to bag">+</button></div>
    <div class="rp-row"><span class="rp-scripts">${scripts(p)}</span><span class="rp-price">Rs. ${p.price.toLocaleString("en-IN")}</span></div>
  </article>`;
}
function renderDrop() {
  const lines = document.getElementById("dropLines");
  if (lines) lines.innerHTML = linesHTML();
  const look = document.getElementById("lookList");
  if (look) look.innerHTML = LOOK.map((id, i) => {
    const p = PRINTS.find(x => x.id === id);
    return `<button class="bd-row${i === 0 ? " on" : ""}" role="listitem" data-worn="${id}"><img src="${small(p.cut)}" alt="" loading="lazy"><span><span class="rp-name">${p.name}</span><br><span class="rp-scripts">${scripts(p)}</span> <span class="rp-price">Rs. ${p.price.toLocaleString("en-IN")}</span></span></button>`;
  }).join("");
}

let wornId = LOOK[0], showingWorn = true;   // starts on the first tee in the list
function showWorn(id, worn) {
  const img = document.getElementById("wornImg");
  if (!img) return;
  wornId = id; showingWorn = worn;
  const p = PRINTS.find(x => x.id === id);
  img.src = worn ? WORN[id] : p.cut;
  img.alt = worn ? `The ${p.name} tee, worn` : `The ${p.name} tee`;
  document.getElementById("wornTag").textContent = worn ? `${p.name} · worn · tap for the tee` : `${p.name} · the tee · tap to see it worn`;
  document.querySelectorAll("[data-worn]").forEach(b => b.classList.toggle("on", b.dataset.worn === id));
}
document.addEventListener("click", e => {
  const pick = e.target.closest("[data-worn]");
  if (pick) { showWorn(pick.dataset.worn, true); return; }
  if (e.target.closest("#wornStage")) showWorn(wornId, !showingWorn);
});
renderDrop();

// shop.html?c=posters opens the posters view (homepage, lookbook and footer links use this)
(() => {
  const c = new URLSearchParams(location.search).get("c");
  const start = SHOP_LINES[c] || c === "posters" ? c : "all";
  document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("on", b.dataset.filter === start));
  renderShop(start);
})();
drawCart();
// after the grids are rendered; product.js calls it again for its own gallery and cards
revealOnScroll();


