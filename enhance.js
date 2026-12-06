/* enhance.js - spray animation, scent universe, finder, wishlist, recently viewed.
   Loads AFTER script.js and reuses its globals (PRODUCTS, addToCart, openQuickView, ...). No new libraries. */
(() => {
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MOBILE = matchMedia("(max-width:640px)").matches;
const $q = (s, r = document) => r.querySelector(s);
const T = [
  {c:["#34a882","#7be0b8","#d9ffe9"],s:"leaf",a:"#06231c",b:"#14604a",w:"Emerald mist, ocean waves & botanical leaves"},
  {c:["#f4d898","#fff4d6","#d9b46e"],s:"petal",a:"#1c1608",b:"#6a4e1a",w:"Golden light, jasmine petals & floral particles"},
  {c:["#e8923e","#ffd08a","#b4571c"],s:"spark",a:"#1d0e05",b:"#7a3a12",w:"Amber smoke, desert dust & golden sparks"},
  {c:["#f4b7c7","#ffe0e8","#e88da6"],s:"petal",a:"#240f18",b:"#8a3a58",w:"Sakura petals & soft pink mist"},
  {c:["#6098e0","#a8c8ff","#2c4f9a"],s:"wave",a:"#050a1c",b:"#1a3470",w:"Midnight waves, dark mist & luminous particles"},
  {c:["#e6b256","#ffe3a0","#c08a30"],s:"dust",a:"#1c1306",b:"#775018",w:"Golden sand, desert air & warm amber light"}
];
// Nozzle position as a fraction of the bottle image. Tune per bottle if your artwork differs.
const NOZZLE = PRODUCTS.map(() => ({x:.5, y:.08}));

/* ---------- particle engine (one rAF loop, runs only while needed) ---------- */
function Engine(canvas, ambient) {
  const ctx = canvas.getContext("2d");
  let ps = [], rings = [], raf = 0, th = T[0], em = null, w = 0, h = 0, amb = ambient;
  const mk = (x,y,vx,vy,life,r,kind) => ps.push({x,y,vx,vy,life,max:life,r,kind,rot:Math.random()*6,col:th.c[Math.random()*3|0]});
  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height; canvas.width = w*d; canvas.height = h*d; ctx.setTransform(d,0,0,d,0,0);
  }
  function loop(now) {
    ctx.clearRect(0,0,w,h); ctx.globalCompositeOperation = "lighter";
    if (em && now < em.until) {
      for (let i = 0; i < (RM ? 2 : MOBILE ? 5 : 9); i++) {
        const a = Math.PI*1.1 + (Math.random()-.5)*.5, sp = 2 + Math.random()*5;
        const mist = Math.random() < .6;
        mk(em.x, em.y, Math.cos(a)*sp, Math.sin(a)*sp - .6, 60+Math.random()*60, mist ? 8+Math.random()*10 : 2+Math.random()*3.5, mist ? "mist" : th.s);
      }
    } else em = null;
    if (amb && !RM && Math.random() < (MOBILE ? .15 : .3)) mk(Math.random()*w, -10, (Math.random()-.5)*.6, .4+Math.random()*1.1, 400, 2+Math.random()*3, Math.random()<.2 ? "mist" : th.s);
    if (ps.length > 700) ps.splice(0, ps.length-700);
    ps = ps.filter(p => {
      p.x += p.vx; p.y += p.vy; p.vx = p.vx*.985 + Math.sin(p.y*.02+p.rot)*.03; p.vy = p.vy*.985 - (p.kind==="mist" ? .004 : 0);
      p.rot += .03; p.life--; if (p.kind === "mist") p.r *= 1.012;
      const al = Math.max(0, p.life/p.max); ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle = ctx.strokeStyle = p.col;
      if (p.kind === "mist") {
        const g = ctx.createRadialGradient(0,0,0,0,0,p.r); g.addColorStop(0,p.col); g.addColorStop(1,"rgba(0,0,0,0)");
        ctx.globalAlpha = al*.22; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0,0,p.r,0,6.3); ctx.fill();
      } else {
        ctx.globalAlpha = al*.9; ctx.beginPath();
        if (p.kind==="leaf"||p.kind==="petal") { ctx.ellipse(0,0,p.r*(p.kind==="leaf"?1.8:1.4),p.r*.7,0,0,6.3); ctx.fill(); }
        else if (p.kind==="wave") { ctx.lineWidth = 1.2; ctx.arc(0,0,p.r*2,0,1.7); ctx.stroke(); }
        else { ctx.arc(0,0,p.r*(p.kind==="spark"?.5:.4),0,6.3); ctx.fill(); }
      }
      ctx.restore(); return p.life > 0 && p.y < h+30;
    });
    rings = rings.filter(r => {
      if (r.d-- > 0) return true; r.r += 3.2; r.a -= .008;
      ctx.globalAlpha = Math.max(0,r.a); ctx.strokeStyle = th.c[1]; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(r.x,r.y,r.r,0,6.3); ctx.stroke(); return r.a > 0;
    });
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    raf = (ps.length || rings.length || em || amb) ? requestAnimationFrame(loop) : 0;
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
  return {
    size, start, theme(i) { th = T[i]; },
    spray(x,y) { em = {x,y,until:performance.now()+1100}; for (let i=0;i<4;i++) rings.push({x,y,r:0,a:.55,d:i*16}); start(); },
    ambient(on) { amb = on && !RM; on ? start() : null; },
    stop() { cancelAnimationFrame(raf); raf = 0; ps = []; rings = []; em = null; amb = false; ctx.clearRect(0,0,w,h); }
  };
}
const setStage = (el,i) => { el.style.setProperty("--u1",T[i].a); el.style.setProperty("--u2",T[i].b); };

/* ---------- spray dialog ---------- */
const dlg = document.createElement("dialog");
dlg.className = "modal modal-wide spray-modal"; dlg.setAttribute("aria-label","Experience the fragrance");
dlg.innerHTML = `<button class="modal-close" data-close type="button" aria-label="Close">&times;</button>
<p class="eyebrow" style="margin-bottom:0">Experience the Fragrance</p>
<div class="spray-stage" id="sprayStage"><canvas id="sprayCanvas" aria-hidden="true"></canvas><div class="spray-bottle" id="sprayBottle"><img id="sprayImg" alt=""></div></div>
<p class="spray-caption" id="sprayCap" role="status"></p>
<div class="spray-chips" id="sprayChips"></div>
<div class="button-row" style="justify-content:center"><button class="btn btn-gold" id="sprayGo" type="button">↻ Spray again</button><button class="btn btn-wa" id="sprayWa" type="button">Order on WhatsApp</button></div>`;
document.body.appendChild(dlg);
const sEng = Engine($q("#sprayCanvas"), false), sStage = $q("#sprayStage"), sBottle = $q("#sprayBottle");
let cur = 0, timers = [];
const later = (f,ms) => timers.push(setTimeout(f,ms));
$q("#sprayChips").innerHTML = PRODUCTS.map((p,i) => `<button class="finder-opt" type="button" data-s="${i}">${p.name}</button>`).join("");
function play() {
  timers.forEach(clearTimeout); timers = []; sBottle.classList.remove("press"); sBottle.classList.add("focus");
  later(() => sBottle.classList.add("press"), 350);
  later(() => {
    const b = sBottle.getBoundingClientRect(), c = sStage.getBoundingClientRect(), n = NOZZLE[cur];
    sEng.spray(b.left-c.left+b.width*n.x, b.top-c.top+b.height*n.y);
  }, 520);
  later(() => sBottle.classList.remove("press"), 1500);
}
function pick(i, auto = true) {
  cur = i; sEng.theme(i); setStage(sStage,i);
  $q("#sprayImg").src = PRODUCTS[i].image; $q("#sprayImg").alt = PRODUCTS[i].name + " perfume bottle";
  $q("#sprayCap").textContent = `${PRODUCTS[i].name} — ${T[i].w}`;
  dlg.querySelectorAll("[data-s]").forEach(b => b.classList.toggle("selected", +b.dataset.s === i));
  if (auto) play();
}
function openSpray(i = 1) { if (!dlg.open) dlg.showModal(); sEng.size(); pick(i); }
dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); const s = e.target.closest("[data-s]"); if (s) pick(+s.dataset.s); });
dlg.addEventListener("close", () => { timers.forEach(clearTimeout); sEng.stop(); sBottle.className = "spray-bottle"; });
$q("#sprayGo").onclick = play;
$q("#sprayWa").onclick = () => { dlg.close(); requestWhatsAppOrder(singleItemMessage(cur)); };
addEventListener("resize", () => { if (dlg.open) sEng.size(); });

