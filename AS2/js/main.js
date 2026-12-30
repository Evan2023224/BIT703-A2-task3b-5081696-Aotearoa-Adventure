/* Aotearoa Adventure Gear: cart, shipping offer, validation, floating anchor */
const PRODUCTS = {
  p1: {
    name: 'Trail Backpack',
    price: 300,
    img: 'images/trail-backpack.jpg',
    reviews: 2,
    desc: 'A hard-wearing pack for multi-day tramps.',
    models: ['45 L', '65 L']
  },
  p2: {
    name: 'Alpine Tent',
    price: 300,
    img: 'images/alpine-tent.jpg',
    reviews: 2,
    desc: 'A four-season shelter built for alpine wind and rain.',
    models: ['2 Person', '3 Person']
  },
  p3: {
    name: 'Hiking Boots',
    price: 300,
    img: 'images/hiking-boots.jpg',
    reviews: 2,
    desc: 'Waterproof ankle-support boots for rugged tracks.',
    models: ['NZ 8', 'NZ 9', 'NZ 10', 'NZ 11']
  },
  p4: {
    name: 'Sleeping Bag',
    price: 300,
    img: 'images/sleeping-bag.jpg',
    reviews: 2,
    desc: 'Warm, packable insulation for crisp hut and tent nights.',
    models: ['Regular', 'Long']
  },
  p5: {
    name: 'Camp Stove',
    price: 300,
    img: 'images/camp-stove.jpg',
    reviews: 2,
    desc: 'Compact, reliable burner for fast alpine boils.',
    models: ['Compact', 'Dual Burner']
  },
  p6: {
    name: 'Rain Jacket',
    price: 300,
    img: 'images/rain-jacket.jpg',
    reviews: 2,
    desc: 'Breathable waterproof shell made for changeable NZ weather.',
    models: ['Small', 'Medium', 'Large', 'XL']
  }
};

const FREE_OVER = 600; // Brief: free shipping only for totals OVER $600 (excl. GST)
const STANDARD = 10, NEXT_DAY = 20; // STANDARD fee is an assumption: the brief gives none
const GST_RATE = 0.15; // Prices in PRODUCTS are GST-exclusive; GST is added at checkout
const $ = s => document.querySelector(s), money = n => '$' + n.toFixed(2);

const STOCK_MSG = 'Sorry, this exceeds our available stock (max 10). Please contact customer service.';
const CONTACT = 'Phone: 0800 000 000 | Email: support@example.com (demo contacts)';
function showHelp(reason = 'It looks like something could not be accepted.') {
  let box = document.getElementById('helpBox');
  if (!box) {
    document.body.insertAdjacentHTML('beforeend', `<div class="modal fade" id="helpBox" tabindex="-1" aria-labelledby="helpTitle"><div class="modal-dialog"><div class="modal-content">
      <div class="modal-header"><h2 class="modal-title fs-5" id="helpTitle">Customer service: how can we help?</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body"><p id="helpReason"></p><textarea id="helpText" class="form-control mb-2" aria-label="What do you need help with?" placeholder="What do you need help with?"></textarea><p class="mb-0 small">${CONTACT}</p></div>
      <div class="modal-footer"><a class="btn btn-pine" id="helpSend" href="mailto:support@example.com">Email us</a><button type="button" class="btn btn-light border" data-bs-dismiss="modal">Close</button></div></div></div></div>`);
    box = document.getElementById('helpBox');
    document.getElementById('helpSend').addEventListener('click', e => {
      e.currentTarget.href = 'mailto:support@example.com?subject=Help&body=' + encodeURIComponent(document.getElementById('helpText').value);
    });
  }
  document.getElementById('helpReason').textContent = reason;
  bootstrap.Modal.getOrCreateInstance(box).show();
}
document.querySelector('footer')?.insertAdjacentHTML('beforeend', `<p class="small mt-2 mb-0">${CONTACT}</p>`);

function showNotice(el, text) {
  if (!el) return;
  el.hidden = false;
  el.classList.remove('d-none');
  el.textContent = text;
}

