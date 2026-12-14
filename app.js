"use strict";
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- menu data: official menu images sent by the owner, 14 Dec 2026 ----------
   Every item and price below is transcribed from the two official menu photos
   (assets/menu-official-1.webp / menu-official-2.webp). Nothing else is sold. */
const MENU = {
  sandwiches: {
    label: "ساندوتشات", icon: "🥙",
    items: [
      ["ساندوتش كفتة", "من قسم الساندوتشات في المنيو الرسمي.", 60],
      ["ساندوتش شيش", "من قسم الساندوتشات في المنيو الرسمي.", 50],
      ["ساندوتش طرب", "من قسم الساندوتشات في المنيو الرسمي.", 75],
      ["ساندوتش كبدة", "من قسم الساندوتشات في المنيو الرسمي.", 50],
      ["ساندوتش استيك", "من قسم الساندوتشات في المنيو الرسمي.", 90],
      ["حواوشي", "من قسم الساندوتشات في المنيو الرسمي.", 70],
      ["حواوشي موتزاريلا", "من قسم الساندوتشات في المنيو الرسمي.", 80],
      ["ساندوتش كفتة فراخ", "من قسم الساندوتشات في المنيو الرسمي.", 45],
      ["ساندوتش استيك دونر", "دونر + استيك + خيار مخلل.", 150],
      ["ساندوتش 1/2 مشوي", "فراخ + كابوتشا + صوص شيتوس.", 130],
      ["ساندوتش فروج", "قطع دجاج + خيار مخلل + تومية.", 100],
    ],
  },
  weight: {
    label: "مشويات بالوزن", icon: "⚖️", sizes: ["كيلو", "نص كيلو", "ربع كيلو"],
    items: [
      ["كفتة", "كفتة بالوزن من المنيو الرسمي.", {"كيلو": 700, "نص كيلو": 350, "ربع كيلو": 175}],
      ["طرب", "طرب بالوزن من المنيو الرسمي.", {"كيلو": 800, "نص كيلو": 400, "ربع كيلو": 200}],
      ["استيك فلتو", "استيك فلتو بالوزن من المنيو الرسمي.", {"كيلو": 850, "نص كيلو": 425, "ربع كيلو": 210}],
      ["فراخ", "فراخ بالوزن من المنيو الرسمي.", {"كيلو": 360, "نص كيلو": 180, "ربع كيلو": 90}],
    ],
  },
  meals: {
    label: "وجبات", icon: "🍗",
    items: [
      ["وجبة 3 قطع فراخ شيش وكفتة فراخ وكبدة", "3 قطع فراخ شيش + سيخ كفتة فراخ + شريحة كبدة.", 180],
      ["وجبة ربع فرخة وأرز وسلطات", "ربع فرخة + أرز + سلطات.", 120],
      ["وجبة ربع فراخ وسيخ كفتة", "ربع فراخ + 1 سيخ كفتة + سلطات + أرز.", 150],
      ["وجبة نص فراخ وأرز وسلطات ورايب", "نص فراخ + أرز + سلطات + رايب.", 200],
      ["وجبة نص فراخ وسيخ كفتة وويسكي", "نص فراخ + سيخ كفتة + أرز + سلطات + ويسكي.", 250],
      ["وجبة ربع فراخ وسيخ كفتة وكفتة فراخ وويسكي", "ربع فراخ + سيخ كفتة + سيخ كفتة فراخ + ويسكي.", 200],
    ],
  },
  boxes: {
    label: "بوكسات", icon: "🎁",
    items: [
      ["بوكس الأكيل", "1 كفتة + 1 شيش + 1 طرب + 1 حواوشي + سلطات + 1 ويسكي.", 250],
      ["بوكس 1/2 مشوي", "1 كفتة + 1 شيش + 1 كفتة فراخ + حواوشي.", 200],
      ["بوكس الشلة", "2 كفتة + 2 شيش + 2 كفتة فراخ + 2 حواوشي + 1 كبدة + 1 طرب.", 550],
      ["بوكس التوفير", "1 كفتة + 1 شيش + 1 كبدة.", 150],
      ["بوكس المزاج", "1 استيك + 1 طرب + 1 حواوشي + 1 شيش + 1 كبدة.", 320],
    ],
  },
  drinks: {
    label: "مشروبات", icon: "🥤",
    items: [
      ["بيبسي", "من قسم المشروبات في المنيو الرسمي.", 30],
      ["شاي على الفحم", "من قسم المشروبات في المنيو الرسمي.", 15],
      ["ويسكي", "من قسم المشروبات في المنيو الرسمي.", 10],
      ["صن شاين", "من قسم المشروبات في المنيو الرسمي.", 50],
      ["مياه", "من قسم المشروبات في المنيو الرسمي.", 10],
    ],
  },
};
const priceOf = (price, size = "") =>
  (price && typeof price === "object") ? price[size] : price;