/* ---------- hero: mouse-reactive bottles + spray CTA ---------- */
const hero = $q(".hero"), arches = $q("#heroArches");
const cta = document.createElement("button"); cta.type = "button"; cta.className = "btn btn-outline"; cta.textContent = "Experience the Fragrance";
cta.onclick = () => openSpray(1); $q(".hero .button-row").appendChild(cta);
if (!RM && matchMedia("(pointer:fine)").matches) {
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    arches.style.setProperty("--ry", ((e.clientX-r.left)/r.width-.5)*14 + "deg");
    arches.style.setProperty("--rx", (.5-(e.clientY-r.top)/r.height)*10 + "deg");
  });
  hero.addEventListener("pointerleave", () => { arches.style.setProperty("--rx","0deg"); arches.style.setProperty("--ry","0deg"); });
}

/* ---------- scent universe ---------- */
const uni = document.createElement("section"); uni.className = "section universe"; uni.id = "universe";
uni.innerHTML = `<div class="container"><div class="section-head"><h2>Choose a Fragrance</h2></div>
<div class="uni-tabs" id="uniTabs">${PRODUCTS.map((p,i) => `<button class="finder-opt" type="button" data-u="${i}">${p.name}</button>`).join("")}</div>
<div class="uni-stage" id="uniStage"><canvas id="uniCanvas" aria-hidden="true"></canvas><img id="uniImg" alt="">
<div class="uni-copy"><p class="eyebrow" id="uniBadge" style="margin-bottom:8px"></p><h3 id="uniName"></h3><p id="uniTag"></p><div class="note-pills" id="uniNotes"></div><p class="uni-world" id="uniWorld"></p>
<div class="button-row"><button class="btn btn-gold" id="uniSpray" type="button">Experience the Fragrance</button><button class="btn btn-outline" id="uniAdd" type="button">Add to Bag</button></div></div></div></div>`;
$q("#about").before(uni);
const nl = $q('.nav-links a[href="#collection"]');
if (nl) { const li = document.createElement("li"); li.innerHTML = '<a href="#universe">Universe</a>'; nl.closest("li").after(li); }
const uStage = $q("#uniStage"), uEng = Engine($q("#uniCanvas"), true); let uCur = 0, uVis = false;
function uniPick(i) {
  uCur = i; const p = PRODUCTS[i]; setStage(uStage,i); uEng.theme(i);
  $q("#uniImg").src = p.image; $q("#uniImg").alt = p.name + " perfume bottle";
  $q("#uniBadge").textContent = p.badge; $q("#uniName").textContent = p.name; $q("#uniTag").textContent = p.tagline;
  $q("#uniNotes").innerHTML = p.notes.map(n => `<span class="note-pill">${n}</span>`).join(""); $q("#uniWorld").textContent = T[i].w;
  uni.querySelectorAll("[data-u]").forEach(b => b.classList.toggle("selected", +b.dataset.u === i));
}
$q("#uniTabs").addEventListener("click", e => { const b = e.target.closest("[data-u]"); if (b) uniPick(+b.dataset.u); });
$q("#uniSpray").onclick = () => openSpray(uCur); $q("#uniAdd").onclick = () => addToCart(uCur, 1);
uniPick(0);
if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => {
  uVis = en.isIntersecting; if (uVis && !RM) { uEng.size(); uEng.ambient(true); } else uEng.stop();
}).observe(uStage);
addEventListener("resize", () => { if (uVis) uEng.size(); });


