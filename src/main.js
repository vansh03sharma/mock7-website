/* ═══════════════════════════════════════════════════════════════
   OASIS — Luxury Resort-Wear · main.js
   Lenis + GSAP ScrollTrigger + 30fps Canvas Image Sequence
   Cart, Mega-Menu, Payment Modal, Section Animations
═══════════════════════════════════════════════════════════════ */

// ─── Globals ───────────────────────────────────────────────────
const TOTAL_FRAMES = 300;
const FRAME_PATH = (n) =>
  `/frames/ezgif-frame-${String(n).padStart(3, '0')}.jpg`;

const images = [];
let loadedCount = 0;
let currentFrame = 0;

const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');

const preloader = document.getElementById('preloader');
const preloaderBar = document.getElementById('preloader-bar');
const preloaderPct = document.getElementById('preloader-pct');
const page = document.getElementById('page');

// ─── Cart State ─────────────────────────────────────────────────
const PRODUCTS = [
  { id: 0, name: 'The Linen Dune Dress',  cat: 'Linen Sets',        price: 340, img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&q=70' },
  { id: 1, name: 'Olive Silk Shirt',       cat: 'Resort Wear',       price: 285, img: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=200&q=70' },
  { id: 2, name: 'Oasis Accessories Set',  cat: 'Accessories',       price: 195, img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200&q=70' },
  { id: 3, name: 'Ivory Evening Gown',     cat: 'Evening Dresses',   price: 620, img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&q=70' },
  { id: 4, name: 'Desert Swim Set',        cat: 'Swimwear',          price: 215, img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&q=70' },
  { id: 5, name: 'Wide Leg Linen Set',     cat: 'Linen Sets',        price: 390, img: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=200&q=70' },
];

let cartItems = [];

// ─── Resize Canvas ──────────────────────────────────────────────
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (images[currentFrame]?.complete) drawFrame(currentFrame);
}

// ─── Draw Frame (cover-fit) ─────────────────────────────────────
function drawFrame(index) {
  const img = images[index];
  if (!img || !img.complete || !img.naturalWidth) return false;

  const cw = canvas.width, ch = canvas.height;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const scale = Math.max(cw / iw, ch / ih);
  const sw = iw * scale, sh = ih * scale;
  const ox = (cw - sw) / 2, oy = (ch - sh) / 2;

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, ox, oy, sw, sh);
  return true;
}

// ─── Preload All Frames ─────────────────────────────────────────
function preloadImages() {
  return new Promise((resolve) => {
    let revealed = false;
    let errorCount = 0;

    const tryReveal = () => {
      if (!revealed && (loadedCount >= 5 || loadedCount + errorCount >= TOTAL_FRAMES)) {
        revealed = true;
        resolve();
      }
    };

    // Safety timeout — reveal page after 4s no matter what
    const safetyTimer = setTimeout(() => {
      if (!revealed) {
        console.warn('[OASIS] Safety timeout — revealing page. Frames loaded so far:', loadedCount);
        revealed = true;
        resolve();
      }
    }, 4000);

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      const frameIndex = i - 1; // images[0] = frame 001, etc.
      img.onload = () => {
        loadedCount++;
        const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        preloaderBar.style.width = pct + '%';
        preloaderPct.textContent = `Loading · ${pct}%`;
        // Draw frame 0 as soon as it specifically loads
        if (frameIndex === 0) {
          drawFrame(0);
        }
        tryReveal();
        if (loadedCount === TOTAL_FRAMES) {
          clearTimeout(safetyTimer);
          if (!revealed) { revealed = true; resolve(); }
        }
      };
      img.onerror = () => {
        errorCount++;
        console.error('[OASIS] Frame failed to load:', img.src);
        tryReveal();
      };
      // Set src AFTER attaching handlers
      img.src = FRAME_PATH(i);
      images.push(img);
    }
  });
}


// ─── Lenis Smooth Scroll ────────────────────────────────────────
let lenis;

function initLenis() {
  try {
    if (typeof Lenis === 'undefined') {
      console.warn('[OASIS] Lenis not loaded — smooth scroll disabled.');
      return;
    }
    lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });

    // Sync Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } catch (e) {
    console.warn('[OASIS] Lenis init failed:', e.message);
  }
}

// ─── Canvas Scroll Animation ────────────────────────────────────
function initCanvasScrollTrigger() {
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true, // Smooth scrub
    onUpdate: (self) => {
      const idx = Math.round(self.progress * (TOTAL_FRAMES - 1));
      if (idx !== currentFrame) {
        if (drawFrame(idx)) {
          currentFrame = idx;
        }
      }
    },
  });

  const spacer = document.getElementById('frame-spacer');
  
  // Sequence caption animation
  gsap.to('#seq-cap1', {
    opacity: 1,
    y: 0,
    duration: 1,
    scrollTrigger: {
      trigger: spacer,
      start: '20% top',
      end: '50% top',
      toggleActions: 'play none none reverse',
    },
  });

  gsap.set('#seq-cap1', { opacity: 0, y: 30 });
}

