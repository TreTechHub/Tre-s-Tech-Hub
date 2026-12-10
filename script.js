'use strict';
/* ================= CONFIGURATION — EDIT THIS SECTION ================= */
const CONFIG = {
  storeName: "TRE'S TECH HUB",
  whatsappNumber: '60XXXXXXXXX',        // digits only with country code, no "+" (e.g. 60123456789)
  contactEmail: '',  // add your real email (footer shows "to be added" while empty)
  currency: 'RM',
  deliveryFee: null,                     // null = "To be confirmed"; set a number (RM) only once the fee is confirmed
  deliveryInfo: 'fees and times to be confirmed by the seller.',
  showSampleNotice: true,                // set false once prices/availability are confirmed
  checkoutMode: 'whatsapp',              // add future modes (e.g. 'gateway') in CHECKOUT below
  social: { Facebook: '', Instagram: '', TikTok: '' }  // add real profile URLs; empty = "coming soon"
};
/* Product fields: price (RM), image (default assets/products/<id>.jpg; a missing file shows a "Photo coming soon" placeholder),
   status: 'tbc' | 'in-stock' | 'out-of-stock', confirmed: true once price is confirmed with supplier */
const PRODUCTS = [
  { id: 'esp32', name: 'ESP32 Development Board', category: 'Development Boards', tag: 'ESP32', price: 28.00, image: 'assets/products/esp32.jpg', status: 'tbc', confirmed: false, description: 'A Wi-Fi and Bluetooth-enabled development board for IoT and embedded-system projects.' },
  { id: 'uno', name: 'Arduino UNO Compatible Board', category: 'Development Boards', tag: 'UNO', price: 35.00, image: 'assets/products/uno.jpg', status: 'tbc', confirmed: false, description: 'A beginner-friendly microcontroller board for electronics learning and prototyping.' },
  { id: 'nano', name: 'Arduino Nano Compatible Board', category: 'Development Boards', tag: 'NANO', price: 22.00, image: 'assets/products/nano.jpg', status: 'tbc', confirmed: false, description: 'A compact development board for small electronics projects.' },
  { id: 'hcsr04', name: 'HC-SR04 Ultrasonic Sensor', category: 'Sensors & Modules', tag: 'HC-SR04', price: 6.50, image: 'assets/products/hcsr04.jpg', status: 'tbc', confirmed: false, description: 'An ultrasonic distance-measurement module for robotics and automation projects.' },
  { id: 'dht22', name: 'DHT22 Temperature and Humidity Sensor', category: 'Sensors & Modules', tag: 'DHT22', price: 18.00, image: 'assets/products/dht22.jpg', status: 'tbc', confirmed: false, description: 'A sensor module for temperature and humidity monitoring.' },
  { id: 'pir', name: 'PIR Motion Sensor', category: 'Sensors & Modules', tag: 'PIR', price: 7.00, image: 'assets/products/pir.jpg', status: 'tbc', confirmed: false, description: 'A passive infrared sensor for motion-detection applications.' },
  { id: 'rc522', name: 'RC522 RFID Module', category: 'Sensors & Modules', tag: 'RC522', price: 12.00, image: 'assets/products/rc522.jpg', status: 'tbc', confirmed: false, description: 'An RFID reader module for access-control and identification prototypes.' },
  { id: 'mpu6050', name: 'MPU6050 Gyroscope and Accelerometer', category: 'Sensors & Modules', tag: 'MPU6050', price: 14.00, image: 'assets/products/mpu6050.jpg', status: 'tbc', confirmed: false, description: 'A six-axis motion-sensing module for motion and orientation projects.' },
  { id: 'oled', name: '0.96-inch OLED Display', category: 'Displays & Accessories', tag: 'OLED', price: 16.00, image: 'assets/products/oled.jpg', status: 'tbc', confirmed: false, description: 'A compact display module for microcontroller-based projects.' },
  { id: 'bbkit', name: 'Breadboard and Jumper Wire Kit', category: 'Circuit Components', tag: 'KIT', price: 15.00, image: 'assets/products/bbkit.jpg', status: 'tbc', confirmed: false, description: 'A prototyping kit for assembling electronic circuits without soldering.' }
];
const CATEGORIES = ['Development Boards', 'Sensors & Modules', 'Circuit Components', 'Displays & Accessories', 'Engineering Tools'].filter(c => PRODUCTS.some(p => p.category === c));  // only categories with a product are shown
const POLICY_TEXT = 'Placeholder — the store owner must add the full text here (edit POLICIES in script.js) before launch.';
const POLICIES = { 'Shipping Policy': POLICY_TEXT, 'Returns Policy': POLICY_TEXT, 'Privacy Policy': POLICY_TEXT, 'Terms and Conditions': POLICY_TEXT };
/* ================= END CONFIGURATION ================= */