const fmtPrice = (n) => `${n} جنيه`;

/* real licensed photography, one photo per menu item matching its main
   ingredient (see PROVENANCE.md) — generic licensed photos, not the
   restaurant's own dishes */
const PHOTOS = {
  sandwiches: ["menu-sand-kofta", "chicken-skewers", "menu-sand-tarb", "menu-sand-liver",
    "menu-sand-steak", "menu-sand-hawawshi", "menu-sand-hawawshi-mozz", "menu-sand-chicken-kofta",
    "menu-sand-doner", "menu-sand-half", "menu-sand-furooj"],
  weight: ["kofta-skewers", "menu-weight-tarb", "menu-weight-fillet", "grilled-chicken"],
  meals: ["menu-meal-1", "menu-meal-2", "menu-meal-3", "menu-meal-4", "menu-meal-5", "menu-meal-6"],
  boxes: ["menu-box-akeel", "menu-box-half", "mixed-platter", "menu-box-tawfeer", "menu-box-mazag"],
  drinks: ["menu-drink-pepsi", "menu-drink-tea", "menu-drink-whiskey", "menu-drink-sunshine", "menu-drink-water"],
};
const PHOTO_ALT = {
  "menu-sand-kofta": "طبق أسياخ كفتة مشوية مع خضار",
  "chicken-skewers": "أسياخ شيش فراخ حقيقية على شواية فحم",
  "menu-sand-tarb": "أسياخ لحم مفروم مشوية لامعة على الشواية",
  "menu-sand-liver": "شرائح كبدة متشوحة مع بصل وفلفل في طاسة",
  "menu-sand-steak": "ساندوتش شرائح استيك مع خضار ورقية",
  "menu-sand-hawawshi": "عيش محشي لحم مفروم متبل مخبوز على الطريقة الشرقية",
  "menu-sand-hawawshi-mozz": "عيش محشي جبنة موتزاريلا سايحة",
  "menu-sand-chicken-kofta": "أسياخ كفتة فراخ مشوية على لوح خشب",
  "menu-sand-doner": "ساندوتش دونر ملفوف مقطوع يبين الحشو",
  "menu-sand-half": "ساندوتش فراخ مقرمشة مع كابوتشا وصوص",
  "menu-sand-furooj": "ساندوتش فراخ مشوي ملفوف مقطوع نصفين",
  "kofta-skewers": "أسياخ كفتة حقيقية على الفحم",
  "menu-weight-tarb": "أسياخ لحم مفروم تتشوي فوق جمر ودخان",
  "menu-weight-fillet": "شرائح استيك فلتو مشوية مقطعة",
  "grilled-chicken": "فراخ حقيقية تتشوي على الشواية",
  "menu-meal-1": "صينية مشاوي مشكلة: شيش وكفتة ومشويات",
  "menu-meal-2": "فراخ مشوية مع أرز أبيض وسلطة طماطم",
  "menu-meal-3": "أسياخ مشوية فوق أرز مع سلطة جانبية",
  "menu-meal-4": "صينية فراخ مشوية مع أرز وسلطات وصوصات",
  "menu-meal-5": "طبق كفتة وفراخ مشوية مع أرز",
  "menu-meal-6": "طبق أسياخ كفتة وفراخ مشكلة مع خضار",
  "menu-box-akeel": "صينية مشاوي مشكلة كفتة وشيش وطرب",
  "menu-box-half": "طبق مشاوي مشكلة كفتة وفراخ وكبدة",
  "mixed-platter": "صينية مشاوي مشكلة كبيرة للشلة",
  "menu-box-tawfeer": "طبق أسياخ كفتة مشوية مع خضار",
  "menu-box-mazag": "صينية مشاوي مشكلة استيك وطرب وكفتة",
  "menu-drink-pepsi": "كوب مشروب غازي غامق مثلج بالتلج",
  "menu-drink-tea": "كوباية شاي أحمر سخنة",
  "menu-drink-whiskey": "كوب مشروب مثلج طويل",
  "menu-drink-sunshine": "كوب عصير برتقال مع شريحة برتقال",
  "menu-drink-water": "مياه بتتصب من إزازة في كوباية",
};
const photoFor = (catKey, i) => PHOTOS[catKey][i % PHOTOS[catKey].length];

/* ---------- order state ---------- */
const order = new Map(); // key -> {name, detail, qty, price}
const orderCountEls = [$("#orderCount")];

