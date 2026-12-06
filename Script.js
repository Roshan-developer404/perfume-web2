/* =========================================================
   ARABIAN SNAIL PERFUMES - script.js (Pure Frontend)
   1. Settings & Products   2. Cart & WhatsApp Checkout
   3. 3D Tilt & Aura Finder 4. Canvas Particles & Scroll FX
   ========================================================= */

const WHATSAPP_NUMBER = "918019935683";
const MAX_QUANTITY = 99;
const PUBLIC_ASSET_BASE = "https://raw.githubusercontent.com/Roshan-developer404/arabian-snail-perfumes/main/";
const PRICE = 499;

const PRODUCTS = [
  {
    id: "jum",
    name: "JUM",
    mood: "fresh",
    badge: "Emerald Tide",
    tagline: "Crisp coastal breeze woven with lush botanical leaves and luminous green amber.",
    notes: ["Coastal Mist", "Green Leaf", "Warm Driftwood"],
    aura: "rgba(52, 168, 130, 0.34)",
    accent: "#34a882",
    image: "images/perfume-1.png"
  },
  {
    id: "saf",
    name: "SAF",
    mood: "floral",
    badge: "Starlit Velvet",
    tagline: "White night-blooming jasmine lit by golden lantern warmth and soft musk.",
    notes: ["White Jasmine", "Golden Amber", "Velvet Musk"],
    aura: "rgba(217, 180, 110, 0.34)",
    accent: "#d9b46e",
    image: "images/perfume-2.png"
  },
  {
    id: "one-horse",
    name: "ONE HORSE",
    mood: "amber",
    badge: "Golden Dusk",
    tagline: "Untamed horizon energy—smoked timber, burnished amber, and suede warmth.",
    notes: ["Smoked Cedar", "Burnished Amber", "Dark Suede"],
    aura: "rgba(232, 146, 62, 0.34)",
    accent: "#e8923e",
    image: "images/perfume-3.png"
  },
  {
    id: "mt-fuji",
    name: "MT. FUJI",
    mood: "floral",
    badge: "Sakura Twilight",
    tagline: "Drifting cherry blossom petals above cool alpine air and serene hinoki wood.",
    notes: ["Sakura Petal", "Alpine Air", "Hinoki Wood"],
    aura: "rgba(244, 183, 199, 0.36)",
    accent: "#e88da6",
    image: "images/perfume-4.png"
  },
  {
    id: "silent-vibe",
    name: "SILENT VIBE",
    mood: "fresh",
    badge: "Midnight Wave",
    tagline: "Deep nocturnal sea spray, dark mineral stone, and magnetic crimson spice.",
    notes: ["Night Ozone", "Sea Mineral", "Dark Spice"],
    aura: "rgba(96, 152, 224, 0.34)",
    accent: "#6098e0",
    image: "images/perfume-5.png"
  },
  {
    id: "silk-valley",
    name: "SILK VALLEY",
    mood: "amber",
    badge: "Desert Amber",
    tagline: "Sun-warmed golden dunes softened by desert lily and glowing amber resin.",
    notes: ["Desert Lily", "Raw Amber", "Golden Sand"],
    aura: "rgba(230, 178, 86, 0.36)",
    accent: "#d49b3d",
    image: "images/perfume-6.png"
  }
];

const $ = (id) => document.getElementById(id);
const formatPrice = (n) => "₹" + n.toLocaleString("en-IN");
const waLink = (msg) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
const productImageUrl = (index) => new URL(PRODUCTS[index].image, PUBLIC_ASSET_BASE).href;

// Intro Curtain
window.addEventListener("load", () => {
  setTimeout(() => $("introCurtain").classList.add("is-done"), 650);
});

// Toast Notification
let toastTimer;
function showToast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}

// Cart State
let cart = {};
try { cart = JSON.parse(localStorage.getItem("asp-cart")) || {}; } catch { cart = {}; }

function saveCart(animateBadge = false) {
  try { localStorage.setItem("asp-cart", JSON.stringify(cart)); } catch {}
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  document.querySelectorAll(".cart-count").forEach((b) => {
    b.textContent = count;
    b.hidden = count === 0;
    if (animateBadge && count > 0) {
      b.classList.remove("pop");
      void b.offsetWidth;
      b.classList.add("pop");
    }
  });
  renderCart();
}

function addToCart(index, qty = 1) {
  cart[index] = Math.min(MAX_QUANTITY, (cart[index] || 0) + qty);
  saveCart(true);
  showToast(`Added ${PRODUCTS[index].name} to your bag`);
}

const cartTotal = () => Object.values(cart).reduce((a, b) => a + b, 0) * PRICE;

function singleItemMessage(index) {
  const p = PRODUCTS[index];
  return `Hello Arabian Snail Perfumes!\n\nI would like to order:\n${p.name} (30ML) x 1 = ${formatPrice(PRICE)}\nImage: ${productImageUrl(index)}\n\nPlease confirm delivery details.\n\nThank you!`;
}