// ─── Hero Entrance ──────────────────────────────────────────────
function initHeroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.hero-tag', { opacity: 1, y: 0, duration: 1.1 }, 0.2)
    .to('.hero-h1',  { opacity: 1, y: 0, duration: 1.2 }, 0.4)
    .to('.hero-sub', { opacity: 1, y: 0, duration: 1.1 }, 0.65)
    .to('.hero-cta-wrap',  { opacity: 1, y: 0, duration: 1 }, 0.85)
    .to('.scroll-indicator', { opacity: 1, duration: 0.8 }, 1.2);

  gsap.set(['.hero-tag','.hero-h1','.hero-sub','.hero-cta-wrap'], { y: 40 });
}

// ─── Section Scroll Animations ──────────────────────────────────
function initSectionAnimations() {
  // Product cards
  gsap.utils.toArray('.product-card').forEach((card, i) => {
    gsap.to(card, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
      delay: i * 0.12,
    });
  });

  // Section headings
  gsap.utils.toArray('.section-tag, .section-title').forEach((el) => {
    gsap.from(el, {
      opacity: 0, y: 30, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' },
    });
  });

  // Story section
  gsap.to('.story-img-wrap', {
    opacity: 1, x: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '#our-story', start: 'top 80%', toggleActions: 'play none none none' },
  });
  gsap.to('.story-content', {
    opacity: 1, x: 0, duration: 1, ease: 'power3.out', delay: 0.15,
    scrollTrigger: { trigger: '#our-story', start: 'top 80%', toggleActions: 'play none none none' },
  });
  gsap.set('.story-img-wrap', { x: -60 });
  gsap.set('.story-content', { x: 60 });

  // Contact section
  gsap.to('.contact-inner', {
    opacity: 1, y: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '#contact', start: 'top 85%', toggleActions: 'play none none none' },
  });
  gsap.set('.contact-inner', { y: 50 });

  // Footer brand
  gsap.from('.footer-brand', {
    opacity: 0, y: 20, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: 'footer', start: 'top 95%', toggleActions: 'play none none none' },
  });
}

// ─── Navbar Scroll Shrink ────────────────────────────────────────
function initNavbar() {
  const navInner = document.getElementById('nav-inner');

  ScrollTrigger.create({
    start: 'top -80',
    onUpdate: (self) => {
      if (self.progress > 0) {
        navInner.classList.add('scrolled');
      } else {
        navInner.classList.remove('scrolled');
      }
    },
  });
}