function orderTotalQty() {
  return [...order.values()].reduce((a, i) => a + i.qty, 0);
}
function orderTotalPrice() {
  return [...order.values()].reduce((a, i) => a + i.qty * i.price, 0);
}
function renderOrder() {
  const n = orderTotalQty();
  orderCountEls.forEach((el) => {
    el.textContent = n;
    el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
  });
  const body = $("#drawerBody");
  $("#orderTotal").textContent = fmtPrice(orderTotalPrice());
  const cartBar = $("#cartBar");
  $("#cartCount").textContent = n;
  $("#cartTotal").textContent = fmtPrice(orderTotalPrice());
  $("#cartLabel").textContent = n ? `${n} ${n === 1 ? "صنف" : "أصناف"} في سلتك` : "سلتك فاضية";
  $("#openCheckout").disabled = !n;
  cartBar.classList.toggle("has-items", !!n);
  if (!order.size) {
    body.innerHTML = `<div class="drawer-empty"><span class="big">🔥</span>
      لسه ما اخترتش حاجة.<br>روح للمنيو وضيف اللي نفسك فيه.</div>`;
    return;
  }
  body.innerHTML = [...order.entries()].map(([key, i], n) => `
    <div class="order-line" style="animation-delay:${n * 70}ms">
      <div class="name">${i.name}${i.detail ? `<small>${i.detail}</small>` : ""}<small class="line-price">${fmtPrice(i.price)} × ${i.qty} = <b>${fmtPrice(i.price * i.qty)}</b></small></div>
      <div class="qty">
        <button type="button" data-dec="${key}" aria-label="تقليل ${i.name}">−</button>
        <b>${i.qty}</b>
        <button type="button" data-inc="${key}" aria-label="زيادة ${i.name}">+</button>
      </div>
    </div>`).join("");
}
function flyToCart(sourceEl) {
  const bar = $("#cartBar");
  const pulse = () => {
    bar.classList.remove("pulse"); void bar.offsetWidth; bar.classList.add("pulse");
    const c = $("#cartCount");
    c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
  };
  if (reduced || !sourceEl) { pulse(); return; }
  const card = sourceEl.closest("article");
  const img = card ? card.querySelector("img") : null;
  const b = bar.getBoundingClientRect();
  const targetX = b.left + 44, targetY = b.top + b.height / 2;
  if (!img) { pulse(); return; }
  const a = img.getBoundingClientRect();
  if (a.bottom < 0 || a.top > innerHeight) { pulse(); return; }
  const clone = img.cloneNode();
  clone.className = "fly-photo";
  clone.removeAttribute("loading");
  Object.assign(clone.style, {
    left: a.left + "px", top: a.top + "px",
    width: a.width + "px", height: a.height + "px", margin: "0",
  });
  document.body.appendChild(clone);
  const dx = targetX - (a.left + a.width / 2);
  const dy = targetY - (a.top + a.height / 2);
  const anim = clone.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1, borderRadius: "16px" },
    { transform: `translate(${dx * .55}px,${dy * .55 - 110}px) scale(.45) rotate(-4deg)`, opacity: .95, offset: .55 },
    { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(6deg)`, opacity: .25, borderRadius: "50%" },
  ], { duration: 820, easing: "cubic-bezier(.22,1,.36,1)" });
  anim.onfinish = () => { clone.remove(); pulse(); };
  anim.oncancel = () => clone.remove();
}
function addToOrder(name, detail = "", sourceEl = null, price = 0) {
  const key = name + "|" + detail;
  const cur = order.get(key) || { name, detail, qty: 0, price };
  cur.qty += 1;
  order.set(key, cur);
  renderOrder();
  if (sourceEl) {
    sourceEl.classList.remove("added"); void sourceEl.offsetWidth; sourceEl.classList.add("added");
    if (!sourceEl.dataset.label) sourceEl.dataset.label = sourceEl.textContent;
    sourceEl.textContent = "اتضافت لطلبك ✓";
    clearTimeout(sourceEl._confirmTimer);
    sourceEl._confirmTimer = setTimeout(() => { sourceEl.textContent = sourceEl.dataset.label; }, 1400);
    flyToCart(sourceEl);
  }
  toast(`اتضاف «${name}${detail ? " — " + detail : ""}» بـ${fmtPrice(price)} لطلبك 🔥`);
}
$("#drawerBody").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
  if (inc) order.get(inc.dataset.inc).qty += 1;
  if (dec) {
    const item = order.get(dec.dataset.dec);
    item.qty -= 1;
    if (item.qty <= 0) order.delete(dec.dataset.dec);
  }
  if (inc || dec) renderOrder();
});

/* ---------- status announcements (aria-live only, nothing fixed/floating) ---------- */
function toast(msg) { $("#toast").textContent = msg; }

/* ---------- drawer ---------- */
const drawer = $("#orderDrawer"), backdrop = $("#drawerBackdrop");
function setDrawer(open) {
  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  if (open) {
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add("show"));
  } else {
    backdrop.classList.remove("show");
    setTimeout(() => { if (!drawer.classList.contains("open")) backdrop.hidden = true; }, reduced ? 0 : 460);
  }
  document.body.style.overflow = open ? "hidden" : "";
}
$("#openOrder").addEventListener("click", () => setDrawer(true));
$("#openCheckout").addEventListener("click", () => setDrawer(true));
$("#closeOrder").addEventListener("click", () => setDrawer(false));
backdrop.addEventListener("click", () => setDrawer(false));
addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });


/* ---------- checkout: customer data + optional location + WhatsApp ---------- */
/* WhatsApp order number (international format, no +).
   TEMPORARY trial number: the owner's own 01122766913, because the
   restaurant numbers 01112030721 / 01042436767 have no WhatsApp.
   Replace with the restaurant's WhatsApp number when available. */
const WHATSAPP_NUMBER = "201122766913";
let customerLocation = "";
$("#coLocate").addEventListener("click", () => {
  const status = $("#coLocationStatus");
  if (!navigator.geolocation) {
    status.textContent = "المتصفح مش بيدعم تحديد الموقع — اكتب عنوانك بالتفصيل وخلاص.";
    return;
  }
  status.className = "co-location-status";
  status.textContent = "بنحدد موقعك…";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      customerLocation = `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
      status.className = "co-location-status ok";
      status.textContent = "تمام، اتحدد موقعك وهيتبعت مع الطلب ✓";
    },
    () => {
      customerLocation = "";
      status.className = "co-location-status";
      status.textContent = "ما قدرناش نحدد الموقع — عادي، اكتب عنوانك بالتفصيل وكمل طلبك.";
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
});
function buildWhatsAppMessage() {
  const lines = [...order.values()].map((i) =>
    `• ${i.name}${i.detail ? " (" + i.detail + ")" : ""} × ${i.qty} — ${fmtPrice(i.price * i.qty)}`);
  const parts = [
    "طلب جديد من موقع نص مشوي 🔥",
    "",
    ...lines,
    "",
    `الإجمالي: ${fmtPrice(orderTotalPrice())}`,
    "حساب الأوردر غير شامل مصاريف التوصيل",
    "",
    `الاسم: ${$("#coName").value.trim()}`,
    `رقم الموبايل: ${$("#coPhone").value.trim()}`,
    `العنوان: ${$("#coAddress").value.trim()}`,
  ];
  const notes = $("#coNotes").value.trim();
  if (notes) parts.push(`ملاحظات: ${notes}`);
  if (customerLocation) parts.push(`موقعي الحالي: ${customerLocation}`);
  return parts.join("\n");
}
$$("#checkoutForm input, #checkoutForm textarea").forEach((el) =>
  el.addEventListener("input", () => { el.classList.remove("invalid"); $("#coError").textContent = ""; }));
