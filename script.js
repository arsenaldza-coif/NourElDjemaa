/* =============================================
   NOUR EL DJEMAA — script.js
   =============================================
   ► À CONFIGURER : remplacez les valeurs ci-dessous
   ============================================= */
const CONFIG = {
  whatsappNumber:    '213XXXXXXXXX',                   // ← Votre numéro WhatsApp (sans +)
  whatsappGroupLink: 'https://chat.whatsapp.com/XXX',  // ← Lien du groupe WhatsApp
  shopName:          'Nour El Djemaa',
  openingHours: {
    // 0 = Dimanche … 6 = Samedi
    weekdays: { open: 8,  close: 20 }, // Lun–Sam
    sunday:   { open: 9,  close: 14 }  // Dim
  }
};

/* =============================================
   STATE
   ============================================= */
let currentLang = localStorage.getItem('gateau_lang') || 'fr';
let cart        = JSON.parse(localStorage.getItem('gateau_cart') || '[]');
let galleryImgs = [];
let lbIndex     = 0;
let tIndex      = 0;
let tAutoplay   = null;

/* =============================================
   LANGUAGE — FR / AR
   ============================================= */
function setLanguage(lang) {
  currentLang = lang;
  const html = document.documentElement;
  const body = document.body;

  if (lang === 'ar') {
    html.setAttribute('lang', 'ar');
    html.setAttribute('dir', 'rtl');
    body.classList.add('ar-mode');
  } else {
    html.setAttribute('lang', 'fr');
    html.setAttribute('dir', 'ltr');
    body.classList.remove('ar-mode');
  }

  // Translate every [data-fr][data-ar] element
  document.querySelectorAll('[data-fr][data-ar]').forEach(el => {
    const val = el.getAttribute('data-' + lang);
    if (val !== null) {
      // Use innerHTML only when HTML tags are present in the attribute value
      if (val.includes('<')) {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    }
  });

  // Lang toggle label
  const lbl = document.getElementById('langLabel');
  if (lbl) lbl.textContent = (lang === 'ar') ? 'Français' : 'العربية';

  // Re-render cart (labels change)
  renderCart();
  // Re-render hours badge
  updateHours();

  localStorage.setItem('gateau_lang', lang);
}

document.getElementById('langToggle')?.addEventListener('click', () => {
  setLanguage(currentLang === 'fr' ? 'ar' : 'fr');
});

/* =============================================
   NAVBAR — scroll effect
   ============================================= */
const navbar = document.getElementById('navbar');

function onScroll() {
  if (window.scrollY > 70) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* =============================================
   HAMBURGER MENU
   ============================================= */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger?.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// Close nav when clicking outside
document.addEventListener('click', e => {
  if (
    navLinks?.classList.contains('open') &&
    !navLinks.contains(e.target) &&
    !hamburger.contains(e.target)
  ) {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  }
});

/* =============================================
   HERO PARALLAX
   ============================================= */
const heroContent = document.getElementById('heroContent');

function parallaxHero() {
  if (!heroContent) return;
  const sy = window.scrollY;
  // Content rises slowly as you scroll
  heroContent.style.transform = `translateY(${sy * 0.28}px)`;
  heroContent.style.opacity   = Math.max(0, 1 - sy / 500);
}

window.addEventListener('scroll', parallaxHero, { passive: true });

/* =============================================
   REVEAL ON SCROLL
   ============================================= */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 90);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* =============================================
   OPENING HOURS — dynamic badge
   ============================================= */
function updateHours() {
  const dot  = document.getElementById('statusDot');
  const text = document.getElementById('statusText');
  if (!dot || !text) return;

  const now  = new Date();
  const day  = now.getDay();   // 0 = Sunday
  const hour = now.getHours();
  const mins = now.getMinutes();

  const hours   = (day === 0) ? CONFIG.openingHours.sunday : CONFIG.openingHours.weekdays;
  const isOpen  = (hour > hours.open || (hour === hours.open && mins >= 0)) && hour < hours.close;

  dot.className = 'status-dot ' + (isOpen ? 'open' : 'closed');

  if (currentLang === 'ar') {
    text.textContent = isOpen
      ? `مفتوح الآن · يغلق ${hours.close}:00`
      : `مغلق حالياً · يفتح ${hours.open}:00`;
  } else {
    text.textContent = isOpen
      ? `Ouvert maintenant · Ferme à ${hours.close}h00`
      : `Fermé actuellement · Ouvre à ${hours.open}h00`;
  }
}

updateHours();
setInterval(updateHours, 60_000);

/* =============================================
   PRODUCT FILTERS
   ============================================= */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // Active state
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.getAttribute('data-filter');

    document.querySelectorAll('.product-card').forEach(card => {
      const cat = card.getAttribute('data-category');
      const show = filter === 'all' || cat === filter;
      card.classList.toggle('hidden', !show);
      if (show) {
        card.classList.remove('visible');
        // Brief timeout so the re-reveal animation fires
        setTimeout(() => card.classList.add('visible'), 60);
      }
    });
  });
});