/* ---------- wishlist + recently viewed (localStorage, with fallbacks) ---------- */
let wish = []; try { wish = JSON.parse(localStorage.getItem("asp-wish")) || []; } catch {}
const grid = $q("#productGrid");
function hearts() {
  grid.querySelectorAll(".card").forEach(c => {
    if (c.querySelector(".heart")) return; const i = +c.dataset.index, b = document.createElement("button");
    b.type = "button"; b.className = "heart"; b.textContent = "♥"; b.setAttribute("aria-label","Wishlist " + PRODUCTS[i].name);
    b.setAttribute("aria-pressed", wish.includes(i)); c.appendChild(b);
  });
}
grid.addEventListener("click", e => {
  const b = e.target.closest(".heart"); if (!b) return; const i = +b.closest(".card").dataset.index, on = !wish.includes(i);
  wish = on ? [...wish, i] : wish.filter(x => x !== i); b.setAttribute("aria-pressed", on);
  try { localStorage.setItem("asp-wish", JSON.stringify(wish)); } catch {}
  showToast(on ? `${PRODUCTS[i].name} saved to wishlist` : `${PRODUCTS[i].name} removed from wishlist`);
});
new MutationObserver(hearts).observe(grid, {childList:true}); hearts();

let recent = []; try { recent = JSON.parse(localStorage.getItem("asp-recent")) || []; } catch {}
const rec = document.createElement("div"); rec.className = "recent"; rec.hidden = true;
rec.innerHTML = '<h3>Recently viewed</h3><div class="recent-row"></div>'; grid.after(rec);
function renderRecent() {
  rec.hidden = !recent.length;
  $q(".recent-row", rec).innerHTML = recent.map(i => `<button type="button" data-r="${i}"><img src="${PRODUCTS[i].image}" alt="">${PRODUCTS[i].name}</button>`).join("");
}
rec.addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (b) openQuickView(+b.dataset.r); });
renderRecent();
const baseQV = openQuickView;
window.openQuickView = function (i) {
  baseQV(i); recent = [i, ...recent.filter(x => x !== i)].slice(0,4);
  try { localStorage.setItem("asp-recent", JSON.stringify(recent)); } catch {} renderRecent();
  const row = $q("#quickViewBody .button-row");
  if (row) { const b = document.createElement("button"); b.type = "button"; b.className = "btn btn-outline"; b.textContent = "Experience";
    b.onclick = () => { $q("#quickViewDialog").close(); openSpray(i); }; row.appendChild(b); }
};
})();