$("#submitOrder").addEventListener("click", () => {
  const err = $("#coError");
  const fields = [
    [$("#coName"), (v) => v.trim().length >= 2, "اكتب اسمك"],
    [$("#coPhone"), (v) => /^(\+?20)?01[0-9]{9}$/.test(v.replace(/[\s-]/g, "")), "اكتب رقم موبايل صحيح من 11 رقم يبدأ بـ01"],
    [$("#coAddress"), (v) => v.trim().length >= 8, "اكتب عنوانك بالتفصيل"],
  ];
  err.textContent = "";
  if (!order.size) { err.textContent = "سلتك فاضية — ضيف صنف الأول."; return; }
  for (const [el, ok, msg] of fields) {
    const valid = ok(el.value);
    el.classList.toggle("invalid", !valid);
    if (!valid) { err.textContent = msg; el.focus(); return; }
  }
  if (!WHATSAPP_NUMBER) {
    err.textContent = "رقم واتساب المطعم لسه ما اتحددش — كلمنا على أي رقم من الرقمين تحت.";
    toast("رقم واتساب المطعم غير محدد بعد");
    return;
  }
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage())}`;
  window.open(url, "_blank", "noopener");
});

$("#copyOrder").addEventListener("click", async (e) => {
  const btn = e.currentTarget, label = btn.textContent;
  if (!order.size) { toast("قائمة طلبك فاضية لسه"); return; }
  const lines = [...order.values()].map((i) =>
    `• ${i.name}${i.detail ? " (" + i.detail + ")" : ""} × ${i.qty} — ${fmtPrice(i.price * i.qty)}`);
  const text = `طلب من موقع نص مشوي:\n${lines.join("\n")}\nالإجمالي: ${fmtPrice(orderTotalPrice())}`;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = "اتنسخ طلبك ✅";
    setTimeout(() => { btn.textContent = label; }, 2200);
    toast("اتنسخ طلبك — الصقه أو اقراه في المكالمة");
  } catch {
    btn.textContent = "اقرأ طلبك في المكالمة";
    setTimeout(() => { btn.textContent = label; }, 2200);
    toast("ما قدرناش ننسخ، اقرأ طلبك في المكالمة");
  }
});

/* ---------- menu tabs + grid ---------- */
const tabsEl = $("#tabs"), pill = $("#tabPill"), grid = $("#menuGrid");
const tabKeys = Object.keys(MENU);
tabsEl.insertAdjacentHTML("beforeend", tabKeys.map((k, i) =>
  `<button type="button" role="tab" class="tab-btn${i === 0 ? " active" : ""}" data-tab="${k}" aria-selected="${i === 0}">${MENU[k].icon} ${MENU[k].label}</button>`
).join(""));

function movePill(btn) {
  if (!btn) return;
  pill.style.width = btn.offsetWidth + "px";
  pill.style.height = btn.offsetHeight + "px";
  pill.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop - 6.4}px)`;
}
let activeTab = tabKeys[0];
function renderMenu(key, query = "") {
  activeTab = key;
  const q = query.trim();
  let entries = [];
  if (q) {
    for (const [ck, cat] of Object.entries(MENU)) {
      cat.items.forEach(([name, desc, price], i) => {
        if ((name + " " + desc + " " + cat.label).includes(q))
          entries.push({ ck, cat, name, desc, price, i });
      });
    }
  } else {
    const cat = MENU[key];
    entries = cat.items.map(([name, desc, price], i) => ({ ck: key, cat, name, desc, price, i }));
  }
  if (!entries.length) {
    grid.innerHTML = `<p class="menu-empty">ما لقيناش «${q}» في المنيو — جرّب كلمة تانية أو كلمنا على الرقمين.</p>`;
    return;
  }
  grid.innerHTML = entries.map(({ ck, cat, name, desc, price, i }, n) => {
    const photo = photoFor(ck, i);
    return `
    <article class="dish" style="animation-delay:${n * 70}ms">
      <figure class="dish-photo">
        <img src="assets/photos/${photo}.webp" alt="${PHOTO_ALT[photo]}" width="800" height="560" loading="${n < 4 ? "eager" : "lazy"}" decoding="async">
        ${q ? `<span class="dish-cat">${cat.label}</span>` : ""}
      </figure>
      <h3>${name}</h3>
      <p>${desc}</p>
      ${cat.sizes ? `<div class="size-row" role="group" aria-label="اختر الوزن">
        ${cat.sizes.map((s, j) => `<button type="button" class="size-chip${j === 0 ? " sel" : ""}" data-size="${s}" data-price="${priceOf(price, s)}">${s}<small>${priceOf(price, s)} ج</small></button>`).join("")}
      </div>` : ""}
      <div class="dish-foot">
        <span class="dish-price"><b>${priceOf(price, cat.sizes ? cat.sizes[0] : "")}</b> جنيه</span>
        <button type="button" class="add-btn" data-add="${name}" data-price="${priceOf(price, cat.sizes ? cat.sizes[0] : "")}">ضيف لطلبي +</button>
      </div>
    </article>`;
  }).join("");
  attachTilt();
  observeDishPhotos();
}

