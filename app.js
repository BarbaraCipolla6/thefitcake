/* =====================================================
   THE FIT CAKE FACTORY — app.js  (v2)
   Cart · Login/Register · Live Search · All UI
   ===================================================== */
(function () {
  'use strict';

  /* ── Helpers ── */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);
  const fmt = n => '$' + Number(n).toLocaleString('es-AR');
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  /* ══════════════════════════════════════════════════
     PRODUCT CATALOG  (datos locales para búsqueda)
     ══════════════════════════════════════════════════ */
  const CATALOG = [
    { id: 1, name: 'Avellana Dream',         price: 29900, compare: 59900, cat: 'Plant Based', img: 'images/product_avellana.jpg',    tags: ['avellana','nuez','miel','almendra'] },
    { id: 2, name: 'Cheesecake Pistacchio',  price: 29900, compare: 68900, cat: 'Vegan',       img: 'images/product_cheesecake.jpg',  tags: ['cheesecake','pistacho','crema'] },
    { id: 3, name: 'Torta Chocolate Vegan',  price: 34900, compare: null,  cat: 'Vegan',       img: 'images/product_choco.jpg',       tags: ['chocolate','vegano','cacao'] },
    { id: 4, name: 'Keto Berry Cheesecake',  price: 32900, compare: 54900, cat: 'Keto',        img: 'images/product_keto.jpg',        tags: ['keto','frutilla','frambuesa','sin azucar'] },
    { id: 5, name: 'Tarta Plant Based',      price: 27900, compare: 50900, cat: 'Plant Based', img: 'images/product_plantbased.jpg',  tags: ['tarta','frutas','semillas','raw'] },
    { id: 6, name: 'Brownie Fit Box',        price: 18900, compare: null,  cat: 'Plant Based', img: '',                               tags: ['brownie','chocolate','fit'] },
    { id: 7, name: 'Torta de Zanahoria Fit', price: 24900, compare: 42000, cat: 'Plant Based', img: '',                               tags: ['zanahoria','nuez','naranja'] },
    { id: 8, name: 'Choco Lava Keto',        price: 22900, compare: 38000, cat: 'Keto',        img: '',                               tags: ['keto','chocolate','sin harina'] },
    { id: 9, name: 'Tarta Limón Vegan',      price: 25900, compare: 45000, cat: 'Vegan',       img: '',                               tags: ['limon','citrus','vegano','crema'] },
  ];

  /* ══════════════════════════════════════════════════
     ANNOUNCEMENT BAR — cycling
     ══════════════════════════════════════════════════ */
  (function initAdBar() {
    const msgs = $$('.adbar-msg');
    if (!msgs.length) return;
    let idx = 0;
    setInterval(() => {
      msgs[idx].classList.remove('active');
      idx = (idx + 1) % msgs.length;
      msgs[idx].classList.add('active');
    }, 3800);
  })();

  /* ══════════════════════════════════════════════════
     HEADER — sticky scroll effect
     ══════════════════════════════════════════════════ */
  (function initHeader() {
    const header = $('#header');
    if (!header) return;
    let tick = false;
    window.addEventListener('scroll', () => {
      if (!tick) {
        requestAnimationFrame(() => {
          header.classList.toggle('scrolled', window.scrollY > 40);
          tick = false;
        });
        tick = true;
      }
    });
  })();

  /* ══════════════════════════════════════════════════
     MOBILE MENU
     ══════════════════════════════════════════════════ */
  (function initMobileMenu() {
    const btn      = $('#hamburgerBtn');
    const menu     = $('#mobileMenu');
    const overlay  = $('#mobileOverlay');
    const close    = $('#mobileMenuClose');
    if (!btn) return;
    const open  = () => { menu.classList.add('open'); overlay.classList.add('open'); document.body.style.overflow = 'hidden'; };
    const shut  = () => { menu.classList.remove('open'); overlay.classList.remove('open'); document.body.style.overflow = ''; };
    on(btn, 'click', open);
    on(close, 'click', shut);
    on(overlay, 'click', shut);
    $$('.mobile-nav-link').forEach(l => on(l, 'click', shut));
    document.addEventListener('keydown', e => e.key === 'Escape' && shut());
  })();

  /* ══════════════════════════════════════════════════
     SEARCH — live results with keyboard nav
     ══════════════════════════════════════════════════ */
  (function initSearch() {
    const searchBtn  = $('#searchBtn');
    const bar        = $('#searchBar');
    const input      = $('#searchInput');
    const closeBtn   = $('#searchClose');
    const results    = $('#searchResults');
    if (!searchBtn || !bar) return;

    let activeIdx = -1;
    let currentMatches = [];

    function openSearch() {
      bar.classList.add('open');
      setTimeout(() => input && input.focus(), 80);
    }
    function closeSearch() {
      bar.classList.remove('open');
      if (results) { results.innerHTML = ''; results.classList.remove('show'); }
      activeIdx = -1;
      currentMatches = [];
    }

    /* highlight matching text */
    function highlight(text, query) {
      if (!query) return text;
      const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      return text.replace(re, '<mark>$1</mark>');
    }

    /* render results */
    function renderResults(query) {
      if (!results) return;
      const q = query.trim().toLowerCase();
      if (!q) { results.innerHTML = ''; results.classList.remove('show'); return; }

      const matches = CATALOG.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.cat.toLowerCase().includes(q)  ||
        p.tags.some(t => t.includes(q))
      );
      currentMatches = matches;
      activeIdx = -1;

      if (!matches.length) {
        results.innerHTML = `<div class="search-no-results">No encontramos productos para "<strong>${query}</strong>"</div>`;
        results.classList.add('show');
        return;
      }

      // Group by category
      const groups = {};
      matches.forEach(p => {
        if (!groups[p.cat]) groups[p.cat] = [];
        groups[p.cat].push(p);
      });

      let html = '';
      Object.entries(groups).forEach(([cat, prods]) => {
        html += `<div class="search-category-header">${cat}</div>`;
        prods.slice(0, 4).forEach((p, i) => {
          const img = p.img
            ? `<img src="${p.img}" alt="${p.name}" class="search-result-thumb" onerror="this.src='';this.style.display='none'">`
            : `<div class="search-result-thumb" style="display:flex;align-items:center;justify-content:center;font-size:24px">🎂</div>`;
          html += `
            <a class="search-result-item" href="#productos" data-id="${p.id}" role="option">
              ${img}
              <div class="search-result-info">
                <div class="search-result-name">${highlight(p.name, query)}</div>
                <div class="search-result-cat">${p.cat}</div>
              </div>
              <div class="search-result-price">${fmt(p.price)}</div>
            </a>`;
        });
      });
      html += `<div class="search-view-all" id="searchViewAll">
        <svg width="14" height="14" viewBox="0 0 512 512" fill="currentColor"><path d="M389.68,359.13A204,204,0,0,0,435.2,230.4c0-113.11-91.69-204.8-204.8-204.8S25.6,117.29,25.6,230.4s91.69,204.8,204.8,204.8a204.13,204.13,0,0,0,142-57.19L486.69,492.34l18.1-18.1ZM230.4,409.6A179.2,179.2,0,1,1,409.6,230.4,179.2,179.2,0,0,1,230.4,409.6Z"/></svg>
        Ver todos los resultados para "${query}"
      </div>`;

      results.innerHTML = html;
      results.classList.add('show');
    }

    /* keyboard navigation */
    function moveActive(dir) {
      const items = $$('.search-result-item', results);
      if (!items.length) return;
      items.forEach(i => i.classList.remove('active'));
      activeIdx = (activeIdx + dir + items.length) % items.length;
      items[activeIdx]?.classList.add('active');
      items[activeIdx]?.scrollIntoView({ block: 'nearest' });
    }

    on(searchBtn, 'click', openSearch);
    on(closeBtn, 'click', closeSearch);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeSearch(); return; }
      if (!bar.classList.contains('open')) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); moveActive(1); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); moveActive(-1); }
      if (e.key === 'Enter') {
        const active = $('.search-result-item.active', results);
        if (active) { active.click(); closeSearch(); }
      }
    });

    // debounce input
    let debounceTimer;
    on(input, 'input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => renderResults(input.value), 160);
    });

    // click result
    on(results, 'click', e => {
      const item = e.target.closest('.search-result-item');
      if (item) {
        const prod = CATALOG.find(p => p.id == item.dataset.id);
        if (prod) { showToast(`🔍 ${prod.name}`); }
        closeSearch();
      }
      const viewAll = e.target.closest('#searchViewAll');
      if (viewAll) {
        closeSearch();
        document.querySelector('#productos')?.scrollIntoView({ behavior: 'smooth' });
      }
    });

    // close on outside click
    document.addEventListener('click', e => {
      if (bar.classList.contains('open') && !bar.contains(e.target) && e.target !== searchBtn && !searchBtn.contains(e.target)) {
        closeSearch();
      }
    });
  })();

  /* ══════════════════════════════════════════════════
     HERO SLIDER — autoplay, dots, arrows, swipe
     ══════════════════════════════════════════════════ */
  (function initHeroSlider() {
    const slides  = $$('.hero-slide');
    const dots    = $$('.hero-dot');
    const prevBtn = $('#heroPrev');
    const nextBtn = $('#heroNext');
    if (!slides.length) return;

    let current = 0, timer;

    function goTo(idx) {
      slides[current].classList.remove('active');
      dots[current]?.classList.remove('active');
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add('active');
      dots[current]?.classList.add('active');
      // re-trigger text animations
      $$('.hero-eyebrow,.hero-title,.hero-subtitle,.hero-cta', slides[current]).forEach(el => {
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
      });
    }
    const next = () => goTo(current + 1);
    const prev = () => goTo(current - 1);
    const startAuto = () => { clearInterval(timer); timer = setInterval(next, 5200); };

    on(nextBtn, 'click', () => { next(); startAuto(); });
    on(prevBtn, 'click', () => { prev(); startAuto(); });
    dots.forEach((d, i) => on(d, 'click', () => { goTo(i); startAuto(); }));

    // swipe
    let tx = 0;
    const slider = $('.hero-slider');
    on(slider, 'touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    on(slider, 'touchend',   e => {
      const dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 44) { dx < 0 ? next() : prev(); startAuto(); }
    });

    startAuto();
  })();

  /* ══════════════════════════════════════════════════
     VARIANT BUTTONS
     ══════════════════════════════════════════════════ */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.variant-btn');
    if (!btn) return;
    const grp = btn.closest('.variant-options');
    if (!grp) return;
    $$('.variant-btn', grp).forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });

  /* ══════════════════════════════════════════════════
     CART STATE  (localStorage)
     ══════════════════════════════════════════════════ */
  const cart = {
    items: [],

    add(name, price, variant = '') {
      const key = name + variant;
      const ex = this.items.find(i => i.key === key);
      if (ex) { ex.qty++; }
      else { this.items.push({ key, name, price: +price, variant, qty: 1 }); }
      this.save(); this.render(); updateBadge();
    },

    remove(key) {
      this.items = this.items.filter(i => i.key !== key);
      this.save(); this.render(); updateBadge();
    },

    changeQty(key, delta) {
      const it = this.items.find(i => i.key === key);
      if (!it) return;
      it.qty = Math.max(0, it.qty + delta);
      if (it.qty === 0) this.remove(key);
      else { this.save(); this.render(); updateBadge(); }
    },

    total()  { return this.items.reduce((s, i) => s + i.price * i.qty, 0); },
    count()  { return this.items.reduce((s, i) => s + i.qty, 0); },

    save()   { try { localStorage.setItem('fitcake_cart_v2', JSON.stringify(this.items)); } catch (_) {} },
    load()   {
      try {
        const d = localStorage.getItem('fitcake_cart_v2');
        if (d) this.items = JSON.parse(d);
      } catch (_) {}
    },

    render() {
      const empty   = $('#cartEmpty');
      const list    = $('#cartItemsList');
      const footer  = $('#cartFooter');
      const total   = $('#cartSubtotal');
      if (!list) return;

      if (!this.items.length) {
        if (empty)  empty.style.display  = '';
        if (footer) footer.style.display = 'none';
        list.innerHTML = '';
        return;
      }
      if (empty)  empty.style.display  = 'none';
      if (footer) footer.style.display = '';
      if (total)  total.textContent    = fmt(this.total());

      list.innerHTML = this.items.map(it => {
        const img = CATALOG.find(p => it.name.startsWith(p.name))?.img || '';
        const thumb = img
          ? `<img src="${img}" alt="${it.name}" style="width:64px;height:64px;object-fit:cover;border-radius:8px;flex-shrink:0;" onerror="this.style.display='none'">`
          : `<div class="cart-item-img">🎂</div>`;
        return `
          <div class="cart-item" data-key="${it.key}">
            ${thumb}
            <div class="cart-item-info" style="flex:1;min-width:0">
              <div class="cart-item-name">${it.name}</div>
              ${it.variant ? `<div style="font-size:11px;color:var(--fg-muted);margin-top:2px">${it.variant}</div>` : ''}
              <div style="display:flex;align-items:center;gap:10px;margin-top:6px">
                <div class="cart-qty-controls">
                  <button class="cart-qty-btn cart-minus" data-key="${it.key}" aria-label="Restar">−</button>
                  <span class="cart-qty-num">${it.qty}</span>
                  <button class="cart-qty-btn cart-plus" data-key="${it.key}" aria-label="Sumar">+</button>
                </div>
                <span class="cart-item-price">${fmt(it.price * it.qty)}</span>
              </div>
            </div>
            <button class="cart-item-del" data-key="${it.key}" aria-label="Eliminar">✕</button>
          </div>`;
      }).join('');

      // bind qty & remove
      $$('.cart-minus', list).forEach(b => on(b, 'click', () => cart.changeQty(b.dataset.key, -1)));
      $$('.cart-plus',  list).forEach(b => on(b, 'click', () => cart.changeQty(b.dataset.key, +1)));
      $$('.cart-item-del', list).forEach(b => on(b, 'click', () => {
        const row = b.closest('.cart-item');
        row.style.opacity = '0';
        row.style.transform = 'translateX(30px)';
        row.style.transition = 'all .25s';
        setTimeout(() => cart.remove(b.dataset.key), 250);
      }));

      // save for checkout page
      localStorage.setItem('fitcake_checkout_data', JSON.stringify(this.items));
    }
  };

  function updateBadge() {
    const badge = $('#cartBadge');
    if (!badge) return;
    const n = cart.count();
    badge.textContent = n;
    badge.classList.toggle('show', n > 0);
  }

  cart.load(); cart.render(); updateBadge();

  /* CSS for qty controls (injected) */
  const qtyStyle = document.createElement('style');
  qtyStyle.textContent = `
    .cart-qty-controls{display:flex;align-items:center;gap:6px;background:var(--bg-3);border:1px solid var(--border);border-radius:8px;padding:2px 6px}
    .cart-qty-btn{width:22px;height:22px;border-radius:5px;color:var(--fg-muted);font-size:16px;line-height:1;display:flex;align-items:center;justify-content:center;transition:.2s}
    .cart-qty-btn:hover{background:var(--border);color:var(--fg)}
    .cart-qty-num{font-size:14px;font-weight:600;min-width:20px;text-align:center}
    .cart-item-del{color:var(--fg-dim);font-size:14px;padding:4px;border-radius:4px;transition:.2s;flex-shrink:0;align-self:flex-start}
    .cart-item-del:hover{color:var(--danger);background:rgba(221,119,116,.1)}
  `;
  document.head.appendChild(qtyStyle);

  /* ── ADD TO CART ── */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.add-to-cart-btn');
    if (!btn) return;
    const { product, price } = btn.dataset;
    const card = btn.closest('.product-card');
    let variant = '';
    if (card) {
      const av = $('.variant-btn.active', card);
      if (av) variant = ` (${av.textContent.trim()})`;
    }
    cart.add(product, price, variant);
    showToast(`🛒 ${product} agregado`);
    document.dispatchEvent(new CustomEvent('productAdded'));

    const orig = btn.textContent;
    btn.textContent = '¡Listo! 🎉';
    btn.disabled = true;
    setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 1600);
  });

  /* ══════════════════════════════════════════════════
     CART DRAWER
     ══════════════════════════════════════════════════ */
  (function initCartDrawer() {
    const drawer   = $('#cartDrawer');
    const overlay  = $('#cartOverlay');
    const openBtn  = $('#cartBtn');
    const closeBtn = $('#cartClose');
    const contBtn  = $('#cartContinueShopping');
    const contLink = $('#cartContinue');
    if (!drawer) return;

    const open  = () => { drawer.classList.add('open'); overlay.classList.add('open'); document.body.style.overflow = 'hidden'; };
    const shut  = () => { drawer.classList.remove('open'); overlay.classList.remove('open'); document.body.style.overflow = ''; };

    on(openBtn,  'click', open);
    on(closeBtn, 'click', shut);
    on(overlay,  'click', shut);
    on(contBtn,  'click', shut);
    on(contLink, 'click', shut);
    document.addEventListener('keydown', e => e.key === 'Escape' && drawer.classList.contains('open') && shut());
    document.addEventListener('productAdded', open);
  })();

  /* ══════════════════════════════════════════════════
     LOGIN / REGISTER DRAWER
     ══════════════════════════════════════════════════ */
  (function initLoginDrawer() {
    const drawer   = $('#loginDrawer');
    const overlay  = $('#loginOverlay');
    const openBtn  = $('#loginBtn');
    const closeBtn = $('#loginClose');
    if (!drawer) return;

    /* open / close */
    function openLogin() {
      // Check if already logged in
      const user = getUser();
      if (user) showUserPanel(user);
      else       showLoginPanel();
      drawer.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeLogin() {
      drawer.classList.remove('open');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
    on(openBtn,  'click', openLogin);
    on(closeBtn, 'click', closeLogin);
    on(overlay,  'click', closeLogin);
    document.addEventListener('keydown', e => e.key === 'Escape' && drawer.classList.contains('open') && closeLogin());

    /* Tab switching */
    $$('.login-tab').forEach(tab => {
      on(tab, 'click', () => {
        $$('.login-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.tab;
        $('#panelLogin').style.display    = target === 'login'    ? '' : 'none';
        $('#panelRegister').style.display = target === 'register' ? '' : 'none';
      });
    });

    /* ── user state ── */
    function getUser() {
      try { return JSON.parse(localStorage.getItem('fitcake_user')); } catch(_) { return null; }
    }
    function setUser(u) {
      localStorage.setItem('fitcake_user', JSON.stringify(u));
      updateLoginIcon(u);
    }
    function clearUser() {
      localStorage.removeItem('fitcake_user');
      updateLoginIcon(null);
    }
    function updateLoginIcon(u) {
      const btn = $('#loginBtn');
      if (!btn) return;
      btn.classList.toggle('logged-in', !!u);
      btn.setAttribute('aria-label', u ? `Mi cuenta (${u.name})` : 'Mi cuenta');
    }

    /* ── panel helpers ── */
    function showLoginPanel() {
      $('#panelLogin').style.display    = '';
      $('#panelRegister').style.display = 'none';
      $('#panelUser').style.display     = 'none';
      $('#loginDrawerTitle').textContent = 'Mi cuenta';
      // reset tabs
      $$('.login-tab').forEach((t, i) => t.classList.toggle('active', i === 0));
      $('#loginTabs' /* wrapper */)?.classList.remove('hidden');
    }
    function showUserPanel(u) {
      $('#panelLogin').style.display    = 'none';
      $('#panelRegister').style.display = 'none';
      $('#panelUser').style.display     = '';
      $('#loginDrawerTitle').textContent = 'Mi cuenta';
      const greet = $('#userGreeting');
      if (greet) greet.textContent = `Hola, ${u.name} 👋`;
      $$('.login-tab').forEach(t => t.classList.remove('active'));
    }

    // Init icon state on load
    updateLoginIcon(getUser());
    // If already on page with user, reflect
    const existingUser = getUser();
    if (existingUser) updateLoginIcon(existingUser);

    /* ── Password visibility toggle ── */
    on($('#lPassToggle'), 'click', () => {
      const inp = $('#lPass');
      if (!inp) return;
      const show = inp.type === 'text';
      inp.type = show ? 'password' : 'text';
      const icon = $('#eyeIcon');
      if (icon) icon.style.opacity = show ? '1' : '0.5';
    });

    /* ── Forgot password flow ── */
    on($('#forgotLink'), 'click', e => {
      e.preventDefault();
      $('#loginForm').style.display  = 'none';
      $('#forgotPanel').style.display = '';
      $('#loginDrawerTitle').textContent = 'Restablecer contraseña';
    });
    on($('#backToLogin'), 'click', () => {
      $('#loginForm').style.display   = '';
      $('#forgotPanel').style.display = 'none';
      $('#loginDrawerTitle').textContent = 'Mi cuenta';
    });
    on($('#btnResetPass'), 'click', () => {
      const em = $('#lForgotEmail').value.trim();
      if (!isEmail(em)) { showToast('Ingresá un e-mail válido'); return; }
      $('#resetOk').style.display = '';
      setTimeout(() => { $('#resetOk').style.display = 'none'; }, 5000);
    });

    /* ── Password strength ── */
    on($('#rPass'), 'input', function() {
      const val = this.value;
      const bar = $('#strengthBar');
      const lbl = $('#strengthLabel');
      if (!bar) return;
      let score = 0;
      if (val.length >= 8) score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^a-zA-Z0-9]/.test(val)) score++;
      const pct   = score * 25;
      const data  = [
        { color: 'var(--danger)',  label: 'Muy débil',  text: '#dd7774' },
        { color: '#dc8f38',        label: 'Débil',      text: '#dc8f38' },
        { color: '#e6c94a',        label: 'Regular',    text: '#e6c94a' },
        { color: 'var(--success)', label: 'Fuerte',     text: '#4bb98c' },
        { color: 'var(--success)', label: '¡Excelente!',text: '#4bb98c' },
      ];
      bar.style.width      = pct + '%';
      bar.style.background = data[score].color;
      lbl.textContent      = val ? data[score].label : '';
      lbl.style.color      = data[score].text;
    });

    /* ── LOGIN FORM ── */
    on($('#loginForm'), 'submit', e => {
      e.preventDefault();
      const email = $('#lEmail')?.value.trim();
      const pass  = $('#lPass')?.value;
      let valid   = true;

      // Validate
      const emailErr = $('#lEmailErr');
      const passErr  = $('#lPassErr');
      if (emailErr) emailErr.textContent = '';
      if (passErr)  passErr.textContent  = '';

      if (!isEmail(email)) {
        if (emailErr) emailErr.textContent = 'Ingresá un e-mail válido';
        valid = false;
      }
      if (!pass || pass.length < 6) {
        if (passErr) passErr.textContent = 'Mínimo 6 caracteres';
        valid = false;
      }
      if (!valid) return;

      const btn = $('#btnLogin');
      btn.textContent = 'Iniciando sesión...';
      btn.disabled = true;

      // Simulate auth
      setTimeout(() => {
        const user = { name: email.split('@')[0], email };
        setUser(user);
        showUserPanel(user);
        showToast(`✅ ¡Bienvenido, ${user.name}!`);
        btn.textContent = 'Iniciar sesión';
        btn.disabled = false;
      }, 900);
    });

    /* ── REGISTER FORM ── */
    on($('#registerForm'), 'submit', e => {
      e.preventDefault();
      const name  = $('#rName')?.value.trim();
      const email = $('#rEmail')?.value.trim();
      const pass  = $('#rPass')?.value;
      const terms = $('#rTerms')?.checked;
      let valid   = true;

      const nameErr  = $('#rNameErr');
      const emailErr = $('#rEmailErr');
      const passErr  = $('#rPassErr');
      [nameErr, emailErr, passErr].forEach(el => el && (el.textContent = ''));

      if (!name) { if (nameErr) nameErr.textContent = 'Ingresá tu nombre'; valid = false; }
      if (!isEmail(email)) { if (emailErr) emailErr.textContent = 'E-mail inválido'; valid = false; }
      if (!pass || pass.length < 8) { if (passErr) passErr.textContent = 'Mínimo 8 caracteres'; valid = false; }
      if (!terms) { showToast('Debés aceptar los términos y condiciones'); valid = false; }
      if (!valid) return;

      const btn = $('#btnRegister');
      btn.textContent = 'Creando cuenta...';
      btn.disabled = true;
      setTimeout(() => {
        const user = { name, email };
        setUser(user);
        showUserPanel(user);
        showToast(`🎉 ¡Cuenta creada! Bienvenido, ${name}!`);
        btn.textContent = 'Crear cuenta';
        btn.disabled = false;
      }, 1000);
    });

    /* ── LOGOUT ── */
    on($('#btnLogout'), 'click', () => {
      clearUser();
      showLoginPanel();
      showToast('Sesión cerrada');
    });
  })();

  /* ══════════════════════════════════════════════════
     TOAST
     ══════════════════════════════════════════════════ */
  function showToast(msg) {
    const toast = $('#toast');
    const lbl   = $('#toastMsg');
    if (!toast) return;
    if (lbl) lbl.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  /* ══════════════════════════════════════════════════
     CONTACT FORM
     ══════════════════════════════════════════════════ */
  (function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;
    on(form, 'submit', e => {
      e.preventDefault();
      const n = $('#contactName')?.value.trim();
      const m = $('#contactEmail')?.value.trim();
      const t = $('#contactMsg')?.value.trim();
      if (!n || !m || !t) { showToast('Por favor completá todos los campos'); return; }
      if (!isEmail(m))    { showToast('E-mail inválido'); return; }
      const sb = form.querySelector('[type=submit]');
      sb.textContent = 'Enviando...'; sb.disabled = true;
      setTimeout(() => {
        sb.textContent = 'Enviar mensaje'; sb.disabled = false;
        form.reset();
        const ok = $('#formSuccess');
        if (ok) { ok.style.display = ''; setTimeout(() => ok.style.display = 'none', 6000); }
      }, 1100);
    });
  })();

  /* ══════════════════════════════════════════════════
     COOKIE BANNER
     ══════════════════════════════════════════════════ */
  (function initCookies() {
    const banner = $('#cookieBanner');
    const btn    = $('#cookieAccept');
    if (!banner) return;
    try { if (!localStorage.getItem('fitcake_cookies')) setTimeout(() => banner.classList.add('show'), 1800); }
    catch (_) { setTimeout(() => banner.classList.add('show'), 1800); }
    on(btn, 'click', () => {
      banner.classList.remove('show');
      try { localStorage.setItem('fitcake_cookies', '1'); } catch (_) {}
    });
  })();

  /* ══════════════════════════════════════════════════
     SMOOTH SCROLL
     ══════════════════════════════════════════════════ */
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' });
  });

  /* ══════════════════════════════════════════════════
     SCROLL ANIMATIONS (IntersectionObserver)
     ══════════════════════════════════════════════════ */
  (function initAnimations() {
    const els = $$('[data-transition]');
    if (!els.length || !window.IntersectionObserver) return;
    els.forEach(el => {
      el.style.cssText += 'opacity:0;transform:translateY(28px);transition:opacity .55s ease,transform .55s ease';
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const siblings = $$('[data-transition]', entry.target.parentElement);
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => {
          entry.target.style.opacity   = '1';
          entry.target.style.transform = 'translateY(0)';
        }, idx * 75);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    els.forEach(el => io.observe(el));
  })();

  /* ══════════════════════════════════════════════════
     ACTIVE NAV on scroll
     ══════════════════════════════════════════════════ */
  (function initActiveNav() {
    const sections = $$('section[id]');
    const links    = $$('.nav-link');
    if (!sections.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting)
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${en.target.id}`));
      });
    }, { threshold: 0.35 });
    sections.forEach(s => io.observe(s));
  })();

})();