function loadCart() {
  try {
    const c = JSON.parse(localStorage.getItem('aag-cart-v2'));
    if (c && typeof c === 'object') {
      const normalized = {};
      Object.keys(PRODUCTS).forEach(k => {
        const v = c[k];
        normalized[k] = Number.isInteger(v) && v >= 0 && v <= 10 ? v : 0;
      });
      return normalized;
    }
  } catch (e) {}
  return { p1: 0, p2: 0, p3: 0, p4: 0, p5: 0, p6: 0 }; // empty cart by default
}
// The cart also travels in page links (c=quantities, t=time saved), because some browsers
// and previews do not share localStorage between local files. The newer copy wins.
const url = new URLSearchParams(location.search);
const readJSON = () => { try { return JSON.parse(localStorage.getItem('aag-cart-v2')) || {}; } catch (e) { return {}; } };
let cart = loadCart(), stamp = readJSON().t || 0;
const fill = text => Object.keys(PRODUCTS).forEach((k, n) => {
  const v = Number(text.split('-')[n]);
  cart[k] = Number.isInteger(v) && v >= 0 && v <= 10 ? v : 0;
});
if (url.has('c') && +url.get('t') > stamp) { fill(url.get('c')); stamp = +url.get('t'); }
let savedCart = { ...cart };
function withCart(href) {
  const u = new URL(href, location.href);
  u.searchParams.set('c', Object.keys(PRODUCTS).map(k => savedCart[k] || 0).join('-'));
  u.searchParams.set('t', stamp);
  let ship = url.get('ship');
  if ($('#nextDay')) ship = $('#nextDay').checked ? 'next' : 'standard';
  if (ship) u.searchParams.set('ship', ship);
  return u.href;
}
const carryCart = e => {
  const a = e.target.closest?.('a[href]'), href = a?.getAttribute('href');
  if (href && /^[\w-]+\.html/.test(href)) a.href = withCart(href);
};
['click', 'auxclick', 'contextmenu'].forEach(type => document.addEventListener(type, carryCart, true));

// Red item-count badge on the "Your Cart" button
function updateBadge() {
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  document.querySelectorAll('header a[href="cart.html"]').forEach(a => {
    a.classList.add('position-relative');
    let b = a.querySelector('.cart-badge');
    if (!b) {
      b = document.createElement('span');
      b.className = 'cart-badge position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger';
      a.append(b);
    }
    b.textContent = count;
    b.hidden = !count;
  });
}
const save = () => {
  savedCart = { ...cart };
  updateBadge();
  stamp = Date.now();
  try { localStorage.setItem('aag-cart-v2', JSON.stringify({ ...cart, t: stamp })); } catch (e) {}
  if (url.has('c')) history.replaceState(null, '', withCart(location.href));
};
// Prices always come from PRODUCTS (excl. GST), never from the page, so they cannot be edited in the DOM
const subtotal = () => Object.keys(PRODUCTS).reduce((t, k) => t + (cart[k] || 0) * PRODUCTS[k].price, 0);

// Dynamic product detail page rendering based on ?id=p1..p6
const params = new URLSearchParams(location.search);
const currentId = PRODUCTS[params.get('id')] ? params.get('id') : 'p1';
const currentProduct = PRODUCTS[currentId];

if ($('#prodTitle')) {
  document.title = currentProduct.name + ' | Aotearoa Adventure Gear';
  $('#prodImg').src = currentProduct.img;
  $('#prodImg').alt = currentProduct.name;
  $('#prodTitle').textContent = currentProduct.name;
  $('#prodReviews').textContent = currentProduct.reviews + ' reviews';
  $('#prodPrice').textContent = '$' + currentProduct.price + ' (excl. GST)';
  $('#prodDesc').textContent = currentProduct.desc;
  const sel = $('#prodModel');
  if (sel) {
    sel.innerHTML = '<option value="">Select Model</option>' +
      currentProduct.models.map(m => `<option>${m}</option>`).join('');
  }
  const sim = $('#similarList');
  if (sim) {
    const others = Object.keys(PRODUCTS).filter(k => k !== currentId).slice(0, 3);
    sim.innerHTML = others.map(k => {
      const p = PRODUCTS[k];
      return `<div class="col-lg-4"><a class="text-reset text-decoration-none d-flex gap-3 align-items-center" href="product.html?id=${k}"><img src="${p.img}" class="thumb border" alt="${p.name}"><p class="mb-0">${p.name}<br><span class="stars" aria-label="3 out of 5 stars">★★★☆☆</span><br>$${p.price} (excl. GST)</p></a></div>`;
    }).join('');
  }
}