/* Start loading menu/box photos well before they enter the viewport so a
   fast scroll never lands on an empty black card. Native lazy loading alone
   only begins near the viewport; flipping to eager at 800px ahead keeps the
   initial page light while guaranteeing photos are ready when seen. */
const photoIO = ("IntersectionObserver" in window) ? new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const img = en.target.tagName === "IMG" ? en.target : en.target.querySelector("img");
    if (img && img.loading === "lazy") img.loading = "eager";
    photoIO.unobserve(en.target);
  });
}, { rootMargin: "800px 400px" }) : null;
function observeDishPhotos() {
  if (!photoIO) return;
  $$("#menuGrid .dish-photo, #boxesRow .box-card").forEach((el) => photoIO.observe(el));
}
tabsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn || btn.classList.contains("active")) return;
  $$(".tab-btn", tabsEl).forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
  btn.classList.add("active");
  btn.setAttribute("aria-selected", "true");
  movePill(btn);
  $("#menuSearch").value = "";
  renderMenu(btn.dataset.tab);
});
grid.addEventListener("click", (e) => {
  const chip = e.target.closest(".size-chip");
  if (chip) {
    $$(".size-chip", chip.parentElement).forEach((c) => c.classList.remove("sel"));
    void chip.offsetWidth;
    chip.classList.add("sel");
    const card = chip.closest(".dish");
    const priceEl = $(".dish-price b", card), addBtn = $("[data-add]", card);
    if (priceEl) {
      priceEl.textContent = chip.dataset.price;
      priceEl.classList.remove("price-pop"); void priceEl.offsetWidth;
      priceEl.classList.add("price-pop");
    }
    if (addBtn) addBtn.dataset.price = chip.dataset.price;
    return;
  }
  const add = e.target.closest("[data-add]");
  if (add) {
    const card = add.closest(".dish");
    const size = $(".size-chip.sel", card)?.dataset.size || "";
    addToOrder(add.dataset.add, size, add, +add.dataset.price);
  }
});

