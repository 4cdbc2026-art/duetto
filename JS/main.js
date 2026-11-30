'use strict';

/* ── IMAGE PLACEHOLDER ──────────────────────── */
document.querySelectorAll('img[src^="IMG/"]').forEach(function(img) {
  img.addEventListener('error', function() {
    var wrap = this.parentElement;
    if (!wrap) return;
    this.style.display = 'none';
    if (wrap.querySelector('.img-placeholder-label')) return;
    wrap.classList.add('img-placeholder-box');
    var label = document.createElement('div');
    label.className = 'img-placeholder-label';
    label.textContent = this.getAttribute('src');
    wrap.appendChild(label);
  });
});

/* ── HERO SLIDESHOW ─────────────────────────── */
(function() {
  var slides  = document.querySelectorAll('.hd-slide');
  var bars    = document.querySelectorAll('.hd-hero-bar');
  var hero    = document.querySelector('.hero');
  var current = 0;
  var timer;

  function resetBar(bar) {
    var i = bar.querySelector('i');
    i.style.animation = 'none';
    void i.offsetHeight;
    i.style.animation = '';
  }
  function goTo(idx) {
    slides[current].classList.remove('is-active');
    bars[current].classList.remove('is-active');
    bars[current].classList.add('is-done');
    current = idx;
    slides[current].classList.add('is-active');
    bars[current].classList.remove('is-done');
    resetBar(bars[current]);
    bars[current].classList.add('is-active');
  }
  function next() {
    var n = (current + 1) % slides.length;
    if (n === 0) bars.forEach(function(b){ b.classList.remove('is-done'); });
    goTo(n);
  }
  function start() { timer = setInterval(next, 6000); }
  function stop()  { clearInterval(timer); }

  bars.forEach(function(bar, i) {
    bar.addEventListener('click', function() {
      stop();
      bars.forEach(function(b){ b.classList.remove('is-done'); });
      for (var j = 0; j < i; j++) bars[j].classList.add('is-done');
      goTo(i);
      start();
    });
  });
  hero.addEventListener('mouseenter', function(){ hero.classList.add('is-paused'); stop(); });
  hero.addEventListener('mouseleave', function(){ hero.classList.remove('is-paused'); start(); });
  start();
})();

/* ── MOBILE DRAWER ──────────────────────────── */
var menuBtn = document.getElementById('menu-btn');
var mobileDrawer = document.getElementById('mobile-drawer');
function closeMobileDrawer() {
  mobileDrawer.classList.remove('is-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}
menuBtn.addEventListener('click', function() {
  var open = mobileDrawer.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  document.body.style.overflow = open ? 'hidden' : '';
});

/* ── SCROLL TO PRODUCTS ─────────────────────── */
function scrollToProducts() {
  var el = document.getElementById('products');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ── SHOW MORE PRODUCTS ─────────────────────── */
var showingMore = false;
function toggleShowMore() {
  var grid  = document.getElementById('products-grid');
  var label = document.getElementById('show-more-label');
  showingMore = !showingMore;
  grid.classList.toggle('hidden-extra', !showingMore);
  label.textContent = showingMore ? 'Thu gọn' : 'Xem thêm';
}

/* ── CART SYSTEM ────────────────────────────── */
var cart = [];
try { cart = JSON.parse(localStorage.getItem('duetto_cart_v1') || '[]'); if(!Array.isArray(cart)) cart = []; } catch(e) { cart = []; }
document.addEventListener('DOMContentLoaded', function(){ if(document.getElementById('cart-count') && document.getElementById('cart-items') && document.getElementById('cart-total')) updateCartUI(); });

function addToCart(name, price, img) {
  var existing = cart.find(function(item){ return item.name === name; });
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name: name, price: price, img: img, qty: 1 });
  }
  updateCartUI();
  showToast('✓ Đã thêm "' + name + '" vào giỏ!');
}

function removeFromCart(name) {
  cart = cart.filter(function(item){ return item.name !== name; });
  updateCartUI();
}

function changeQty(name, delta) {
  var item = cart.find(function(i){ return i.name === name; });
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(name);
  else updateCartUI();
}

function updateCartUI() {
  try { localStorage.setItem('duetto_cart_v1', JSON.stringify(cart)); } catch(e) { console.warn('Cart storage unavailable'); }
  var count = cart.reduce(function(s, item){ return s + item.qty; }, 0);
  var total = cart.reduce(function(s, item){ return s + item.price * item.qty; }, 0);
  document.getElementById('cart-count').textContent = count;
  document.getElementById('cart-total').textContent = total.toLocaleString('vi-VN') + '₫';
  renderCartItems();
}