// Cart rows and checkout summary are built from what is really in the cart
const inCart = () => Object.keys(PRODUCTS).filter(k => cart[k] > 0);
if ($('#cartRows')) {
  $('#cartRows').innerHTML = inCart().map(k => {
    const p = PRODUCTS[k];
    return `<div class="d-flex flex-wrap gap-3 align-items-center mb-3" data-cart-row="${k}">
      <a href="product.html?id=${k}"><img src="${p.img}" class="thumb border" alt="${p.name}"></a>
      <p class="me-auto mb-0">${p.name}<br>$${p.price} (excl. GST)</p>
      <label class="mb-0">Qty (pcs)<input type="number" class="form-control" data-qty="${k}" min="1" max="10" step="1" required><div class="invalid-feedback"></div></label>
      <button type="button" class="btn btn-outline-secondary btn-sm" data-remove="${k}">Remove</button></div>`;
  }).join('') || '<p>Your cart is empty.</p>';
}
if ($('#sumItems')) {
  $('#sumItems').innerHTML = inCart().map(k => {
    const p = PRODUCTS[k];
    return `<div class="d-flex gap-3 align-items-center mb-2" data-item="${k}"><a href="product.html?id=${k}"><img src="${p.img}" class="thumb border" alt="${p.name}"></a>
      <p class="mb-0">${p.name}<br>${cart[k]} × $${p.price} = ${money(cart[k] * p.price)}</p></div>`;
  }).join('') || '<p>Your cart is empty.</p>';
}
// Keep the chosen delivery option when returning to the shipping page
try { if ($('#nextDay') && (url.get('ship') || sessionStorage.getItem('aag-ship')) === 'next') $('#nextDay').checked = true; } catch (e) {}
if ($('#nextDay') && url.get('ship') === 'next') $('#nextDay').checked = true;

function renderSummary() {
  if (!$('#subtotal')) return;
  const sub = subtotal(), free = sub > FREE_OVER;
  const next = $('#nextDay') && $('#nextDay').checked;
  let chosen = $('#nextDay') && next ? 'next' : 'standard';
  try {
    if ($('#nextDay')) sessionStorage.setItem('aag-ship', next ? 'next' : 'standard');
    if (!$('#nextDay')) chosen = url.get('ship') || sessionStorage.getItem('aag-ship') || chosen;
  } catch (e) {}
  const ship = sub === 0 ? 0 : chosen === 'next' ? NEXT_DAY : free ? 0 : STANDARD;
  const gst = sub * GST_RATE;
  $('#subtotal').textContent = money(sub);
  $('#shipping').textContent = ship ? money(ship) : 'FREE';
  $('#gst').textContent = money(gst);
  $('#total').textContent = money(sub + gst + ship);
  if ($('#stdLabel')) $('#stdLabel').textContent = free ? 'Free Shipping' : 'Standard Shipping - $' + STANDARD;
}

// Cart quantity inputs (1..10 required; 0 triggers validation error and zeroes in-memory total)
const checkQtyInput = i => {
  const key = i.dataset.qty;
  const raw = String(i.value ?? '').trim();
  const v = Number(raw);
  const ok = raw !== '' && Number.isInteger(v) && v >= 1 && v <= 10;
  const msg = ok ? '' : v > 10 ? STOCK_MSG : 'Quantity must be a whole number from 1 to 10.';
  i.setCustomValidity(msg);
  i.classList.toggle('is-invalid', !ok);
  const fb = i.closest('label, .mb-3, div')?.querySelector('.invalid-feedback');
  if (fb && !ok) fb.textContent = msg;
  if (ok) {
    cart[key] = v;
    save();
  } else {
    cart[key] = 0; // Preview/total drops immediately without overwriting saved cart
  }
  renderSummary();
  return ok;
};

document.querySelectorAll('[data-qty]').forEach(i => {
  const key = i.dataset.qty;
  const row = i.closest('[data-cart-row]');
  if ((cart[key] ?? 0) === 0 && row) {
    row.classList.add('d-none');
  } else {
    i.value = cart[key] ?? 0;
    checkQtyInput(i);
  }
  i.addEventListener('input', () => checkQtyInput(i));
  i.addEventListener('change', () => { checkQtyInput(i); if (+i.value > 10) showHelp(STOCK_MSG); });
});

// Remove item from cart
document.querySelectorAll('[data-remove]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.remove;
    cart[key] = 0;
    save();
    const row = btn.closest('[data-cart-row]');
    if (row) row.classList.add('d-none');
    const input = document.querySelector(`[data-qty="${key}"]`);
    if (input) {
      input.value = 0;
      input.setCustomValidity('');
      input.classList.remove('is-invalid');
    }
    renderSummary();
    if (!subtotal()) {
      showNotice($('#cartForm .ok'), 'Your cart is empty.');
    } else {
      const ok = $('#cartForm .ok');
      if (ok) ok.textContent = '';
    }
  });
});