let searchTimer;
$("#menuSearch").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => renderMenu(activeTab, e.target.value), 160);
});

/* 3D tilt (fine pointers only) — smoothed with rAF lerp */
const finePointer = matchMedia("(pointer:fine)").matches;
function tiltify(card, strength = 7, lift = -6, allowTouch = false) {
  if (reduced || (!finePointer && !allowTouch) || card.dataset.tiltBound) return;
  card.dataset.tiltBound = "1";
  let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, hovering = false;
  const step = () => {
    cx += (tx - cx) * .16; cy += (ty - cy) * .16;
    card.style.transform =
      `perspective(760px) rotateY(${cx * -strength}deg) rotateX(${cy * strength}deg) translateY(${hovering ? lift : 0}px) scale(${hovering ? 1.015 : 1})`;
    if (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) raf = requestAnimationFrame(step);
    else if (!hovering) card.style.transform = "";
  };
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - .5;
    ty = (e.clientY - r.top) / r.height - .5;
    hovering = true;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  });
  card.addEventListener("pointerleave", () => {
    hovering = false; tx = 0; ty = 0;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  });
}
function attachTilt() {
  $$(".dish", grid).forEach((c) => tiltify(c, 7, -6));
}

/* ---------- boxes row ---------- */
$("#boxesRow").innerHTML = MENU.boxes.items.map(([name, desc, price], i) => `
  <article class="box-card">
    <img class="box-photo" src="assets/photos/${photoFor("boxes", i)}.webp" alt="${PHOTO_ALT[photoFor("boxes", i)]}" width="800" height="1000" loading="lazy" decoding="async">
    <span class="box-shade" aria-hidden="true"></span>
    <span class="box-num" aria-hidden="true">${i + 1}</span>
    <span class="box-price">${price} جنيه</span>
    <h3>${name}</h3>
    <p>${desc}</p>
    <button type="button" class="add-btn" data-box="${name}" data-price="${price}">ضيف لطلبي +</button>
  </article>`).join("");
$("#boxesRow").addEventListener("click", (e) => {
  const b = e.target.closest("[data-box]");
  if (b) addToOrder(b.dataset.box, "", b, +b.dataset.price);
});

/* ---------- marquee duplicate for seamless loop ---------- */
const track = $("#marqueeTrack");
track.innerHTML += track.innerHTML;

/* ---------- reveal on scroll + counters ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    $$("[data-count]", en.target).forEach(runCounter);
    if (en.target.hasAttribute("data-count")) runCounter(en.target);
    io.unobserve(en.target);
  });
}, { threshold: 0.05, rootMargin: "120px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

function runCounter(el) {
  if (el.dataset.done) return;
  el.dataset.done = "1";
  const target = +el.dataset.count;
  if (reduced) { el.textContent = target; return; }
  const t0 = performance.now(), dur = 1300;
  (function tick(now) {
    const p = Math.min((now - t0) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

/* ---------- hero parallax only (header is static, nothing fixed while scrolling) ---------- */
const parallaxEls = $$("[data-parallax]");
let ticking = false;
function onScroll() {
  const y = scrollY;
  if (!reduced && y < innerHeight * 1.2) {
    parallaxEls.forEach((el) => {
      el.style.translate = `0 ${y * parseFloat(el.dataset.parallax)}px`;
    });
  }
  ticking = false;
}
addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}, { passive: true });

