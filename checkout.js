// Checkout: the bag from app.js (localStorage).
// Payment: "Pay now" through Razorpay Checkout (UPI, cards, netbanking) or cash on delivery (+ Rs. 40). Paying online takes Rs. 40 off.
// There is no server, so Razorpay is opened with the public Key ID only (never the secret). Each payment carries
// the order number, items and address in its notes: find paid orders in the Razorpay dashboard → Payments.
// Cash-on-delivery orders are sent to us by WhatsApp (if ORDER_WHATSAPP is set) or email.
// On a netlify.app host every order is also saved to Netlify Forms ("order").

const RAZORPAY_KEY = "rzp_live_Y9F6CGkBnK7fxm";
const SHOP_NAME = "Bear and Blood";
// country code + number, digits only, e.g. "919876543210". Empty = cash-on-delivery orders go by email.
const ORDER_WHATSAPP = "";
const ORDER_EMAIL = "bearandblood@gmail.com";
// Every order (paid or COD) is emailed here automatically through FormSubmit; no action needed from the customer.
const ORDER_NOTIFY = "https://formsubmit.co/ajax/bearandblood@gmail.com";
const ON_NETLIFY = /netlify\.app$/.test(location.hostname);

const coForm = document.getElementById("coForm");
const isCod = () => coForm && coForm.payment.value === "Cash on delivery";

function drawCheckout() {
  const items = document.getElementById("coItems");
  if (!items) return;
  if (!cart.length && document.getElementById("coDone").hidden) {
    items.innerHTML = `<li class="co-empty">Your bag is empty. <a href="/shop">Go to the shop</a></li>`;
    document.getElementById("coTotals").innerHTML = "";
    document.getElementById("coPlace").disabled = true;
    return;
  }
  document.getElementById("coPlace").disabled = false;
  items.innerHTML = cart.map(c => `<li><img src="${c.p.flat}" alt=""><span>${c.p.name}${c.what ? `<br><i>${c.what}</i>` : ""}<br><i>${c.size === "A3" ? "A3" : c.size === "One size" ? "One size" : "Size " + c.size}</i></span><b>${rupees(c.price)}</b></li>`).join("");
  const s = cartTotals(isCod(), !isCod());
  document.getElementById("coTotals").innerHTML = `
    <div class="bag-row"><span>Subtotal</span><span>${rupees(s.subtotal)}</span></div>
    ${s.discount ? `<div class="bag-row save"><span>Bundle, ${s.tees} tees</span><span>− ${rupees(s.discount)}</span></div>` : ""}
    <div class="bag-row"><span>Shipping</span><span>Free</span></div>
    ${s.codFee ? `<div class="bag-row"><span>Cash on delivery</span><span>${rupees(s.codFee)}</span></div>` : ""}
    ${s.prepaidOff ? `<div class="bag-row save"><span>Paid online</span><span>− ${rupees(s.prepaidOff)}</span></div>` : ""}
    <div class="bag-row total"><span>Total</span><span>${rupees(s.total)}</span></div>`;
  document.getElementById("coPlace").textContent = `${isCod() ? "Place order" : "Pay now"} · ${rupees(s.total)}`;
}

// load Razorpay's checkout script only when someone pays
let rzpLoading;
const loadRazorpay = () => rzpLoading || (rzpLoading = new Promise((ok, fail) => {
  if (window.Razorpay) return ok();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = ok; s.onerror = () => { rzpLoading = null; fail(new Error("razorpay")); };
  document.head.appendChild(s);
}));

function orderText(id, s) {
  const f = coForm;
  return [`${SHOP_NAME} order ${id}`, "", f.items.value, "",
    `Subtotal: ${rupees(s.subtotal)}`, s.discount ? `Bundle saving: ${rupees(s.discount)}` : null, s.codFee ? `Cash on delivery: ${rupees(s.codFee)}` : null, s.prepaidOff ? `Paid online saving: ${rupees(s.prepaidOff)}` : null,
    `Total: ${rupees(s.total)}`, `Payment: ${f.payment.value}`, "",
    f.name.value, f.phone.value, f.email.value, f.address1.value, f.address2.value || null, `${f.city.value}, ${f.state.value} ${f.pincode.value}`,
    f.note.value ? `Note: ${f.note.value}` : null].filter(l => l !== null).join("\n");
}
const addressLine = f => [f.address1.value, f.address2.value, f.city.value, f.state.value, f.pincode.value].filter(Boolean).join(", ");

async function saveToNetlify() {
  if (!ON_NETLIFY) return true;
  try {
    const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(coForm)).toString() });
    return r.ok;
  } catch (e) { return false; }
}