// Cart form submit: block Next if any visible qty is invalid or cart is empty
$('#cartForm')?.addEventListener('submit', e => {
  const visibleQtys = [...document.querySelectorAll('[data-qty]')].filter(
    i => !i.closest('[data-cart-row]')?.classList.contains('d-none')
  );
  const allOk = visibleQtys.every(checkQtyInput);
  const notice = $('#cartForm .ok');
  if (!allOk) {
    e.preventDefault();
    e.stopImmediatePropagation();
    showNotice(notice, visibleQtys.find(i => i.classList.contains('is-invalid')).validationMessage);
    showHelp();
    visibleQtys.find(i => i.classList.contains('is-invalid'))?.focus();
    return;
  }
  if (!subtotal()) {
    e.preventDefault();
    e.stopImmediatePropagation();
    showNotice(notice, 'Your cart is empty.');
    visibleQtys[0]?.focus();
  }
}, true);

document.querySelectorAll('[name=ship]').forEach(r => r.addEventListener('change', renderSummary));

// Add to cart (product page)
$('#addForm')?.addEventListener('validated', () => {
  if (cart[currentId] >= 10) {
    $('#addMsg').textContent = STOCK_MSG;
    return showHelp(STOCK_MSG);
  }
  cart[currentId] = (cart[currentId] || 0) + 1;
  save();
  $('#addMsg').textContent = `Added ${currentProduct.name} to cart (${cart[currentId]} in cart).`;
});

/* Extra checks that HTML5 attributes cannot express */
const digits = v => v.replace(/\s/g, '');
const luhn = n => [...n].reverse().reduce((s, d, i) => {
  d = +d * (i % 2 ? 2 : 1);
  return s + (d > 9 ? d - 9 : d);
}, 0) % 10 === 0;

const MESSAGES = {
  email: 'Enter a valid email address.',
  name: 'Enter a valid name.',
  text: 'Enter at least 2 characters without < or >.',
  postcode: 'Enter a 4-digit AU/NZ postcode.',
  phone: 'Enter a valid phone number (8–13 digits).',
  card: 'Enter a valid card number.',
  expiry: 'Enter a valid future expiry (MM/YY).',
  cvv: 'Enter a 3- or 4-digit security code.'
};

// Main towns only; other places are asked to contact customer service
const CITIES = {
  NZ: ['Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Tauranga', 'Dunedin', 'Palmerston North', 'Napier', 'Hastings', 'Nelson', 'Rotorua', 'New Plymouth', 'Whangarei', 'Invercargill', 'Queenstown', 'Whanganui', 'Gisborne', 'Timaru', 'Blenheim', 'Taupo', 'Lower Hutt', 'Upper Hutt', 'Porirua'],
  AU: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra', 'Hobart', 'Darwin', 'Gold Coast', 'Newcastle', 'Wollongong', 'Geelong', 'Townsville', 'Cairns', 'Toowoomba', 'Ballarat', 'Bendigo', 'Launceston', 'Parramatta', 'Sunshine Coast']
};
if ($('#cities')) $('#cities').innerHTML = [...CITIES.NZ, ...CITIES.AU].map(c => `<option value="${c}">`).join('');