/* =============================================
   CART — helpers
   ============================================= */
function saveCart() {
  localStorage.setItem('gateau_cart', JSON.stringify(cart));
}

function updateBadge() {
  const total = cart.reduce((s, i) => s + i.qty, 0);
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = total;
}

function renderCart() {
  const wrap  = document.getElementById('cartItems');
  const total = document.getElementById('cartTotal');
  if (!wrap || !total) return;

  if (cart.length === 0) {
    wrap.innerHTML = `<p class="cart-empty">${currentLang === 'ar' ? 'سلتك فارغة' : 'Votre panier est vide'}</p>`;
    total.textContent = '0';
    return;
  }

  let sum = 0;
  wrap.innerHTML = '';

  cart.forEach((item, idx) => {
    sum += item.price * item.qty;
    const name = currentLang === 'ar' ? item.nameAr : item.nameFr;
    const div  = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${name}</div>
        <div class="cart-item-price">${(item.price * item.qty).toLocaleString('fr-DZ')} DA</div>
      </div>
      <div class="cart-item-controls">
        <button onclick="changeQty(${idx},-1)" aria-label="Diminuer">−</button>
        <span class="cart-item-qty">${item.qty}</span>
        <button onclick="changeQty(${idx},1)"  aria-label="Augmenter">+</button>
        <button class="cart-item-remove" onclick="removeItem(${idx})" aria-label="Supprimer">✕</button>
      </div>
    `;
    wrap.appendChild(div);
  });

  total.textContent = sum.toLocaleString('fr-DZ');
}

function changeQty(idx, delta) {
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
  updateBadge();
  renderCart();
}

function removeItem(idx) {
  cart.splice(idx, 1);
  saveCart();
  updateBadge();
  renderCart();
}

/* =============================================
   ADD TO CART — buttons
   ============================================= */
document.querySelectorAll('.btn-add-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const id     = btn.getAttribute('data-id');
    const nameFr = btn.getAttribute('data-name-fr');
    const nameAr = btn.getAttribute('data-name-ar');
    const price  = parseInt(btn.getAttribute('data-price'), 10);

    const existing = cart.find(i => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ id, nameFr, nameAr, price, qty: 1 });
    }

    saveCart();
    updateBadge();
    renderCart();

    // Visual feedback on button
    const icon = btn.querySelector('i');
    icon.className = 'fas fa-check';
    btn.style.background = '#4caf50';
    setTimeout(() => {
      icon.className = 'fas fa-plus';
      btn.style.background = '';
    }, 1000);

    openCart();
  });
});

/* =============================================
   CART SIDEBAR — open / close
   ============================================= */
function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('cartBtn')?.addEventListener('click', openCart);
document.getElementById('cartClose')?.addEventListener('click', closeCart);
document.getElementById('cartOverlay')?.addEventListener('click', closeCart);

/* Proceed to order */
document.getElementById('btnOrder')?.addEventListener('click', () => {
  if (cart.length === 0) return;
  closeCart();
  openOrderModal();
});

/* =============================================
   ORDER MODAL
   ============================================= */
function openOrderModal() {
  document.getElementById('orderModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeOrderModal() {
  document.getElementById('orderModal').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('modalClose')?.addEventListener('click', closeOrderModal);

document.getElementById('orderModal')?.addEventListener('click', e => {
  if (e.target === document.getElementById('orderModal')) closeOrderModal();
});

/* =============================================
   ORDER FORM — submit → WhatsApp + localStorage
   ============================================= */
document.getElementById('orderForm')?.addEventListener('submit', e => {
  e.preventDefault();

  const name    = document.getElementById('clientName').value.trim();
  const phone   = document.getElementById('clientPhone').value.trim();
  const address = document.getElementById('clientAddress').value.trim();
  const notes   = document.getElementById('clientNotes').value.trim();

  if (!name || !phone) {
    // Simple highlight
    if (!name)  document.getElementById('clientName').focus();
    else        document.getElementById('clientPhone').focus();
    return;
  }

  // Build order lines
  const lines = cart.map(item => {
    const n = currentLang === 'ar' ? item.nameAr : item.nameFr;
    return `  • ${n} × ${item.qty} = ${(item.price * item.qty).toLocaleString('fr-DZ')} DA`;
  }).join('\n');

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  let msg;
  if (currentLang === 'ar') {
    msg = [
      `🎂 *طلب جديد — ${CONFIG.shopName}*`,
      ``,
      `👤 *الاسم:* ${name}`,
      `📱 *الهاتف:* ${phone}`,
      address ? `📍 *العنوان:* ${address}` : null,
      ``,
      `🛍️ *تفاصيل الطلب:*`,
      lines,
      ``,
      `💰 *المجموع:* ${total.toLocaleString('fr-DZ')} دج`,
      notes ? `\n📝 *ملاحظات:* ${notes}` : null,
      ``,
      `✅ _شكراً على طلبكم! سنتواصل معكم قريباً._`
    ].filter(l => l !== null).join('\n');
  } else {
    msg = [
      `🎂 *Nouvelle commande — ${CONFIG.shopName}*`,
      ``,
      `👤 *Nom :* ${name}`,
      `📱 *Tél :* ${phone}`,
      address ? `📍 *Adresse :* ${address}` : null,
      ``,
      `🛍️ *Détail de la commande :*`,
      lines,
      ``,
      `💰 *Total :* ${total.toLocaleString('fr-DZ')} DA`,
      notes ? `\n📝 *Notes :* ${notes}` : null,
      ``,
      `✅ _Merci pour votre commande ! Nous vous contactons très bientôt._`
    ].filter(l => l !== null).join('\n');
  }

  // ── Save order to localStorage (base de données locale) ──
  const order = {
    id:      'ORD-' + Date.now(),
    date:    new Date().toISOString(),
    client:  { name, phone, address, notes },
    items:   cart.map(i => ({ ...i })),
    total,
    lang:    currentLang,
    status:  'pending'
  };

  try {
    const orders = JSON.parse(localStorage.getItem('gateau_orders') || '[]');
    orders.unshift(order);                               // newest first
    localStorage.setItem('gateau_orders', JSON.stringify(orders));
  } catch (_) { /* storage full — continue anyway */ }

  // ── Send to WhatsApp ──
  const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');

  // ── Reset ──
  cart = [];
  saveCart();
  updateBadge();
  renderCart();
  document.getElementById('orderForm').reset();
  closeOrderModal();
});

/* =============================================
   GALLERY — build image list for lightbox
   ============================================= */
document.querySelectorAll('.gallery-item').forEach((item, idx) => {
  const img = item.querySelector('img');
  galleryImgs.push({
    src: img ? img.src : '',
    alt: img ? img.alt : ''
  });

  item.addEventListener('click', () => {
    lbIndex = idx;
    openLightbox();
  });
});

/* =============================================
   LIGHTBOX
   ============================================= */
function openLightbox() {
  const lb    = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  if (!lb || !lbImg || galleryImgs.length === 0) return;

  const entry = galleryImgs[lbIndex];
  lbImg.src = entry.src;
  lbImg.alt = entry.alt;
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('lbClose')?.addEventListener('click', closeLightbox);

document.getElementById('lbPrev')?.addEventListener('click', () => {
  lbIndex = (lbIndex - 1 + galleryImgs.length) % galleryImgs.length;
  openLightbox();
});

document.getElementById('lbNext')?.addEventListener('click', () => {
  lbIndex = (lbIndex + 1) % galleryImgs.length;
  openLightbox();
});

document.getElementById('lightbox')?.addEventListener('click', e => {
  if (e.target.id === 'lightbox') closeLightbox();
});

/* Keyboard nav */
document.addEventListener('keydown', e => {
  const lb = document.getElementById('lightbox');
  if (!lb?.classList.contains('open')) return;

  if (e.key === 'ArrowLeft')  { lbIndex = (lbIndex - 1 + galleryImgs.length) % galleryImgs.length; openLightbox(); }
  if (e.key === 'ArrowRight') { lbIndex = (lbIndex + 1) % galleryImgs.length; openLightbox(); }
  if (e.key === 'Escape')     { closeLightbox(); }
});

/* Swipe lightbox */
let lbTouchX = 0;
document.getElementById('lightbox')?.addEventListener('touchstart', e => {
  lbTouchX = e.touches[0].clientX;
}, { passive: true });
document.getElementById('lightbox')?.addEventListener('touchend', e => {
  const diff = lbTouchX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 45) {
    lbIndex = (lbIndex + (diff > 0 ? 1 : -1) + galleryImgs.length) % galleryImgs.length;
    openLightbox();
  }
});

/* =============================================
   TESTIMONIALS SLIDER
   ============================================= */
function initSlider() {
  const cards      = document.querySelectorAll('.testimonial-card');
  const track      = document.getElementById('testimonialsTrack');
  const dotsWrap   = document.getElementById('sliderDots');
  if (!cards.length || !track || !dotsWrap) return;

  const total   = cards.length;
  const perView = window.innerWidth < 768 ? 1 : window.innerWidth < 1100 ? 2 : 3;
  const maxIdx  = Math.max(0, total - perView);

  // Dots
  dotsWrap.innerHTML = '';
  for (let i = 0; i <= maxIdx; i++) {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => gotoSlide(i));
    dotsWrap.appendChild(dot);
  }

  function gotoSlide(idx) {
    tIndex = Math.max(0, Math.min(idx, maxIdx));
    const w   = cards[0].offsetWidth + 24; // card width + gap
    const dir = document.body.classList.contains('ar-mode') ? 1 : -1;
    track.style.transform = `translateX(${dir * tIndex * w}px)`;
    dotsWrap.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('active', i === tIndex);
    });
  }

  // Autoplay
  clearInterval(tAutoplay);
  tAutoplay = setInterval(() => {
    gotoSlide(tIndex >= maxIdx ? 0 : tIndex + 1);
  }, 4800);

  // Touch swipe
  let startX = 0;
  const slider = document.getElementById('testimonialsSlider');
  slider?.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  slider?.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) gotoSlide(tIndex + (diff > 0 ? 1 : -1));
  });
}

initSlider();

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(initSlider, 260);
});

/* =============================================
   WHATSAPP LINKS — inject dynamic values
   ============================================= */
function injectWhatsApp() {
  const waUrl   = `https://wa.me/${CONFIG.whatsappNumber}`;
  const groupUrl = CONFIG.whatsappGroupLink;

  // Floating button
  const floatBtn = document.getElementById('whatsappFloat');
  if (floatBtn) floatBtn.href = waUrl;

  // Boutons/lien du groupe WhatsApp
  const heroGroupBtn = document.getElementById('heroGroupBtn');
  if (heroGroupBtn) heroGroupBtn.href = groupUrl;
  const groupBanner = document.getElementById('whatsappGroupBanner');
  if (groupBanner) groupBanner.href = groupUrl;

  // Location section
  const locWa = document.getElementById('locWhatsapp');
  if (locWa) locWa.href = waUrl;

  const ctaWa = document.getElementById('ctaWhatsapp');
  if (ctaWa) ctaWa.href = waUrl;

  const ctaGroup = document.getElementById('ctaGroup');
  if (ctaGroup) ctaGroup.href = groupUrl;

  // Footer
  const footerWa = document.getElementById('footerWa');
  if (footerWa) footerWa.href = waUrl;
}

injectWhatsApp();

/* =============================================
   FOOTER YEAR
   ============================================= */
const yearEl = document.getElementById('currentYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* =============================================
   INIT
   ============================================= */
(function init() {
  // Apply saved language
  setLanguage(currentLang);

  // Cart state
  updateBadge();
  renderCart();
})();