async function notifyOrder(id, s, paymentId) {
  const f = coForm;
  const body = {
    _subject: `New order ${id} · ${rupees(s.total)} · ${paymentId ? "Paid" : "Cash on delivery"}`,
    _template: "table", _captcha: "false", ...(f.email.value ? { _replyto: f.email.value } : {}),
    Order: id,
    Payment: paymentId ? `Paid online (Razorpay ${paymentId})` : `Cash on delivery: collect ${rupees(s.total)}`,
    Items: f.items.value, Total: rupees(s.total),
    Name: f.name.value, Phone: f.phone.value, Email: f.email.value || "-",
    Address: addressLine(f), Note: f.note.value || "-",
  };
  try {
    const r = await fetch(ORDER_NOTIFY, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body), keepalive: true });
    const j = await r.json().catch(() => ({}));
    return r.ok && String(j.success) !== "false";
  } catch (e) { return false; }
}

function showDone(id, s, paymentId, sent) {
  bbTrack("Purchase", { value: s.total, currency: "INR", content_type: "product", content_ids: cart.map(c => c.p.id), num_items: cart.length }, id);
  cart.length = 0; drawCart();
  document.querySelector(".co-in").hidden = true;
  document.getElementById("coDone").hidden = false;
  document.getElementById("doneId").textContent = id;
  const pay = document.getElementById("donePay");
  if (paymentId) {
    pay.innerHTML = `<p>Paid <b>${rupees(s.total)}</b>. Payment ID <b>${paymentId}</b>.</p>`;
  } else {
    const text = orderText(id, s);
    const href = ORDER_WHATSAPP ? `https://wa.me/${ORDER_WHATSAPP}?text=${encodeURIComponent(text)}`
      : `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent("Order " + id)}&body=${encodeURIComponent(text)}`;
    pay.innerHTML = (ON_NETLIFY || sent ? "" : `<p><b>One last step:</b> send us the order so we can confirm it.</p>
      <a class="co-place" href="${href}" target="_blank" rel="noopener">Send order ${ORDER_WHATSAPP ? "on WhatsApp" : "by email"}</a>
      <p class="co-small">It opens ${ORDER_WHATSAPP ? "WhatsApp" : "your email app"} with everything filled in. Just press send.</p>`)
      + `<p>Cash on delivery: please keep <b>${rupees(s.total)}</b> ready when it arrives.</p>`;
  }
  window.scrollTo(0, 0);
}

if (coForm) {
  coForm.addEventListener("change", e => { if (e.target.name === "payment") drawCheckout(); });
  coForm.addEventListener("submit", async e => {
    e.preventDefault();
    if (!cart.length) return;
    const f = coForm;
    const s = cartTotals(isCod(), !isCod());
    const id = "BB-" + Date.now().toString(36).toUpperCase().slice(-6);
    f.order_id.value = id;
    f.items.value = cart.map(c => `${cartLineText(c)} · ${rupees(c.price)}`).join("\n");
    f.subtotal.value = s.subtotal;
    f.bundle_discount.value = s.discount;
    f.cod_fee.value = s.codFee;
    f.total.value = s.total;
    const btn = document.getElementById("coPlace");
    const reset = msg => { btn.disabled = false; drawCheckout(); if (msg) toast(msg); };
    btn.disabled = true;

    bbTrack("AddPaymentInfo", { value: s.total, currency: "INR", num_items: cart.length, content_ids: cart.map(c => c.p.id) });
    if (isCod()) {
      btn.textContent = "Placing order…";
      const sent = await notifyOrder(id, s);
      if (!sent && ON_NETLIFY && !(await saveToNetlify())) return reset("Couldn't place the order. Please try again, or write to bearandblood@gmail.com");
      return showDone(id, s, null, sent);
    }

    btn.textContent = "Opening payment…";
    try { await loadRazorpay(); } catch (err) { return reset("Couldn't open the payment window. Please try again, or choose cash on delivery"); }
    const rzp = new Razorpay({
      key: RAZORPAY_KEY,
      amount: s.total * 100,
      currency: "INR",
      name: SHOP_NAME,
      description: `Order ${id}`,
      prefill: { name: f.name.value, email: f.email.value, contact: f.phone.value },
      notes: {
        order_id: id,
        items: f.items.value.replace(/\n/g, " | ").slice(0, 250),
        total: String(s.total),
        name: f.name.value.slice(0, 250),
        phone: f.phone.value,
        email: f.email.value.slice(0, 250),
        address: addressLine(f).slice(0, 250),
        note: f.note.value.slice(0, 250),
      },
      theme: { color: "#1b1a18" },
      handler: async res => {
        f.payment_id.value = res.razorpay_payment_id;
        await Promise.all([notifyOrder(id, s, res.razorpay_payment_id), saveToNetlify()]);
        showDone(id, s, res.razorpay_payment_id);
      },
      modal: { ondismiss: () => reset("Payment not completed. Your bag is still here") },
    });
    rzp.on("payment.failed", r => toast(`Payment failed: ${(r.error && r.error.description) || "please try again"}`));
    rzp.open();
  });
  drawCheckout();
  // reaching the checkout page counts as starting checkout; tapping Pay / Place order is AddPaymentInfo
  if (cart.length) { const s0 = cartTotals(); bbTrack("InitiateCheckout", { value: s0.total, currency: "INR", num_items: cart.length, content_ids: cart.map(c => c.p.id) }); }
}