const RULES = {
  street: v => /\d/.test(v) && /\p{L}{2,}/u.test(v) && !/(\p{L})\1{3}/u.test(v) && !/[<>]/.test(v),
  city: (v, f) => (CITIES[f.country.value] || []).some(c => c.toLowerCase() === v.trim().toLowerCase()),
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
  name: v => /^[\p{L}][\p{L} '\-]*$/u.test(v.trim()),
  text: v => v.trim().length > 1 && !/[<>]/.test(v),
  postcode: (v, f) => f.country.value !== '' && /^\d{4}$/.test(v) && v !== '0000',
  phone: (v, f) => { // libphonenumber-js (offline) checks NZ/AU number ranges and lengths
    if (!/^\+?[\d ()\-]+$/.test(v)) return false;
    const n = libphonenumber.parsePhoneNumberFromString(v, f.country.value || 'NZ');
    return !!n && n.isValid() && n.country === f.country.value && !/^\d(\d)\1+$/.test(n.nationalNumber);
  },
  card: v => /^\d{13,19}$/.test(digits(v)) && luhn(digits(v)),
  expiry: v => {
    const m = v.match(/^(0[1-9]|1[0-2])\s?\/\s?(\d{2})$/);
    return !!m && new Date(2000 + +m[2], +m[1], 1) > new Date(); // valid to end of month
  },
  cvv: v => /^\d{3,4}$/.test(v)
};

document.querySelectorAll('form[data-validate]').forEach(form => {
  const check = el => {
    if (el.closest('[data-cart-row]')?.classList.contains('d-none')) {
      el.setCustomValidity('');
      el.classList.remove('is-invalid');
      return true;
    }
    const rule = RULES[el.dataset.rule];
    const ruleOk = !rule || !el.value || rule(el.value, form);
    el.setCustomValidity(ruleOk ? '' : (MESSAGES[el.dataset.rule] || 'Invalid value.'));
    el.classList.toggle('is-invalid', !el.checkValidity());
    const fb = el.closest('label, .mb-3, .col, div')?.querySelector('.invalid-feedback');
    if (fb && !el.checkValidity()) fb.textContent = el.validationMessage || 'Invalid field.';
    return el.checkValidity();
  };
  const fields = () => [...form.elements].filter(e => e.willValidate); // includes fields linked with form="id"
  form.addEventListener('input', e => e.target.classList.contains('is-invalid') && check(e.target));
  form.addEventListener('focusout', e => e.target.matches('input,select') && e.target.willValidate && check(e.target));
  form.addEventListener('submit', e => {
    e.preventDefault(); // client-side demo: nothing is sent to a server
    const bad = fields().filter(el => !check(el));
    if (bad.length) {
      bad[0].closest('details')?.setAttribute('open', '');
      bad[0].focus();
      return showHelp();
    }
    if (form.dataset.next) {
      return void (location.href = withCart(form.dataset.next));
    }
    const msg = form.querySelector('.ok');
    if (msg) showNotice(msg, msg.dataset.text || '');
    form.dispatchEvent(new Event('validated'));
  });
});

// Payment: disable card fields and clear validation states when PayPal is selected
document.querySelectorAll('[name=pay]').forEach(r => r.addEventListener('change', () => {
  const cardFields = $('#cardFields');
  if (!cardFields) return;
  cardFields.disabled = Boolean($('#paypal')?.checked);
  cardFields.querySelectorAll('input,select,textarea').forEach(e => {
    e.setCustomValidity('');
    e.classList.remove('is-invalid');
  });
}));

// Pay is blocked when the cart is empty
$('#payForm')?.addEventListener('submit', e => {
  if (!subtotal()) {
    e.stopImmediatePropagation();
    e.preventDefault();
    showNotice($('#payForm .ok'), 'Your cart is empty.');
  }
}, true);

// Floating anchor (home page): appears after scrolling
const floatNav = $('.float-nav');
if (floatNav) {
  const t = () => floatNav.classList.toggle('d-none', scrollY < 250);
  addEventListener('scroll', t);
  t();
}
renderSummary();
updateBadge();
// Refresh after using the browser Back button
addEventListener('pageshow', e => e.persisted && location.reload());

// Browse All and product search (name and description)
function showProducts(query) {
  const q = query.trim().toLowerCase();
  const found = Object.keys(PRODUCTS).filter(k => (PRODUCTS[k].name + ' ' + PRODUCTS[k].desc).toLowerCase().includes(q));
  $('#listTitle').textContent = q ? `Search results for "${query.trim()}"` : 'All Products';
  $('#listNote').textContent = found.length ? `${found.length} product(s)` : 'No products found. Please contact customer service.';
  $('#listItems').innerHTML = found.map(k => {
    const p = PRODUCTS[k];
    return `<div class="col-6 col-md-4"><a class="text-reset text-decoration-none" href="product.html?id=${k}"><img src="${p.img}" class="img-fluid w-100 border" alt="${p.name}"><p>${p.name}<br>$${p.price} (excl. GST)</p></a></div>`;
  }).join('');
  $('#allProducts').hidden = false;
  $('#allProducts').scrollIntoView();
}
if ($('#allProducts')) {
  $('#browseAll').addEventListener('click', e => { e.preventDefault(); showProducts(''); });
  if (url.get('q')) showProducts(url.get('q'));
}
// Searching reloads the shop page, so send the cart along with the search words
document.querySelectorAll('form[role="search"], form[action="shop.html"]').forEach(form => {
  const send = () => new URL(withCart('shop.html')).searchParams.forEach((value, name) => {
    let input = form.querySelector(`input[type="hidden"][name="${name}"]`);
    if (!input) {
      input = Object.assign(document.createElement('input'), { type: 'hidden', name });
      form.append(input);
    }
    input.value = value;
  });
  form.addEventListener('submit', send, true);
});
// Footer placeholders: explain that the page is not part of this demo
document.querySelectorAll('a[href="#"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  showHelp(`"${a.textContent}" is not available on this demonstration website.`);
}));
