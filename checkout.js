// Checkout: the bag from app.js (localStorage) + a Netlify Forms order.
// Orders arrive in Netlify → Forms → "order" (and by email once notifications are on).
// Payment: UPI (pay-now link with the exact amount) or cash on delivery (+ Rs. 40).

// Paste the brand's UPI ID here (e.g. "bearandblood@okaxis"). Empty = we send a UPI request on WhatsApp instead.
const UPI_ID = "";
const UPI_NAME = "Bear and Blood";
// Off Netlify (GitHub Pages) there is no form backend: the order is sent by WhatsApp to this number
// (country code + number, digits only, e.g. "919876543210"), or by email when it's empty.
const ORDER_WHATSAPP = "";
const ORDER_EMAIL = "bearandblood@gmail.com";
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
  const s = cartTotals(isCod());
  document.getElementById("coTotals").innerHTML = `
    <div class="bag-row"><span>Subtotal</span><span>${rupees(s.subtotal)}</span></div>
    ${s.discount ? `<div class="bag-row save"><span>Bundle, ${s.tees} tees</span><span>− ${rupees(s.discount)}</span></div>` : ""}
    <div class="bag-row"><span>Shipping</span><span>Free</span></div>
    ${s.codFee ? `<div class="bag-row"><span>Cash on delivery</span><span>${rupees(s.codFee)}</span></div>` : ""}
    <div class="bag-row total"><span>Total</span><span>${rupees(s.total)}</span></div>`;
  document.getElementById("coPlace").textContent = `Place order · ${rupees(s.total)}`;
}

if (coForm) {
  if (!UPI_ID) document.getElementById("coUpiNote").textContent = "We send a UPI payment request on WhatsApp right after you order";
  coForm.addEventListener("change", e => { if (e.target.name === "payment") drawCheckout(); });
  coForm.addEventListener("submit", async e => {
    e.preventDefault();
    if (!cart.length) return;
    const s = cartTotals(isCod());
    const id = "BB-" + Date.now().toString(36).toUpperCase().slice(-6);
    coForm.order_id.value = id;
    coForm.items.value = cart.map(c => `${cartLineText(c)} · ${rupees(c.price)}`).join("\n");
    coForm.subtotal.value = s.subtotal;
    coForm.bundle_discount.value = s.discount;
    coForm.cod_fee.value = s.codFee;
    coForm.total.value = s.total;
    const btn = document.getElementById("coPlace");
    btn.disabled = true; btn.textContent = "Placing order…";
    let send = "";
    if (ON_NETLIFY) {
      try {
        const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(coForm)).toString() });
        if (!r.ok) throw new Error(r.status);
      } catch (err) {
        btn.disabled = false; drawCheckout();
        toast("Couldn't place the order. Please try again, or write to bearandblood@gmail.com");
        return;
      }
    } else {
      const f = coForm;
      const text = [`Bear and Blood order ${id}`, "", coForm.items.value, "",
        `Subtotal: ${rupees(s.subtotal)}`, s.discount ? `Bundle saving: ${rupees(s.discount)}` : "", s.codFee ? `Cash on delivery: ${rupees(s.codFee)}` : "",
        `Total: ${rupees(s.total)}`, `Payment: ${f.payment.value}`, "",
        f.name.value, f.phone.value, f.email.value, f.address1.value, f.address2.value, `${f.city.value}, ${f.state.value} ${f.pincode.value}`,
        f.note.value ? `Note: ${f.note.value}` : ""].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
      const href = ORDER_WHATSAPP ? `https://wa.me/${ORDER_WHATSAPP}?text=${encodeURIComponent(text)}`
        : `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent("Order " + id)}&body=${encodeURIComponent(text)}`;
      send = `<p><b>One last step:</b> send us the order so we can confirm it.</p>
        <a class="co-place" href="${href}" target="_blank" rel="noopener">Send order ${ORDER_WHATSAPP ? "on WhatsApp" : "by email"}</a>
        <p class="co-small">It opens ${ORDER_WHATSAPP ? "WhatsApp" : "your email app"} with everything filled in. Just press send.</p>`;
    }
    const upi = !isCod();
    cart.length = 0; drawCart();
    document.querySelector(".co-in").hidden = true;
    const done = document.getElementById("coDone");
    done.hidden = false;
    document.getElementById("doneId").textContent = id;
    const pay = document.getElementById("donePay");
    if (upi && UPI_ID) {
      const link = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_NAME)}&am=${s.total}.00&cu=INR&tn=${encodeURIComponent(id)}`;
      pay.innerHTML = send + `<p>Pay <b>${rupees(s.total)}</b> by UPI to finish your order.</p>
        <a class="co-place" href="${link}">Pay ${rupees(s.total)} by UPI</a>
        <p class="co-small">On a computer? Pay <b>${rupees(s.total)}</b> to <b>${UPI_ID}</b> from any UPI app and add <b>${id}</b> as the note.</p>`;
    } else if (upi) {
      pay.innerHTML = send + `<p>We'll send a UPI payment request for <b>${rupees(s.total)}</b> to your WhatsApp shortly.</p>`;
    } else {
      pay.innerHTML = send + `<p>Cash on delivery: please keep <b>${rupees(s.total)}</b> ready when it arrives.</p>`;
    }
    window.scrollTo(0, 0);
  });
  drawCheckout();
}