// ─── Mega Menu ──────────────────────────────────────────────────
function initMegaMenu() {
  const nav = document.getElementById('collection-nav');
  const menu = document.getElementById('mega-menu');
  let closeTimer;

  const openMenu = () => {
    clearTimeout(closeTimer);
    nav.classList.add('open');
    menu.classList.add('open');
  };
  const closeMenu = () => {
    closeTimer = setTimeout(() => {
      nav.classList.remove('open');
      menu.classList.remove('open');
    }, 150);
  };

  nav.addEventListener('mouseenter', openMenu);
  nav.addEventListener('mouseleave', closeMenu);
  menu.addEventListener('mouseenter', openMenu);
  menu.addEventListener('mouseleave', closeMenu);

  document.getElementById('collection-trigger').addEventListener('click', () => {
    if (menu.classList.contains('open')) closeMenu();
    else openMenu();
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove('open');
      nav.classList.remove('open');
    }
  });
}

// ─── Cart Logic ──────────────────────────────────────────────────
window.addToCart = function(productId) {
  const product = PRODUCTS[productId];
  if (!product) return;

  const existing = cartItems.find((i) => i.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    cartItems.push({ ...product, qty: 1 });
  }

  renderCart();
  openCart();
  showToast(`${product.name} added to bag`);
};