const STATUS = { tbc: 'Availability: to be confirmed', 'in-stock': 'In stock', 'out-of-stock': 'Out of stock' };
const KEY = 'tresTechHubCart';
const STATES = ['Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak', 'Perlis', 'Pulau Pinang', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu', 'Kuala Lumpur', 'Labuan', 'Putrajaya'];
const $ = (s, r = document) => r.querySelector(s);
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function rm(n) { return CONFIG.currency + ' ' + n.toFixed(2); }
function byId(id) { return PRODUCTS.find(p => p.id === id); }
function clamp(q) { return Math.min(99, Math.max(1, parseInt(q, 10) || 1)); }
function subtotal() { return cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0); }
function deliveryText() { return typeof CONFIG.deliveryFee === 'number' ? rm(CONFIG.deliveryFee) : 'To be confirmed'; }
function totalText(sub) { return typeof CONFIG.deliveryFee === 'number' ? rm(sub + CONFIG.deliveryFee) : 'To be confirmed'; }
function waReady() { return /^\d{9,15}$/.test(CONFIG.whatsappNumber); }

let cart = loadCart();
const filter = { q: '', cat: 'All', sort: '' };

function loadCart() {
  try {
    const a = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(a) ? a.filter(i => i && byId(i.id)).map(i => ({ id: i.id, qty: clamp(i.qty) })) : [];
  } catch (e) { return []; }
}
function saveCart() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ } }

/* ---------- Products ---------- */
function productCard(p) {
  const img = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" data-ph="1">` : '<span class="ph">Photo coming soon</span>';
  return `<article class="card"><div class="pimg">${img}</div><div class="pbody"><span class="cat">${esc(p.category)}</span><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
<div class="meta"><strong>${rm(p.price)}</strong><small>${p.confirmed ? '' : 'Sample price'}</small></div><span class="stat">${STATUS[p.status] || STATUS.tbc}</span>
<div class="acts"><button class="btn" type="button" data-add="${esc(p.id)}"${p.status === 'out-of-stock' ? ' disabled' : ''}>Add to cart</button><button class="btn ghost" type="button" data-detail="${esc(p.id)}">Details</button></div></div></article>`;
}
function renderProducts() {
  const q = filter.q.toLowerCase();
  const list = PRODUCTS.filter(p => (filter.cat === 'All' || p.category === filter.cat) && p.name.toLowerCase().includes(q));
  if (filter.sort) list.sort((a, b) => filter.sort === 'asc' ? a.price - b.price : b.price - a.price);
  $('#grid').innerHTML = list.map(productCard).join('') || '<p class="empty">No products found. Try another search or category, or reset the filters.</p>';
  $('#resultCount').textContent = `${list.length} product${list.length === 1 ? '' : 's'} shown`;
  document.querySelectorAll('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === filter.cat));
}

/* ---------- Cart ---------- */
function addToCart(id) {
  const p = byId(id); if (!p || p.status === 'out-of-stock') return;
  const it = cart.find(i => i.id === id);
  if (it) it.qty = clamp(it.qty + 1); else cart.push({ id, qty: 1 });
  update(); openCart();
}
function changeQty(id, d) {
  const it = cart.find(i => i.id === id); if (!it) return;
  if (it.qty + d < 1) return removeItem(id);
  it.qty = clamp(it.qty + d); update();
}
function removeItem(id) { cart = cart.filter(i => i.id !== id); update(); }
function update() { saveCart(); renderCart(); }
function renderCart() {
  $('#cartCount').textContent = cart.reduce((s, i) => s + i.qty, 0);
  $('#cartItems').innerHTML = cart.length ? cart.map(i => {
    const p = byId(i.id);
    return `<li class="line"><div><b>${esc(p.name)}</b><small>${rm(p.price)} each</small></div><strong>${rm(p.price * i.qty)}</strong>
<div class="qty"><button type="button" data-dec="${esc(p.id)}" aria-label="Decrease quantity of ${esc(p.name)}">−</button><span aria-label="Quantity">${i.qty}</span><button type="button" data-inc="${esc(p.id)}" aria-label="Increase quantity of ${esc(p.name)}">+</button></div>
<button class="link" type="button" data-rm="${esc(p.id)}">Remove</button></li>`;
  }).join('') : '<li class="empty">Your cart is empty. Add something from the shop.</li>';
  $('#cartSub').textContent = rm(subtotal());
  $('#toCheckout').disabled = !cart.length;
  renderSummary();
}
function renderSummary() {
  const box = $('#orderSummary');
  if (!cart.length) { box.innerHTML = '<p class="empty">Your cart is empty.</p>'; $('#submitBtn').disabled = true; return; }
  $('#submitBtn').disabled = false;
  const sub = subtotal();
  box.innerHTML = cart.map(i => { const p = byId(i.id); return `<div class="sl"><span>${esc(p.name)}<br><small>${rm(p.price)} each × ${i.qty}</small></span><span>${rm(p.price * i.qty)}</span></div>`; }).join('') +
    `<div class="sl"><span>Subtotal</span><span>${rm(sub)}</span></div><div class="sl"><span>Delivery fee</span><span>${deliveryText()}</span></div>
<div class="sl t"><span>Total payable</span><span>${totalText(sub)}</span></div>`;
}
function openCart() { $('#cart').hidden = false; $('#overlay').hidden = false; $('#cartClose').focus(); }
function closeCart() { $('#cart').hidden = true; $('#overlay').hidden = true; }
function showCheckout() {
  if (!cart.length) return;
  closeCart(); $('#checkout').hidden = false;
  $('#checkout').scrollIntoView(); $('#coForm').elements.name.focus({ preventScroll: true });
}

/* ---------- Checkout (modular: add a new handler to CHECKOUT for a future payment gateway) ---------- */
const RULES = {
  name: v => (v.length >= 2 && v.length <= 80) || 'Enter your full name.',
  phone: v => /^(\+?60|0)1\d{8,9}$/.test(v.replace(/[\s-]/g, '')) || 'Enter a valid Malaysian mobile number.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter a valid email address.',
  address: v => (v.length >= 8 && v.length <= 200) || 'Enter your full delivery address.',
  city: v => (v.length >= 2 && v.length <= 60) || 'Enter your city.',
  state: v => !!v || 'Select your state.',
  postcode: v => /^\d{5}$/.test(v) || 'Enter a 5-digit postcode.',
  notes: v => v.length <= 300 || 'Notes must be 300 characters or fewer.'
};
function setStatus(msg, bad) { const s = $('#formStatus'); s.textContent = msg; s.style.color = bad ? '#dc2626' : '#15803d'; }
const CHECKOUT = {
  whatsapp(d) {
    if (!waReady()) return setStatus('The store WhatsApp number is not configured yet (CONFIG.whatsappNumber in script.js).', true);
    const sub = subtotal();
    const msg = [`*ORDER REQUEST — ${CONFIG.storeName}*`, 'STATUS: PENDING CONFIRMATION (not paid, stock not reserved)', '',
      `Name: ${d.name}`, `Phone: ${d.phone}`, `Email: ${d.email}`,
      `Address: ${d.address}, ${d.postcode} ${d.city}, ${d.state}, Malaysia`, d.notes ? `Notes: ${d.notes}` : null, '', 'Items:',
      ...cart.map((i, n) => { const p = byId(i.id); return `${n + 1}. ${p.name} x${i.qty} @ ${rm(p.price)} = ${rm(p.price * i.qty)}`; }), '',
      `Items subtotal: ${rm(sub)}`, `Delivery fee: ${deliveryText()}`, `Total payable: ${totalText(sub)} (after delivery fee is confirmed)`, '',
      'Please confirm availability, shipping and payment method.'].filter(x => x !== null).join('\n');
    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    $('#coForm').reset();   // clear personal details only; the cart is kept until the customer clears it
    setStatus('WhatsApp opened with your order request. Please press Send there. Your order is pending until the seller confirms availability, shipping and payment. Your personal details were cleared from the form; your cart is kept until you clear it or start a new order.');
  }
  // gateway(d) { /* future: call your secure backend / hosted payment page. Never put secret keys here. */ }
};
function onSubmit(e) {
  e.preventDefault();
  const f = e.target, d = {}; let first = null;
  for (const k in RULES) {
    const el = f.elements[k]; d[k] = el.value.trim();
    const r = RULES[k](d[k]);
    el.parentElement.querySelector('.err').textContent = r === true ? '' : r;
    el.setAttribute('aria-invalid', r !== true);
    if (r !== true && !first) first = el;
  }
  if (first) { setStatus('Please fix the highlighted fields.', true); return first.focus(); }
  if (!cart.length) return setStatus('Your cart is empty.', true);
  (CHECKOUT[CONFIG.checkoutMode] || CHECKOUT.whatsapp)(d);
}

/* ---------- Init ---------- */
function openInfo(title, body) { $('#policyTitle').textContent = title; $('#policyBody').textContent = body; $('#policyDlg').showModal(); }
function openPolicy(title) { openInfo(title, POLICIES[title]); }
function init() {
  $('#deliveryInfo').textContent = CONFIG.deliveryInfo;
  $('#sampleNotice').hidden = !CONFIG.showSampleNotice;
  $('#year').textContent = new Date().getFullYear();
  $('#state').innerHTML = '<option value="">Select state</option>' + STATES.map(s => `<option>${esc(s)}</option>`).join('');
  $('#catGrid').innerHTML = CATEGORIES.map((c, n) => `<button type="button" class="cat-card" data-cat="${esc(c)}"><span class="n">0${n + 1}</span><b>${esc(c)}</b><small>Browse →</small></button>`).join('');
  $('#chips').innerHTML = ['All', ...CATEGORIES].map(c => `<button type="button" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('');
  $('#emailLine').innerHTML = CONFIG.contactEmail ? `Email: <a href="mailto:${encodeURI(CONFIG.contactEmail)}">${esc(CONFIG.contactEmail)}</a>` : 'Email: to be added';
  $('#waLine').innerHTML = waReady() ? `WhatsApp: <a href="https://wa.me/${CONFIG.whatsappNumber}" target="_blank" rel="noopener">Chat with us</a>` : 'WhatsApp: to be added';
  $('#policyLinks').innerHTML = Object.keys(POLICIES).map(t => `<li><button class="link" type="button" data-policy="${esc(t)}">${esc(t)}</button></li>`).join('');
  $('#socialLinks').innerHTML = Object.entries(CONFIG.social).map(([n, u]) => u ? `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>` : `<li><span>${esc(n)} (coming soon)</span></li>`).join('');
  renderProducts(); renderCart();

  document.addEventListener('click', e => {
    const t = e.target.closest('button,a'); if (!t) return;
    const d = t.dataset;
    if (d.add) addToCart(d.add);
    else if (d.inc) changeQty(d.inc, 1);
    else if (d.dec) changeQty(d.dec, -1);
    else if (d.rm) removeItem(d.rm);
    else if (d.policy) openPolicy(d.policy);
    else if (d.detail) { const p = byId(d.detail); openInfo(p.name, `${p.description} Category: ${p.category}. Price: ${rm(p.price)} (${p.confirmed ? 'confirmed' : 'sample price, to be confirmed'}). ${STATUS[p.status] || STATUS.tbc}.`); }
    else if (d.cat) { filter.cat = d.cat; renderProducts(); if (t.classList.contains('cat-card')) $('#shop').scrollIntoView(); }
    if (t.closest('#nav')) closeMenu();
  });
  $('#cartBtn').onclick = openCart; $('#cartClose').onclick = closeCart; $('#overlay').onclick = closeCart;
  $('#toCheckout').onclick = showCheckout;
  $('#clearCart').onclick = clearCart; $('#newOrder').onclick = clearCart;
  $('#continue').onclick = () => { closeCart(); $('#shop').scrollIntoView(); };
  $('#policyClose').onclick = () => $('#policyDlg').close();
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeMenu(); } });
  $('#q').addEventListener('input', e => { filter.q = e.target.value.trim(); renderProducts(); });
  $('#searchForm').addEventListener('submit', e => { e.preventDefault(); $('#shop').scrollIntoView(); });
  $('#sort').onchange = e => { filter.sort = e.target.value; renderProducts(); };
  $('#reset').onclick = () => { filter.q = ''; filter.cat = 'All'; filter.sort = ''; $('#q').value = ''; $('#sort').value = ''; renderProducts(); };
  $('#menuBtn').onclick = () => { const o = $('#nav').classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', o); };
  $('#coForm').addEventListener('submit', onSubmit);
}
function clearCart() {
  if (cart.length && !confirm('Clear all items from your cart?')) return;
  cart = []; update(); setStatus('');
}
function closeMenu() { $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }
document.addEventListener('error', e => {   // broken logo -> text wordmark; missing product photo -> labelled placeholder
  const i = e.target; if (!i || i.tagName !== 'IMG') return;
  const s = document.createElement('span');
  if (i.classList.contains('brand-logo')) { s.className = 'wordmark'; s.textContent = "TRE'S TECH HUB"; }
  else if (i.dataset.ph) { s.className = 'ph'; s.textContent = 'Photo coming soon'; }
  else return;
  i.replaceWith(s);
}, true);
init();
document.querySelectorAll('img.brand-logo').forEach(i => { if (i.complete && !i.naturalWidth) i.dispatchEvent(new Event('error')); });