/* hero layered parallax + fire glow following pointer/touch */
if (!reduced) {
  const hero = $("#hero"), fire = $("#cursorFire"), bg = $(".hero-bg"),
    ghost = $(".hero-ghost"), badge = $(".hero-badge"), archWrap = $(".hero-arch-wrap"),
    copy = $(".hero-copy");
  let px = .5, py = .5, cx = .5, cy = .5, heroRaf = 0, heroActive = false;
  let heroRect = hero.getBoundingClientRect();
  addEventListener("resize", () => { heroRect = hero.getBoundingClientRect(); }, { passive: true });
  const heroStep = () => {
    cx += (px - cx) * .12; cy += (py - cy) * .12;
    const x = cx - .5, y = cy - .5, r = heroRect;
    fire.style.transform = `translate(${cx * r.width - fire.offsetWidth / 2}px,${cy * r.height - fire.offsetHeight / 2}px)`;
    bg.style.transform = `scale(1.045) translate(${x * -16}px,${y * -10}px)`;
    ghost.style.translate = `${x * -38}px ${y * -24}px`;
    copy.style.translate = `${x * 7}px ${y * 5}px`;
    if (heroActive || Math.abs(px - cx) > .0008 || Math.abs(py - cy) > .0008)
      heroRaf = requestAnimationFrame(heroStep);
  };
  hero.addEventListener("pointermove", (e) => {
    heroRect = hero.getBoundingClientRect();
    const r = heroRect;
    px = (e.clientX - r.left) / r.width;
    py = (e.clientY - r.top) / r.height;
    heroActive = true;
    hero.classList.add("fire-awake");
    cancelAnimationFrame(heroRaf); heroRaf = requestAnimationFrame(heroStep);
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    heroActive = false; px = .5; py = .72;
    hero.classList.remove("fire-awake");
    cancelAnimationFrame(heroRaf); heroRaf = requestAnimationFrame(heroStep);
  });
}

