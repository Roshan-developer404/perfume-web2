/* chatbot.js - Quick Help assistant (rule-based FAQ, not real AI). Load AFTER script.js.
   Only states facts from the site; anything unknown is sent to WhatsApp. */
(() => {
  const WA = "https://wa.me/" + WHATSAPP_NUMBER;
  const list = PRODUCTS.map(p => `<b>${p.name}</b> – ${p.notes.join(", ")}`).join("<br>");
  const mood = m => PRODUCTS.filter(p => p.mood === m).map(p => p.name).join(" & ");
  const A_WA = { t: "Chat on WhatsApp", href: WA + "?text=" + encodeURIComponent("Hello Arabian Snail Perfumes! I have a question.") };
  const FAQ = [
    { q: "What is the price?", k: ["price", "cost", "how much", "rate", "₹", "rs", "rupee"], a: `Every Golden Series perfume is <b>${formatPrice(PRICE)}</b> for a 30ML bottle.` },
    { q: "What size are the bottles?", k: ["size", "ml", "volume", "quantity of perfume", "bottle size"], a: "Each bottle is <b>30ML</b>." },
    { q: "What is Extrait de Parfum?", k: ["extrait", "concentration", "strong", "last", "longevity", "lasting"], a: "Extrait de Parfum is a perfume concentration, generally the strongest category, which is why our Golden Series is sold as Extrait. For how long it lasts on your skin, message us on WhatsApp." },
    { q: "Is it for men or women?", k: ["unisex", "men", "women", "male", "female", "gender", "boy", "girl"], a: "All six Golden Series fragrances are <b>unisex</b>." },
    { q: "How do I place an order?", k: ["order", "buy", "purchase", "how to", "checkout", "place"], a: "1) Tap <b>Add to Bag</b> (or <b>WhatsApp</b> on a card for a single bottle).<br>2) Enter your delivery address.<br>3) WhatsApp opens with your order pre-filled. Just press Send.", act: [A_WA] },
    { q: "Can I order more than one?", k: ["multiple", "more than one", "bag", "cart", "several", "mix", "quantity", "combo"], a: "Yes. Add as many scents as you like to your Bag, change quantities (up to 99 per scent) and order everything in one WhatsApp message." },
    { q: "How do I pay?", k: ["pay", "payment", "upi", "cash", "cod", "card", "online"], a: "Payment details aren't listed on the website. After you send your order, our team confirms payment and delivery with you on WhatsApp.", act: [A_WA] },
    { q: "Delivery time & charges?", k: ["delivery", "deliver", "shipping", "ship", "days", "charge", "courier", "dispatch", "pincode"], a: "Delivery time and charges aren't published on the site. Send your order with your full address and we'll confirm them on WhatsApp.", act: [A_WA] },
    { q: "Return or refund policy?", k: ["return", "refund", "exchange", "replace", "cancel", "damaged"], a: "We don't have a return policy listed on the website, so please ask our team directly on WhatsApp before ordering.", act: [A_WA] },
    { q: "What are the fragrance notes?", k: ["note", "notes", "ingredient", "smell", "scent", "fragrance", "contains"], a: list, act: [{ t: "Browse collection", href: "#collection" }] },
    { q: "Which perfumes are available?", k: ["available", "products", "collection", "list", "names", "jum", "saf", "horse", "fuji", "silent", "silk", "series"], a: `The Golden Series has six perfumes: ${PRODUCTS.map(p => p.name).join(", ")}.`, act: [{ t: "Browse collection", href: "#collection" }] },
    { q: "Where are you located?", k: ["where", "location", "address", "store", "shop", "hyderabad", "visit", "city"], a: "Arabian Snail Perfumes is based in Hyderabad:<br>1-1-401/1/1, Sirish Enclave, New Bakaram, Gandhi Nagar, Kavadiguda, Musheerabad Mandal, Hyderabad, Telangana - 500080." },
    { q: "How can I contact you?", k: ["contact", "phone", "number", "call", "whatsapp", "instagram", "insta", "reach", "support", "help"], a: "WhatsApp: <b>+91 80199 35683</b><br>Instagram: <b>@_arabiansnail</b>", act: [A_WA, { t: "Instagram", href: "https://www.instagram.com/_arabiansnail" }] }
  ];
  const css = document.createElement("style");
  css.textContent = `.qh-btn{position:fixed;right:18px;bottom:20px;z-index:46;display:flex;align-items:center;gap:8px;min-height:48px;padding:0 18px;border-radius:999px;background:linear-gradient(120deg,#f3d796,#c89d54);color:#17130c;font-weight:600;font-size:.86rem;box-shadow:0 10px 28px rgba(0,0,0,.4)}
.qh-panel{position:fixed;right:18px;bottom:78px;z-index:80;width:min(380px,100% - 36px);height:min(540px,70dvh);display:none;flex-direction:column;border-radius:20px;border:1px solid var(--gold);background:#141916;box-shadow:0 30px 80px rgba(0,0,0,.7);overflow:hidden}
.qh-panel.open{display:flex}
.qh-head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line);color:var(--gold-bright);font-family:var(--serif);font-size:1.3rem}
.qh-head small{display:block;font-family:var(--sans);font-size:.68rem;color:var(--muted);letter-spacing:.06em}
.qh-head button{font-size:1.5rem;width:36px;height:36px;color:var(--gold-bright)}
.qh-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:.88rem}
.qh-m{max-width:88%;padding:10px 13px;border-radius:14px;line-height:1.5}
.qh-bot{background:rgba(255,255,255,.07);border:1px solid var(--line);align-self:flex-start}
.qh-me{background:var(--gold);color:#17130c;align-self:flex-end}
.qh-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.qh-acts a{padding:5px 12px;border-radius:999px;border:1px solid var(--gold);color:var(--gold-bright);font-size:.76rem}
.qh-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;border-top:1px solid var(--line);scrollbar-width:thin}
.qh-chips button{flex:none;padding:6px 12px;border-radius:999px;border:1px solid var(--line);color:var(--ivory-soft);font-size:.76rem;white-space:nowrap}
.qh-chips button:hover{border-color:var(--gold-bright);color:var(--gold-bright)}
.qh-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line)}
.qh-form input{flex:1;min-width:0;padding:10px 12px;border-radius:999px;border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--ink);font:inherit}
.qh-form button{padding:0 16px;border-radius:999px;background:var(--gold);color:#17130c;font-weight:600}
@media(max-width:640px){.qh-btn{bottom:calc(78px + env(safe-area-inset-bottom));right:12px;min-height:44px;padding:0 14px}.qh-panel{left:12px;right:12px;bottom:calc(130px + env(safe-area-inset-bottom));width:auto;height:min(500px,62dvh)}}`;
  document.head.appendChild(css);
  const root = document.createElement("div");
  root.innerHTML = `<button class="qh-btn" id="qhBtn" type="button" aria-expanded="false" aria-controls="qhPanel">💬 Quick Help</button>
<section class="qh-panel" id="qhPanel" aria-label="Quick Help assistant"><div class="qh-head"><div>Quick Help<small>Instant answers · not a live agent</small></div><button id="qhClose" type="button" aria-label="Close">&times;</button></div>
<div class="qh-msgs" id="qhMsgs" aria-live="polite"></div><div class="qh-chips" id="qhChips"></div>
<form class="qh-form" id="qhForm"><input id="qhIn" maxlength="120" placeholder="Type your question…" aria-label="Your question" autocomplete="off"><button type="submit">Send</button></form></section>`;
  document.body.appendChild(root);
  const $ = id => document.getElementById(id), msgs = $("qhMsgs");
  function add(html, me, acts) {
    const d = document.createElement("div"); d.className = "qh-m " + (me ? "qh-me" : "qh-bot");
    if (me) d.textContent = html; else d.innerHTML = html;
    if (acts) {
      const r = document.createElement("div"); r.className = "qh-acts";
      acts.forEach(x => {
        const a = document.createElement("a"); a.textContent = x.t; a.href = x.href;
        if (x.href[0] !== "#") { a.target = "_blank"; a.rel = "noopener"; } else a.onclick = () => close(); r.appendChild(a);
      }); d.appendChild(r);
    }
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
  }
  function answer(f) { setTimeout(() => add(f.a, false, f.act), 350); }
  function ask(text) {
    add(text, true); const t = text.toLowerCase(); let best = null, sc = 0;
    FAQ.forEach(f => { const s = f.k.filter(w => t.includes(w)).length + (f.q.toLowerCase() === t ? 5 : 0); if (s > sc) { sc = s; best = f; } });
    if (best) answer(best); else setTimeout(() => add("I'm not sure about that one. Tap a question below, or ask our team directly on WhatsApp.", false, [A_WA]), 350);
  }
  $("qhChips").innerHTML = FAQ.map((f, i) => `<button type="button" data-i="${i}">${f.q}</button>`).join("");
  $("qhChips").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) ask(FAQ[+b.dataset.i].q); });
  $("qhForm").addEventListener("submit", e => { e.preventDefault(); const v = $("qhIn").value.trim(); if (v) { $("qhIn").value = ""; ask(v); } });
  function close() { $("qhPanel").classList.remove("open"); $("qhBtn").setAttribute("aria-expanded", "false"); }
  $("qhBtn").onclick = () => { const o = $("qhPanel").classList.toggle("open"); $("qhBtn").setAttribute("aria-expanded", o); if (o) $("qhIn").focus(); };
  $("qhClose").onclick = close;
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  add("Hello! 👋 I'm the Arabian Snail Quick Help assistant. Tap a question below or type your own.");
})();