function renderCartItems() {
  var el = document.getElementById('cart-items');
  if (cart.length === 0) {
    el.innerHTML = '<div class="cart-empty"><div class="cart-empty-icon">🛍</div><p>Giỏ hàng của bạn đang trống.</p></div>';
    return;
  }
  el.innerHTML = cart.map(function(item) {
    return '<div class="cart-item">' +
      '<div class="cart-item-img"><img src="' + item.img + '" alt="' + item.name + '"></div>' +
      '<div class="cart-item-info">' +
        '<div class="cart-item-name">' + item.name + '</div>' +
        '<div class="cart-item-price">' + item.price.toLocaleString('vi-VN') + '₫ / cặp</div>' +
        '<div class="cart-item-qty">' +
          '<button class="cart-qty-btn" onclick="changeQty(\'' + item.name.replace(/'/g, "\\'") + '\', -1)" aria-label="Giảm số lượng">−</button>' +
          '<span>' + item.qty + '</span>' +
          '<button class="cart-qty-btn" onclick="changeQty(\'' + item.name.replace(/'/g, "\\'") + '\', 1)" aria-label="Tăng số lượng">+</button>' +
          '<button class="cart-item-remove" onclick="removeFromCart(\'' + item.name.replace(/'/g, "\\'") + '\')" aria-label="Xoá sản phẩm">Xoá</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function openCart() {
  document.getElementById('cart-backdrop').classList.add('open');
  document.getElementById('cart-drawer').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cart-backdrop').classList.remove('open');
  document.getElementById('cart-drawer').classList.remove('open');
  document.body.style.overflow = '';
}
function handleCheckout() {
  if (cart.length === 0) {
    showToast('⚠ Giỏ hàng đang trống!');
    return;
  }
  closeCart();
  showModal('Tiến hành thanh toán', 'Vui lòng liên hệ chúng mình để hoàn tất đơn hàng:\n📧 contact@duetto-fashion.example\n📱 Nhắn tin Fanpage: facebook.com/DUETTO.Fashion\n\nChúng mình sẽ phản hồi trong vòng 30 phút!');
}

/* ── TOAST ──────────────────────────────────── */
function showToast(msg) {
  var toast = document.createElement('div');
  toast.className = 'cart-toast';
  toast.innerHTML = '<span class="cart-toast-icon">🛒</span> ' + msg;
  document.body.appendChild(toast);
  requestAnimationFrame(function() {
    requestAnimationFrame(function() { toast.classList.add('show'); });
  });
  setTimeout(function() {
    toast.classList.remove('show');
    setTimeout(function() { toast.remove(); }, 400);
  }, 2800);
}

/* ── MODAL ──────────────────────────────────── */
function showModal(title, body) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').style.whiteSpace = 'pre-line';
  document.getElementById('modal-body').textContent = body;
  document.getElementById('modal').classList.add('open');
}
function closeModal() {
  document.getElementById('modal').classList.remove('open');
}

/* ── SEARCH STUB ────────────────────────────── */
function showSearch() {
  showModal('Tìm kiếm sản phẩm', 'Tính năng tìm kiếm đang được phát triển.\nVui lòng liên hệ Fanpage hoặc email contact@duetto-fashion.example để được tư vấn sản phẩm.');
}
/* ═══════════════════════════════════════════════
   DUETTO COMPLETE PRODUCT DATABASE (28 PRODUCTS, MAX 7 PER CATEGORY)
═══════════════════════════════════════════════ */
var PRODUCTS = [
  // T-SHIRT (7 items)
  { id: 'ts-01', cat: 't-shirt', sub: 'basic', name: 'DUETTO Classic Couple Tee', price: 240000, origPrice: 280000, badge: 'Mới', img: 'IMG/tshirt-01.jpg', sku: 'DTT-TS-01', rating: 5.0, reviews: 128 },
  { id: 'ts-02', cat: 't-shirt', sub: 'graphic', name: 'DUETTO "Two Souls" Graphic Tee', price: 260000, origPrice: 300000, badge: 'Hot', img: 'IMG/tshirt-02.jpg', sku: 'DTT-TS-02', rating: 5.0, reviews: 96 },
  { id: 'ts-03', cat: 't-shirt', sub: 'oversize', name: 'DUETTO Monogram Boxy Tee', price: 250000, origPrice: 290000, badge: 'Bán chạy', img: 'IMG/tshirt-03.jpg', sku: 'DTT-TS-03', rating: 4.9, reviews: 154 },
  { id: 'ts-04', cat: 't-shirt', sub: 'basic', name: 'DUETTO Minimalist Pocket Tee', price: 220000, origPrice: 260000, badge: '', img: 'IMG/tshirt-04.jpg', sku: 'DTT-TS-04', rating: 4.8, reviews: 82 },
  { id: 'ts-05', cat: 't-shirt', sub: 'tiedye', name: 'DUETTO Tie-Dye Sunset Couple Tee', price: 260000, origPrice: 310000, badge: 'Mới', img: 'IMG/tshirt-05.jpg', sku: 'DTT-TS-05', rating: 4.9, reviews: 74 },
  { id: 'ts-06', cat: 't-shirt', sub: 'oversize', name: 'DUETTO Street Oversize Duo Tee', price: 250000, origPrice: 290000, badge: '', img: 'IMG/tshirt-06.jpg', sku: 'DTT-TS-06', rating: 5.0, reviews: 110 },
  { id: 'ts-07', cat: 't-shirt', sub: 'basic', name: 'DUETTO Signature Embroidered Tee', price: 230000, origPrice: 270000, badge: 'Sale -15%', img: 'IMG/tshirt-07.jpg', sku: 'DTT-TS-07', rating: 4.9, reviews: 145 },

  // HOODIE (7 items)
  { id: 'hd-01', cat: 'hoodie', sub: 'pullover', name: 'DUETTO Monogram Hoodie', price: 420000, origPrice: 480000, badge: 'Hot', img: 'IMG/hoodie-01.jpg', sku: 'DTT-HD-01', rating: 5.0, reviews: 162 },
  { id: 'hd-02', cat: 'hoodie', sub: 'pullover', name: 'DUETTO Classic Pullover Hoodie', price: 390000, origPrice: 450000, badge: 'Mới', img: 'IMG/hoodie-02.jpg', sku: 'DTT-HD-02', rating: 4.9, reviews: 138 },
  { id: 'hd-03', cat: 'hoodie', sub: 'zip', name: 'DUETTO Double-Zip Street Hoodie', price: 450000, origPrice: 520000, badge: 'Bán chạy', img: 'IMG/hoodie-03.jpg', sku: 'DTT-HD-03', rating: 5.0, reviews: 189 },
  { id: 'hd-04', cat: 'hoodie', sub: 'crop', name: 'DUETTO Crop & Boxy Couple Hoodie', price: 410000, origPrice: 460000, badge: '', img: 'IMG/hoodie-04.jpg', sku: 'DTT-HD-04', rating: 4.8, reviews: 92 },
  { id: 'hd-05', cat: 'hoodie', sub: 'oversize', name: 'DUETTO Heavyweight Oversized Hoodie', price: 440000, origPrice: 500000, badge: '', img: 'IMG/hoodie-05.jpg', sku: 'DTT-HD-05', rating: 5.0, reviews: 115 },
  { id: 'hd-06', cat: 'hoodie', sub: 'pullover', name: 'DUETTO "One Vibe" Graphic Hoodie', price: 430000, origPrice: 490000, badge: 'Mới', img: 'IMG/hoodie-06.jpg', sku: 'DTT-HD-06', rating: 4.9, reviews: 88 },
  { id: 'hd-07', cat: 'hoodie', sub: 'zip', name: 'DUETTO Winter Warmth Fleece Hoodie', price: 400000, origPrice: 470000, badge: 'Sale -15%', img: 'IMG/hoodie-07.jpg', sku: 'DTT-HD-07', rating: 5.0, reviews: 140 },

  // LONGSLEEVE (7 items)
  { id: 'ls-01', cat: 'longsleeve', sub: 'basic', name: 'DUETTO Essentials Longsleeve', price: 280000, origPrice: 320000, badge: 'Mới', img: 'IMG/longsleeve-01.jpg', sku: 'DTT-LS-01', rating: 4.9, reviews: 114 },
  { id: 'ls-02', cat: 'longsleeve', sub: 'graphic', name: 'DUETTO Drop-Shoulder Graphic Longsleeve', price: 300000, origPrice: 350000, badge: 'Hot', img: 'IMG/longsleeve-02.jpg', sku: 'DTT-LS-02', rating: 5.0, reviews: 105 },
  { id: 'ls-03', cat: 'longsleeve', sub: 'stripe', name: 'DUETTO Stripe Street Longsleeve', price: 290000, origPrice: 330000, badge: 'Bán chạy', img: 'IMG/longsleeve-03.jpg', sku: 'DTT-LS-03', rating: 4.9, reviews: 120 },
  { id: 'ls-04', cat: 'longsleeve', sub: 'basic', name: 'DUETTO Mock Neck Couple Longsleeve', price: 310000, origPrice: 360000, badge: '', img: 'IMG/longsleeve-04.jpg', sku: 'DTT-LS-04', rating: 4.8, reviews: 76 },
  { id: 'ls-05', cat: 'longsleeve', sub: 'graphic', name: 'DUETTO Cyber Graphic Longsleeve', price: 310000, origPrice: 370000, badge: '', img: 'IMG/longsleeve-05.jpg', sku: 'DTT-LS-05', rating: 4.9, reviews: 85 },
  { id: 'ls-06', cat: 'longsleeve', sub: 'basic', name: 'DUETTO Minimalist Longsleeve', price: 260000, origPrice: 300000, badge: '', img: 'IMG/longsleeve-06.jpg', sku: 'DTT-LS-06', rating: 4.8, reviews: 69 },
  { id: 'ls-07', cat: 'longsleeve', sub: 'stripe', name: 'DUETTO Duo Tone Street Longsleeve', price: 270000, origPrice: 320000, badge: 'Sale -15%', img: 'IMG/longsleeve-07.jpg', sku: 'DTT-LS-07', rating: 5.0, reviews: 132 },

  // SWEATER (7 items)
  { id: 'sw-01', cat: 'sweater', sub: 'knit', name: 'DUETTO Minimal Sweater', price: 360000, origPrice: 420000, badge: 'Bán chạy', img: 'IMG/sweater-01.jpg', sku: 'DTT-SW-01', rating: 5.0, reviews: 150 },
  { id: 'sw-02', cat: 'sweater', sub: 'knit', name: 'DUETTO Classic Crewneck Sweater', price: 340000, origPrice: 390000, badge: 'Mới', img: 'IMG/sweater-02.jpg', sku: 'DTT-SW-02', rating: 4.9, reviews: 118 },
  { id: 'sw-03', cat: 'sweater', sub: 'cable', name: 'DUETTO Cable Knit Couple Sweater', price: 390000, origPrice: 460000, badge: 'Hot', img: 'IMG/sweater-03.jpg', sku: 'DTT-SW-03', rating: 5.0, reviews: 165 },
  { id: 'sw-04', cat: 'sweater', sub: 'crop', name: 'DUETTO Crop Duo Sweater', price: 350000, origPrice: 400000, badge: '', img: 'IMG/sweater-04.jpg', sku: 'DTT-SW-04', rating: 4.8, reviews: 84 },
  { id: 'sw-05', cat: 'sweater', sub: 'oversize', name: 'DUETTO Oversized Vintage Sweater', price: 380000, origPrice: 440000, badge: '', img: 'IMG/sweater-05.jpg', sku: 'DTT-SW-05', rating: 4.9, reviews: 95 },
  { id: 'sw-06', cat: 'sweater', sub: 'knit', name: 'DUETTO Ribbed Cuff Couple Sweater', price: 370000, origPrice: 430000, badge: 'Mới', img: 'IMG/sweater-06.jpg', sku: 'DTT-SW-06', rating: 5.0, reviews: 102 },
  { id: 'sw-07', cat: 'sweater', sub: 'cable', name: 'DUETTO Fleece Cozy Couple Sweater', price: 340000, origPrice: 410000, badge: 'Sale -15%', img: 'IMG/sweater-07.jpg', sku: 'DTT-SW-07', rating: 4.9, reviews: 127 }
];

var CAT_METAS = {
  'all': {
    title: 'TẤT CẢ SẢN PHẨM ĐÔI',
    desc: 'Khám phá trọn bộ sưu tập áo thun, hoodie, longsleeve và sweater cặp đôi cá nhân hoá từ DUETTO. Chất liệu cao cấp, phong cách độc bản.',
    badge: 'FULL COLLECTION · 28 MẪU'
  },
  't-shirt': {
    title: 'T-SHIRT ĐÔI (ÁO THUN)',
    desc: 'Bộ sưu tập áo thun đôi cá nhân hoá 100% Cotton Combed 2 chiều 250gsm, in chuyển nhiệt cao cấp không bong tróc. Form Boxy Unisex chuẩn streetwear.',
    badge: 'T-SHIRT ĐÔI · TỪ 220.000₫'
  },
  'hoodie': {
    title: 'HOODIE ĐÔI STREETWEAR',
    desc: 'Hoodie cặp đôi nỉ bông cao cấp 380gsm dày dặn, ấm áp, đứng form. Thiết kế tối giản hiện đại, cùng bạn và người ấy đi qua mọi mùa đông.',
    badge: 'HOODIE ĐÔI · TỪ 390.000₫'
  },
  'longsleeve': {
    title: 'LONGSLEEVE ĐÔI (TAY DÀI)',
    desc: 'Áo tay dài đôi thoáng mát, cotton 100% mềm mịn, bo tay dệt tỉ mỉ. Lựa chọn hoàn hảo cho những ngày giao mùa dịu mát.',
    badge: 'LONGSLEEVE ĐÔI · TỪ 260.000₫'
  },
  'sweater': {
    title: 'SWEATER ĐÔI CAO CẤP',
    desc: 'Sweater dệt kim và nỉ lót bông mềm mại, ấm cúng. Thiết kế đồng điệu nhưng tôn lên cá tính riêng của cả hai bạn.',
    badge: 'SWEATER ĐÔI · TỪ 340.000₫'
  },
  'sale': {
    title: 'SALE ĐẶC BIỆT CẶP ĐÔI',
    desc: 'Ưu đãi hấp dẫn nhất cho các set áo đôi được yêu thích. Số lượng có hạn, freeship toàn quốc kèm quà tặng móc khoá độc quyền.',
    badge: 'GIẢM ĐẾN 20% · FREESHIP'
  }
};

var currentCat = 'all';
var currentSub = 'all';
var currentPrice = 'all';
var currentSize = 'all';
var currentSort = 'featured';

var activeDetailProduct = null;
var activeColor = 'Đen Classic';
var activeSize = 'M';
var detailQty = 1;

/* ── VIEW SWITCHER ─────────────────────────── */
function showHomeView(updateHash) {
  document.getElementById('home-view').style.display = 'block';
  document.getElementById('collection-view').style.display = 'none';
  if (updateHash !== false) {
    history.pushState(null, '', window.location.pathname);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openCollection(cat, sub, updateHash) {
  cat = cat || 'all';
  sub = sub || 'all';
  currentCat = cat;
  currentSub = sub;

  document.getElementById('home-view').style.display = 'none';
  document.getElementById('collection-view').style.display = 'block';

  // Update tabs
  document.querySelectorAll('.col-tab-pill').forEach(function(pill) {
    if (pill.getAttribute('data-cat') === cat) pill.classList.add('is-active');
    else pill.classList.remove('is-active');
  });

  // Update header meta
  var meta = CAT_METAS[cat] || CAT_METAS['all'];
  document.getElementById('col-hero-title').textContent = meta.title;
  document.getElementById('col-hero-desc').textContent = meta.desc;
  document.getElementById('col-hero-badge').textContent = meta.badge;
  document.getElementById('col-crumb-current').textContent = meta.title;

  // Build subcategory filter options
  buildSubcategoryOptions(cat, sub);

  // Apply filters and render
  renderCollection();

  if (updateHash !== false) {
    window.location.hash = 'collection?cat=' + cat + (sub !== 'all' ? '&sub=' + sub : '');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function buildSubcategoryOptions(cat, selectedSub) {
  var sel = document.getElementById('filter-sub');
  sel.innerHTML = '<option value="all">Tất cả phân loại</option>';

  var subs = [];
  if (cat === 't-shirt') {
    subs = [
      { val: 'basic', label: 'Áo thun basic đôi' },
      { val: 'graphic', label: 'Áo thun graphic đôi' },
      { val: 'oversize', label: 'Áo thun oversize đôi' },
      { val: 'tiedye', label: 'Áo thun tie-dye đôi' }
    ];
  } else if (cat === 'hoodie') {
    subs = [
      { val: 'pullover', label: 'Hoodie pullover đôi' },
      { val: 'zip', label: 'Hoodie zip đôi' },
      { val: 'crop', label: 'Hoodie crop đôi' },
      { val: 'oversize', label: 'Hoodie oversized đôi' }
    ];
  } else if (cat === 'longsleeve') {
    subs = [
      { val: 'basic', label: 'Longsleeve basic đôi' },
      { val: 'graphic', label: 'Longsleeve graphic đôi' },
      { val: 'stripe', label: 'Longsleeve stripe đôi' }
    ];
  } else if (cat === 'sweater') {
    subs = [
      { val: 'knit', label: 'Sweater knit đôi' },
      { val: 'crop', label: 'Sweater crop đôi' },
      { val: 'cable', label: 'Sweater cable knit đôi' },
      { val: 'oversize', label: 'Sweater oversized đôi' }
    ];
  }

  subs.forEach(function(s) {
    var opt = document.createElement('option');
    opt.value = s.val;
    opt.textContent = s.label;
    if (s.val === selectedSub) opt.selected = true;
    sel.appendChild(opt);
  });
}

function onFilterChange() {
  currentSub = document.getElementById('filter-sub').value;
  currentPrice = document.getElementById('filter-price').value;
  currentSize = document.getElementById('filter-size').value;
  currentSort = document.getElementById('filter-sort').value;
  renderCollection();
}

function resetFilters() {
  document.getElementById('filter-sub').value = 'all';
  document.getElementById('filter-price').value = 'all';
  document.getElementById('filter-size').value = 'all';
  document.getElementById('filter-sort').value = 'featured';
  currentSub = 'all';
  currentPrice = 'all';
  currentSize = 'all';
  currentSort = 'featured';
  renderCollection();
}

function renderCollection() {
  var list = PRODUCTS.slice();

  // Filter by category
  if (currentCat !== 'all' && currentCat !== 'sale') {
    list = list.filter(function(p){ return p.cat === currentCat; });
  } else if (currentCat === 'sale') {
    list = list.filter(function(p){ return p.badge.indexOf('Sale') >= 0 || p.origPrice > p.price; });
  }

  // Filter by subcategory
  if (currentSub !== 'all') {
    if (currentSub === 'new') {
      list = list.filter(function(p){ return p.badge === 'Mới'; });
    } else if (currentSub === 'bestseller') {
      list = list.filter(function(p){ return p.badge === 'Bán chạy' || p.badge === 'Hot'; });
    } else if (currentSub === 'sale') {
      list = list.filter(function(p){ return p.badge.indexOf('Sale') >= 0; });
    } else if (currentSub === 'combo') {
      // Just take top products as representative combo
      list = list.slice(0, 3);
    } else {
      list = list.filter(function(p){ return p.sub === currentSub; });
    }
  }

  // Filter by price
  if (currentPrice === 'under-300') {
    list = list.filter(function(p){ return p.price < 300000; });
  } else if (currentPrice === '300-400') {
    list = list.filter(function(p){ return p.price >= 300000 && p.price <= 400000; });
  } else if (currentPrice === 'over-400') {
    list = list.filter(function(p){ return p.price > 400000; });
  }

  // Sort
  if (currentSort === 'newest') {
    list.sort(function(a, b){ return (b.badge === 'Mới' ? 1 : 0) - (a.badge === 'Mới' ? 1 : 0); });
  } else if (currentSort === 'price-asc') {
    list.sort(function(a, b){ return a.price - b.price; });
  } else if (currentSort === 'price-desc') {
    list.sort(function(a, b){ return b.price - a.price; });
  }

  // Enforce constraint: Max 7 products if specific category
  if (currentCat !== 'all' && list.length > 7) {
    list = list.slice(0, 7);
  }

  // Update counter
  document.getElementById('col-stat-count').textContent = list.length;
  document.getElementById('col-item-counter').textContent = 'Đang hiển thị ' + list.length + ' sản phẩm đôi';

  var grid = document.getElementById('col-products-grid');
  var empty = document.getElementById('col-empty');

  if (list.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  grid.innerHTML = list.map(function(p) {
    var badgeHtml = '';
    if (p.badge) {
      var bClass = 'col-badge';
      if (p.badge === 'Hot') bClass += ' hot';
      else if (p.badge.indexOf('Sale') >= 0) bClass += ' sale';
      else if (p.badge === 'Bán chạy') bClass += ' best';
      badgeHtml = '<span class="' + bClass + '">' + p.badge + '</span>';
    }

    return '<div class="col-card">' +
      '<div class="col-card-media" onclick="openProductDetail(\'' + p.id + '\')" style="cursor:pointer">' +
        badgeHtml +
        '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
      '</div>' +
      '<div class="col-card-body">' +
        '<div class="col-card-meta">' +
          '<div class="col-card-colors">' +
            '<span class="col-dot" style="background:#111" title="Đen"></span>' +
            '<span class="col-dot" style="background:#FAF8F5" title="Trắng Sữa"></span>' +
            '<span class="col-dot" style="background:#8C8885" title="Xám Tiêu"></span>' +
            '<span class="col-dot" style="background:#5C4838" title="Nâu Mocha"></span>' +
          '</div>' +
          '<div class="col-card-sizes">S · M · L · XL</div>' +
        '</div>' +
        '<h3 class="col-card-title" onclick="openProductDetail(\'' + p.id + '\')">' + p.name + '</h3>' +
        '<div class="col-card-price-row">' +
          '<span class="col-price-new">' + p.price.toLocaleString('vi-VN') + '₫</span>' +
          (p.origPrice ? '<del class="col-price-old">' + p.origPrice.toLocaleString('vi-VN') + '₫</del>' : '') +
          '<span class="col-price-unit">/ cặp</span>' +
        '</div>' +
        '<div class="col-card-actions">' +
          '<button class="btn-col-detail" onclick="openProductDetail(\'' + p.id + '\')">Xem chi tiết</button>' +
          '<button class="btn-col-add" onclick="addToCart(\'' + p.name.replace(/'/g, "\\'") + '\', ' + p.price + ', \'' + p.img + '\')">+ Thêm giỏ</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');

  // Re-hook image placeholder for any newly added img tags
  hookImagePlaceholders();
}

function hookImagePlaceholders() {
  document.querySelectorAll('img[src^="IMG/"]').forEach(function(img) {
    if (img.getAttribute('data-error-hooked')) return;
    img.setAttribute('data-error-hooked', 'true');
    img.addEventListener('error', function() {
      var wrap = this.parentElement;
      if (!wrap) return;
      this.style.display = 'none';
      if (wrap.querySelector('.img-placeholder-label')) return;
      wrap.classList.add('img-placeholder-box');
      var label = document.createElement('div');
      label.className = 'img-placeholder-label';
      label.textContent = this.getAttribute('src');
      wrap.appendChild(label);
    });
  });
}

/* ── PRODUCT DETAIL MODAL (FULL SPECS) ────── */
function openProductDetail(id) {
  /* DUETTO_PAGE_ROUTE */
  var target = PRODUCTS.find(function(item){return item.id===id;});
  if(target) { window.location.href='products/'+target.img.split('/').pop().replace(/\.jpg$/, '.html'); return; }
  var p = PRODUCTS.find(function(item){ return item.id === id; });
  if (!p) return;
  activeDetailProduct = p;
  activeColor = 'Đen Classic';
  activeSize = 'M';
  detailQty = 1;

  document.getElementById('detail-title').textContent = p.name;
  document.getElementById('detail-sku').textContent = 'Mã: ' + p.sku;
  document.getElementById('detail-price').textContent = p.price.toLocaleString('vi-VN') + '₫';
  document.getElementById('detail-price-old').textContent = p.origPrice.toLocaleString('vi-VN') + '₫';
  var pct = Math.round((1 - p.price / p.origPrice) * 100);
  document.getElementById('detail-discount').textContent = '-' + pct + '%';
  document.getElementById('detail-rating-num').textContent = p.rating.toFixed(1);
  document.getElementById('detail-reviews-num').textContent = p.reviews;

  var b = document.getElementById('detail-badge');
  if (p.badge) {
    b.textContent = p.badge;
    b.style.display = 'inline-block';
  } else {
    b.style.display = 'none';
  }

  // Images
  var mainImg = document.getElementById('detail-img');
  mainImg.src = p.img;
  mainImg.alt = p.name;
  mainImg.style.display = 'block';

  var box = document.getElementById('detail-main-img-box');
  var oldLbl = box.querySelector('.img-placeholder-label');
  if (oldLbl) oldLbl.remove();
  box.classList.remove('img-placeholder-box');

  document.getElementById('detail-thumb-1').src = p.img;
  document.getElementById('detail-thumb-2').src = p.img;
  document.getElementById('detail-thumb-btn-1').classList.add('is-active');
  document.getElementById('detail-thumb-btn-2').classList.remove('is-active');

  // Reset swatches
  document.querySelectorAll('.color-swatch').forEach(function(sw, idx){
    if (idx === 0) sw.classList.add('is-active');
    else sw.classList.remove('is-active');
  });
  document.getElementById('detail-color-selected').textContent = 'Đen Classic';

  // Reset sizes
  document.querySelectorAll('.size-pill').forEach(function(sp){
    if (sp.getAttribute('data-size') === 'M') sp.classList.add('is-active');
    else sp.classList.remove('is-active');
  });

  document.getElementById('detail-qty-num').textContent = '1';

  document.getElementById('product-detail-modal').classList.add('open');
  document.body.style.overflow = 'hidden';

  hookImagePlaceholders();
}

function closeProductDetail(e) {
  if (e && e.target && e.target !== document.getElementById('product-detail-modal') && !e.target.classList.contains('detail-modal-close')) {
    return;
  }
  document.getElementById('product-detail-modal').classList.remove('open');
  document.body.style.overflow = '';
}

function switchDetailThumb(idx) {
  document.getElementById('detail-thumb-btn-1').classList.toggle('is-active', idx === 0);
  document.getElementById('detail-thumb-btn-2').classList.toggle('is-active', idx === 1);
}

function selectColor(btn) {
  document.querySelectorAll('.color-swatch').forEach(function(b){ b.classList.remove('is-active'); });
  btn.classList.add('is-active');
  activeColor = btn.getAttribute('data-color');
  document.getElementById('detail-color-selected').textContent = activeColor;
}

function selectSize(btn) {
  document.querySelectorAll('.size-pill').forEach(function(b){ b.classList.remove('is-active'); });
  btn.classList.add('is-active');
  activeSize = btn.getAttribute('data-size');
}

function changeDetailQty(delta) {
  detailQty += delta;
  if (detailQty < 1) detailQty = 1;
  document.getElementById('detail-qty-num').textContent = detailQty;
}

function addCurrentDetailToCart() {
  if (!activeDetailProduct) return;
  var fullName = activeDetailProduct.name + ' (' + activeColor + ' / Size ' + activeSize + ')';
  for (var i = 0; i < detailQty; i++) {
    addToCart(fullName, activeDetailProduct.price, activeDetailProduct.img);
  }
  closeProductDetail();
}

function buyCurrentDetailNow() {
  if (!activeDetailProduct) return;
  addCurrentDetailToCart();
  setTimeout(function() {
    handleCheckout();
  }, 300);
}

/* ── SIZE GUIDE MODAL ───────────────────────── */
function openSizeGuideModal() {
  document.getElementById('size-guide-modal').classList.add('open');
}
function closeSizeGuideModal() {
  document.getElementById('size-guide-modal').classList.remove('open');
}

/* ── CONTACT MODAL ──────────────────────────── */
function openContactModal() {
  document.getElementById('contact-modal').classList.add('open');
}
function closeContactModal() {
  document.getElementById('contact-modal').classList.remove('open');
}

/* ── CHECKOUT UPDATE ────────────────────────── */
function handleCheckout() {
  if (cart.length === 0) {
    showToast('⚠ Giỏ hàng đang trống!');
    return;
  }
  closeCart();
  showModal(
    'XÁC NHẬN ĐƠN HÀNG DUETTO',
    '🎉 Cảm ơn hai bạn đã chọn DUETTO để đồng điệu phong cách!\n\n' +
    'Để chốt size, kiểm tra ưu đãi Freeship và nhận bản phối demo cá nhân hoá miễn phí, vui lòng nhắn tin trực tiếp qua:\n\n' +
    '👉 Facebook: https://www.facebook.com/nguyen.son.940/\n' +
    '👉 Instagram: https://www.instagram.com/ng.sok31_/\n' +
    '👉 TikTok: https://www.tiktok.com/@ng.sok31_\n\n' +
    'Đội ngũ DUETTO sẵn sàng hỗ trợ tư vấn trong vòng 15 phút!'
  );
}

/* ── HASH ROUTING ───────────────────────────── */
window.addEventListener('hashchange', checkHashRoute);
function checkHashRoute() {
  var h = window.location.hash || '';
  if (h.indexOf('#collection') === 0) {
    var q = h.split('?')[1] || '';
    var params = new URLSearchParams(q);
    var cat = params.get('cat') || 'all';
    var sub = params.get('sub') || 'all';
    openCollection(cat, sub, false);
  } else if (h === '' || h === '#home') {
    showHomeView(false);
  }
}

// Initial check on page load
document.addEventListener('DOMContentLoaded', function() {
  hookImagePlaceholders();
  if (/collection\.html$/.test(location.pathname) && !location.hash) { openCollection('all','all',false); return; }
  if (window.location.hash && window.location.hash.indexOf('#collection') === 0) {
    checkHashRoute();
  }
});