/* magnetic primary buttons (desktop only) */
if (!reduced && finePointer) {
  $$(".btn-ember,.call-btn").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      btn.style.transform = `translate(${x * 12}px,${y * 9 - 3}px) scale(1.03)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
  $$(".box-card").forEach((c) => tiltify(c, 6, -10));
}

tiltify($(".hero-arch-wrap"), 5, -4, true);

/* drag rows with inertia (mouse); touch keeps native scroll + snap */
function dragRow(row) {
  if (!row || reduced) return;
  let down = false, startX = 0, startScroll = 0, lastX = 0, lastT = 0, velocity = 0, momentum = 0, moved = false;
  row.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    down = true; moved = false;
    startX = lastX = e.clientX; startScroll = row.scrollLeft;
    lastT = performance.now(); velocity = 0;
    cancelAnimationFrame(momentum);
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5 && !moved) { moved = true; row.classList.add("dragging"); }
    if (!moved) return;
    row.scrollLeft = startScroll - dx; /* grab-follow; RTL next = drag right */
    const now = performance.now();
    velocity = (e.clientX - lastX) / Math.max(now - lastT, 1);
    lastX = e.clientX; lastT = now;
  }, { passive: true });
  addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    row.classList.remove("dragging");
    if (!moved) return;
    let v = -velocity * 16;
    const glide = () => {
      v *= .94;
      row.scrollLeft += v;
      if (Math.abs(v) > .4) momentum = requestAnimationFrame(glide);
    };
    momentum = requestAnimationFrame(glide);
  });
  row.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
}
dragRow($("#boxesRow"));

/* gentle image parallax on scroll */
if (!reduced) {
  const parallaxImgs = $$(".box-photo");
  let pTick = false;
  const imgParallax = () => {
    parallaxImgs.forEach((img) => {
      const r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const offset = ((r.top + r.height / 2) / innerHeight - .5) * -18;
      img.style.translate = `0 ${offset.toFixed(1)}px`;
    });
    pTick = false;
  };
  addEventListener("scroll", () => {
    if (!pTick) { pTick = true; requestAnimationFrame(imgParallax); }
  }, { passive: true });
  requestAnimationFrame(imgParallax);
}

/* ---------- sparks canvas ---------- */
(function sparks() {
  const canvas = $("#sparks");
  if (reduced || !canvas) return;
  const ctx = canvas.getContext("2d");
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const sg = sprite.getContext("2d").createRadialGradient(32, 32, 0, 32, 32, 32);
  sg.addColorStop(0, "rgba(255,240,210,1)");
  sg.addColorStop(.35, "rgba(255,176,58,.85)");
  sg.addColorStop(1, "rgba(230,59,18,0)");
  const sctx = sprite.getContext("2d");
  sctx.fillStyle = sg; sctx.fillRect(0, 0, 64, 64);
  let W, H, parts = [], raf, running = false, t = 0;
  const maxParts = () => (innerWidth <= 640 ? 30 : innerWidth <= 1024 ? 40 : 54);
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth <= 640 ? 1 : 1.25);
    W = canvas.offsetWidth; H = canvas.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(anywhere = false) {
    const big = Math.random() < .12;
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 10,
      r: big ? Math.random() * 2.2 + 2.6 : Math.random() * 2.2 + .7,
      vy: -(Math.random() * 1.25 + .45) * (big ? .75 : 1),
      vx: (Math.random() - .5) * .55,
      life: anywhere ? Math.random() * 180 : 0,
      max: 280 + Math.random() * 240,
      hue: 16 + Math.random() * 30,
      phase: Math.random() * Math.PI * 2,
    };
  }
  function frame() {
    if (!running) return;
    t++;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    const cap = maxParts();
    if (parts.length < cap && Math.random() < .72) parts.push(spawn());
    parts = parts.filter((p) => p.life < p.max && p.y > -14);
    const gust = Math.sin(t / 190) * .32;
    for (const p of parts) {
      p.life++;
      p.x += p.vx + gust + Math.sin(p.life / 20 + p.phase) * .42;
      p.y += p.vy * (1 + Math.sin(p.life / 34 + p.phase) * .18);
      const fade = Math.sin((p.life / p.max) * Math.PI);
      const flicker = .72 + Math.sin(p.life / 5 + p.phase) * .28;
      const rad = p.r * flicker * 3;
      ctx.globalAlpha = fade * .9;
      ctx.drawImage(sprite, p.x - rad, p.y - rad, rad * 2, rad * 2);
    }
    raf = requestAnimationFrame(frame);
  }
  resize();
  parts = Array.from({ length: Math.round(maxParts() * .65) }, () => spawn(true));
  addEventListener("resize", resize);
  new IntersectionObserver(([en]) => {
    running = en.isIntersecting && !document.hidden;
    cancelAnimationFrame(raf);
    if (running) frame();
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden && canvas.getBoundingClientRect().bottom > 0;
    cancelAnimationFrame(raf);
    if (running) frame();
  });
})();

/* ---------- init ---------- */
$("#year").textContent = new Date().getFullYear();
renderMenu(tabKeys[0]);
renderOrder();
requestAnimationFrame(() => {
  document.body.classList.add("loaded");
  movePill($(".tab-btn.active")); onScroll();
});
addEventListener("resize", () => movePill($(".tab-btn.active")));
addEventListener("load", () => movePill($(".tab-btn.active")));

/* ---------- 3D video intro: skip / once per session / poster fallback ----------
   Files (Blender render, assets/intro/):
     assets/intro/intro-portrait.webm|mp4  + poster-portrait.webp   (<=768px)
     assets/intro/intro-landscape.webm|mp4 + poster-landscape.webp  (>768px)
   Any failure (missing file, slow network, autoplay refused, reduced motion,
   already seen this session) hides the intro immediately and shows the hero
   over its poster — never a black screen, never a trapped user. */
(function intro() {
  const el = $("#intro");
  if (!el) return;
  const params = new URLSearchParams(location.search);
  let seen = false;
  try { seen = sessionStorage.getItem("nm3d-intro-seen") === "1"; } catch (e) { /* private mode */ }
  const markSeen = () => { try { sessionStorage.setItem("nm3d-intro-seen", "1"); } catch (e) {} };

  if (reduced || seen || params.has("skipintro")) {
    el.remove();
    document.body.classList.add("intro-done", "intro-skipped");
    return;
  }

  document.body.classList.add("intro-lock");
  const video = $("#introVideo");
  const portrait = matchMedia("(max-width: 768px)").matches;
  const base = "assets/intro/intro-" + (portrait ? "portrait" : "landscape");
  video.poster = "assets/intro/poster-" + (portrait ? "portrait" : "landscape") + ".webp";
  const webm = document.createElement("source");
  webm.src = base + ".webm"; webm.type = "video/webm";
  const mp4 = document.createElement("source");
  mp4.src = base + ".mp4"; mp4.type = "video/mp4";
  video.append(webm, mp4);

  let finished = false;
  let safety = null;
  const finish = (skipped) => {
    if (finished) return;
    finished = true;
    clearTimeout(safety);
    markSeen();
    document.body.classList.remove("intro-lock");
    scrollTo(0, 0);
    document.body.classList.add("intro-done");
    if (skipped) document.body.classList.add("intro-skipped");
    el.classList.add("done");
    try { video.pause(); } catch (e) {}
    setTimeout(() => el.remove(), 650);
  };

  /* skip: button, any tap/click on the intro, Esc/Enter/Space */
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); finish(true); });
  el.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); }, true);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish(true);
  });

  /* natural end, or any load/playback failure -> hero right away */
  video.addEventListener("ended", () => finish(false));
  video.addEventListener("error", () => finish(true), true);
  mp4.addEventListener("error", () => finish(true)); // last source failed
  video.addEventListener("playing", () => el.classList.add("playing"));
  /* if nothing is playing within 2.5s the file is missing/too slow: bail out.
     The poster is already on screen, so this reads as a quick fade to hero. */
  setTimeout(() => { if (!finished && video.readyState < 3) finish(true); }, 2500);
  safety = setTimeout(() => finish(false), 6000); // hard cap, whatever happens

  const playPromise = video.play();
  if (playPromise) playPromise.catch(() => finish(true));
})();