function renderCart() {
  const listEl = document.getElementById('cart-items-list');
  const emptyEl = document.getElementById('cart-empty');
  const totalsEl = document.getElementById('cart-totals');
  const badge = document.getElementById('cart-badge');

  const totalQty = cartItems.reduce((s, i) => s + i.qty, 0);
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

  badge.textContent = totalQty;
  badge.classList.toggle('visible', totalQty > 0);

  document.getElementById('cart-subtotal').textContent = `$${subtotal.toLocaleString()}`;
  document.getElementById('cart-total').textContent = `$${subtotal.toLocaleString()}`;

  // Payment modal totals
  document.getElementById('pay-items-count').textContent = `${totalQty} item${totalQty !== 1 ? 's' : ''}`;
  document.getElementById('pay-total-amount').textContent = `$${subtotal.toLocaleString()}`;

  if (cartItems.length === 0) {
    emptyEl.style.display = 'flex';
    totalsEl.style.display = 'none';
    // Remove all item nodes
    listEl.querySelectorAll('.cart-item').forEach((el) => el.remove());
    return;
  }

  emptyEl.style.display = 'none';
  totalsEl.style.display = 'block';

  // Rebuild items
  listEl.querySelectorAll('.cart-item').forEach((el) => el.remove());

  cartItems.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.dataset.id = item.id;
    el.innerHTML = `
      <div class="cart-item-img">
        <img src="${item.img}" alt="${item.name}" loading="lazy"/>
      </div>
      <div class="cart-item-info">
        <p class="cart-item-cat">${item.cat}</p>
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">$${item.price.toLocaleString()}</p>
        <div class="cart-qty">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <button class="cart-item-del" onclick="removeItem(${item.id})" aria-label="Remove">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;
    listEl.insertBefore(el, document.getElementById('cart-empty'));
  });
}

window.changeQty = function(id, delta) {
  const item = cartItems.find((i) => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  renderCart();
};

window.removeItem = function(id) {
  cartItems = cartItems.filter((i) => i.id !== id);
  renderCart();
};

window.openCart = function() {
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('side-cart').classList.add('open');
  lenis?.stop();
};

window.closeCart = function() {
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('side-cart').classList.remove('open');
  lenis?.start();
};

document.getElementById('cart-toggle-btn').addEventListener('click', () => {
  if (document.getElementById('side-cart').classList.contains('open')) closeCart();
  else openCart();
});

// ─── Payment Modal ───────────────────────────────────────────────
window.openPayment = function() {
  if (cartItems.length === 0) {
    showToast('Your bag is empty!');
    return;
  }
  closeCart();
  document.getElementById('payment-overlay').classList.add('open');
  // Reset to card tab
  switchPayTab('card');
  document.getElementById('success-panel').classList.remove('active');
  document.getElementById('payment-form-panel').style.display = 'block';
};

window.closePayment = function() {
  document.getElementById('payment-overlay').classList.remove('open');
  lenis?.start();
};

window.handlePayOverlayClick = function(e) {
  if (e.target === document.getElementById('payment-overlay')) closePayment();
};

window.switchPayTab = function(tab) {
  document.querySelectorAll('.pay-tab').forEach((t) => t.classList.remove('active'));
  document.getElementById(`tab-${tab}`).classList.add('active');

  document.getElementById('card-form').classList.remove('active');
  document.getElementById('apple-form').classList.remove('active');
  document.getElementById('google-form').classList.remove('active');

  if (tab === 'card') {
    document.getElementById('card-form').classList.add('active');
  } else if (tab === 'apple') {
    document.getElementById('apple-form').classList.add('active');
  } else {
    document.getElementById('google-form').classList.add('active');
  }
};

window.processPayment = function() {
  // Fake processing animation
  const btn = document.querySelector('.pay-now-btn, .instant-pay-btn.apple-pay-btn, .instant-pay-btn.google-pay-btn');

  setTimeout(() => {
    document.getElementById('payment-form-panel').style.display = 'none';
    const successPanel = document.getElementById('success-panel');
    successPanel.classList.add('active');

    // Animate success
    gsap.from('.success-check', { scale: 0, duration: 0.6, ease: 'back.out(1.7)' });
    gsap.from('.success-title', { opacity: 0, y: 10, duration: 0.6, delay: 0.2 });
    gsap.from('.success-sub', { opacity: 0, y: 10, duration: 0.6, delay: 0.35 });

    // Clear cart
    cartItems = [];
    renderCart();
  }, 800);
};

// ─── Card Formatting ─────────────────────────────────────────────
window.formatCardNumber = function(input) {
  let val = input.value.replace(/\D/g, '').slice(0, 16);
  input.value = val.replace(/(.{4})/g, '$1  ').trim();
};

window.formatExpiry = function(input) {
  let val = input.value.replace(/\D/g, '').slice(0, 4);
  if (val.length >= 2) val = val.slice(0, 2) + ' / ' + val.slice(2);
  input.value = val;
};

// ─── Contact Subscribe ───────────────────────────────────────────
window.handleSubscribe = function() {
  const email = document.getElementById('contact-email');
  if (!email.value || !email.value.includes('@')) {
    showToast('Please enter a valid email address');
    return;
  }
  showToast(`Welcome to the Oasis Circle ✦`);
  email.value = '';
};

// ─── Toast ───────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

// ─── Button Glow Effect ─────────────────────────────────────────
function initButtonGlows() {
  document.querySelectorAll('.btn-primary, .btn-ghost, .cta-btn, .add-to-cart-btn, .checkout-btn, .pay-now-btn').forEach((btn) => {
    btn.addEventListener('mouseenter', function() {
      gsap.to(this, { scale: 1.06, duration: 0.25, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', function() {
      gsap.to(this, { scale: 1, duration: 0.25, ease: 'power2.out' });
    });
  });
}

// ─── Page Reveal ────────────────────────────────────────────────
function revealPage() {
  preloader.classList.add('hidden');
  gsap.to(page, {
    opacity: 1,
    duration: 1.2,
    ease: 'power2.inOut',
    onComplete: () => {
      ScrollTrigger.refresh();
      // Init scroll-based animations AFTER the page is fully visible
      initCanvasScrollTrigger();
      initHeroAnimations();
      initSectionAnimations();
      // Recalculate all ScrollTrigger positions now that layout is stable
      ScrollTrigger.refresh();
    },
  });
}

// ─── Init ────────────────────────────────────────────────────────
async function init() {
  // Canvas sizing
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Register ScrollTrigger plugin
  gsap.registerPlugin(ScrollTrigger);

  // Init Lenis first
  initLenis();

  // Navbar
  initNavbar();

  // Mega Menu
  initMegaMenu();

  // Button glows
  initButtonGlows();

  // Cart render (empty state)
  renderCart();

  // Preload all 300 frames
  await preloadImages();

  // Draw first frame immediately
  drawFrame(0);

  // Brief hold so user sees 100%
  await new Promise((r) => setTimeout(r, 500));

  // Reveal page (scroll animations init inside onComplete)
  revealPage();
}

// Kick it off
init();