function cartMessage() {
  const lines = Object.keys(cart).map((i) => {
    const idx = Number(i);
    return `${PRODUCTS[idx].name} x ${cart[i]} = ${formatPrice(cart[i] * PRICE)}\nImage: ${productImageUrl(idx)}`;
  });
  return `Hello Arabian Snail Perfumes!\n\nMy order (Golden Series 30ML, ${formatPrice(PRICE)} each):\n${lines.join("\n\n")}\n\nTotal: ${formatPrice(cartTotal())}\n\nPlease confirm delivery details.\n\nThank you!`;
}

function renderCart() {
  const keys = Object.keys(cart);
  $("cartItems").innerHTML = keys.length ? keys.map((i) => {
    const p = PRODUCTS[i];
    return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.name}">
        <div>
          <strong>${p.name}</strong> · <span style="color:var(--gold)">${formatPrice(PRICE)}</span><br>
          <button class="remove-link" type="button" data-remove="${i}">Remove</button>
        </div>
        <div class="qty-box">
          <button type="button" data-dec="${i}" aria-label="Decrease">&minus;</button>
          <output>${cart[i]}</output>
          <button type="button" data-inc="${i}" aria-label="Increase">+</button>
        </div>
      </div>`;
  }).join("") : '<p style="padding:26px 0;text-align:center;color:var(--muted)">Your bag is currently empty.</p>';
  $("cartTotal").textContent = formatPrice(cartTotal());
}

$("cartItems").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const d = btn.dataset;
  if (d.inc !== undefined) cart[d.inc] = Math.min(MAX_QUANTITY, cart[d.inc] + 1);
  if (d.dec !== undefined && cart[d.dec] > 1) cart[d.dec]--;
  if (d.remove !== undefined) delete cart[d.remove];
  saveCart();
});

// Product Grid & 3D Tilt
let activeFilter = "all";
function renderProducts() {
  const grid = $("productGrid");
  grid.innerHTML = PRODUCTS.map((p, i) => {
    if (activeFilter !== "all" && p.mood !== activeFilter) return "";
    return `
      <article class="card" style="--scent-accent:${p.accent}" data-index="${i}">
        <div class="card-media" data-quickview="${i}">
          <img src="${p.image}" alt="${p.name} 30ML perfume" loading="lazy">
          <span class="card-badge">${p.badge}</span>
          <span class="card-inspect-hint">Quick View ↗</span>
        </div>
        <div class="card-body">
          <div class="card-top">
            <h3>${p.name}</h3>
            <span class="card-num">0${i + 1}</span>
          </div>
          <p class="card-tagline">${p.tagline}</p>
          <div class="note-pills">${p.notes.map((n) => `<span class="note-pill">${n}</span>`).join("")}</div>
          <div class="card-price-row">
            <span class="price">${formatPrice(PRICE)} <small>/ 30ML</small></span>
            <span style="font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--muted-dark)">Unisex</span>
          </div>
          <div class="card-actions">
            <button class="btn btn-gold" type="button" data-add="${i}">+ Add to Bag</button>
            <button class="btn btn-wa-light" type="button" data-wa="${i}">WhatsApp</button>
          </div>
        </div>
      </article>`;
  }).join("");

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    grid.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--tilt-y", `${(x - 0.5) * 9}deg`);
        card.style.setProperty("--tilt-x", `${(0.5 - y) * 9}deg`);
        card.style.setProperty("--shine-x", `${x * 100}%`);
        card.style.setProperty("--shine-y", `${y * 100}%`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }
}

document.querySelectorAll(".filter-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.dataset.filter;
    renderProducts();
  });
});

$("productGrid").addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) return addToCart(Number(add.dataset.add), 1);
  const wa = e.target.closest("[data-wa]");
  if (wa) return requestWhatsAppOrder(singleItemMessage(Number(wa.dataset.wa)));
  const qv = e.target.closest("[data-quickview]");
  if (qv) return openQuickView(Number(qv.dataset.quickview));
});

// Hero Arch Spotlight
document.querySelectorAll("[data-hero-index]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.heroIndex);
    const p = PRODUCTS[idx];
    document.documentElement.style.setProperty("--hero-aura", p.aura);
    $("heroCaption").textContent = `${p.name} — ${p.badge}`;
    openQuickView(idx);
  });
});

// Quick View Modal
function openQuickView(index) {
  const p = PRODUCTS[index];
  document.documentElement.style.setProperty("--hero-aura", p.aura);
  $("quickViewBody").innerHTML = `
    <div class="quickview-grid">
      <img src="${p.image}" alt="${p.name}">
      <div>
        <p class="eyebrow" style="margin-bottom:8px">${p.badge} · 30ML Extrait</p>
        <h3 id="qvTitle" class="serif" style="font-size:2.4rem;color:var(--gold-bright)">${p.name}</h3>
        <p style="color:var(--muted);margin:12px 0 16px">${p.tagline}</p>
        <div class="note-pills" style="margin-bottom:18px">
          ${p.notes.map((n) => `<span class="note-pill" style="background:rgba(217,180,110,0.14);color:var(--gold-bright)">${n}</span>`).join("")}
        </div>
        <p style="font-size:1.5rem;font-weight:600;color:var(--gold-bright);margin-bottom:18px">${formatPrice(PRICE)} <small style="font-size:0.8rem;color:var(--muted);font-weight:400">· Unisex · 30ML</small></p>
        <div class="button-row">
          <button class="btn btn-gold" type="button" id="qvAdd">Add to Bag</button>
          <button class="btn btn-wa" type="button" id="qvWa">Order on WhatsApp</button>
        </div>
      </div>
    </div>`;
  $("qvAdd").onclick = () => { addToCart(index, 1); $("quickViewDialog").close(); };
  $("qvWa").onclick = () => { $("quickViewDialog").close(); requestWhatsAppOrder(singleItemMessage(index)); };
  $("quickViewDialog").showModal();
}

// Interactive Aura Finder
// WhatsApp Checkout Flow
let pendingWaMessage = "";
function requestWhatsAppOrder(message) {
  pendingWaMessage = message;
  try {
    $("customerName").value = localStorage.getItem("asp-name") || "";
    $("deliveryAddress").value = localStorage.getItem("asp-address") || "";
  } catch {}
  $("addressMsg").textContent = "";
  $("addressDialog").showModal();
  $("deliveryAddress").focus();
}

$("waCartBtn").addEventListener("click", () => {
  if (!Object.keys(cart).length) return showToast("Your bag is empty");
  $("cartDialog").close();
  requestWhatsAppOrder(cartMessage());
});

$("deliveryAddressForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("customerName").value.trim();
  const address = $("deliveryAddress").value.trim();
  if (address.length < 10) {
    $("addressMsg").textContent = "Please enter your full delivery address.";
    return;
  }
  try {
    if (name) localStorage.setItem("asp-name", name);
    localStorage.setItem("asp-address", address);
  } catch {}
  const finalMsg = `${pendingWaMessage}\n\n${name ? "Name: " + name + "\n" : ""}Delivery address:\n${address}`;
  $("addressDialog").close();
  window.open(waLink(finalMsg), "_blank", "noopener,noreferrer");
});

// Dialogs & Triggers
document.querySelectorAll("dialog").forEach((d) => {
  d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest("[data-close]")) d.close();
  });
});
["cartBtn", "cartBtn2"].forEach((id) => $(id).addEventListener("click", () => $("cartDialog").showModal()));

document.querySelectorAll(".js-contact").forEach((a) => {
  a.href = waLink("Hello Arabian Snail Perfumes! I have a question about the Golden Series.");
});

// Scroll Progress, Back-to-Top & Reveal
const toTop = $("toTop");
window.addEventListener("scroll", () => {
  $("header").classList.toggle("scrolled", window.scrollY > 30);
  toTop.classList.toggle("show", window.scrollY > 500);
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  $("scrollProgress").style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
}, { passive: true });
toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));

if ("IntersectionObserver" in window) {
  const obs = new IntersectionObserver((entries, o) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-visible");
      o.unobserve(en.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => obs.observe(el));

  const sectionLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const navObs = new IntersectionObserver((entries) => {
    const active = entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (!active) return;
    sectionLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${active.target.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-25% 0px -65% 0px" });
  ["home", "collection", "about", "contact"].forEach((id) => {
    const el = $(id);
    if (el) navObs.observe(el);
  });
}

// Ambient Sakura + Gold Dust Particle Canvas
(function initParticles() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = $("auraCanvas");
  const ctx = canvas.getContext("2d");
  let w, h;
  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);

  const particles = Array.from({ length: 34 }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.5 + Math.random() * 3.2,
    vx: -0.25 + Math.random() * 0.5,
    vy: 0.25 + Math.random() * 0.6,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.02,
    isPetal: i % 3 === 0,
    alpha: 0.25 + Math.random() * 0.45
  }));

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const pt of particles) {
      pt.x += pt.vx + Math.sin(pt.y * 0.01) * 0.25;
      pt.y += pt.vy;
      pt.rot += pt.vrot;
      if (pt.y > h + 20) { pt.y = -20; pt.x = Math.random() * w; }
      if (pt.x > w + 20) pt.x = -20;
      if (pt.x < -20) pt.x = w + 20;

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.globalAlpha = pt.alpha;
      if (pt.isPetal) {
        ctx.fillStyle = "#f4b7c7";
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.r * 2.1, pt.r * 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#f4d898";
        ctx.beginPath();
        ctx.arc(0, 0, pt.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

$("year").textContent = new Date().getFullYear();
renderProducts();
saveCart();
