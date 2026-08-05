/* =====================================================
   THE FIT CAKE FACTORY — checkout.js
   Checkout page: steps, cart summary, form logic
   ===================================================== */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const on = (el, ev, fn) => el && el.addEventListener(ev, fn);
  const fmt = n => '$' + Number(n).toLocaleString('es-AR');
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  /* ═══════════════════════════════════════
     LOAD CART from localStorage
     ═══════════════════════════════════════ */
  let cartItems = [];
  let shippingCost = 0;
  let discountAmount = 0;

  function loadCart() {
    try {
      cartItems = JSON.parse(localStorage.getItem('fitcake_checkout_data') || '[]');
    } catch (_) { cartItems = []; }
    renderSummary();
  }

  /* ═══════════════════════════════════════
     ORDER SUMMARY
     ═══════════════════════════════════════ */
  function renderSummary() {
    const container = $('#summaryItems');
    if (!container) return;

    if (!cartItems.length) {
      container.innerHTML = '<div style="padding:24px;text-align:center;color:var(--fg-muted);font-size:14px">Tu carrito está vacío.<br><a href="index.html" style="color:var(--accent-warm)">Volver a la tienda →</a></div>';
    } else {
      container.innerHTML = cartItems.map(it => {
        const thumb = it.img
          ? `<img src="${it.img}" alt="${it.name}" style="width:60px;height:60px;border-radius:8px;object-fit:cover" onerror="this.style.display='none'">`
          : `<div class="ck-item-thumb" style="font-size:26px">🎂</div>`;
        const compareHtml = it.compare ? `<span class="ck-item-compare">${fmt(it.compare)}</span>` : '';
        return `
          <div class="ck-summary-item">
            <div class="ck-item-img-wrap">
              ${thumb}
              <span class="ck-item-qty-badge">${it.qty}</span>
            </div>
            <div class="ck-item-info">
              <div class="ck-item-name">${it.name}</div>
              ${it.variant ? `<div class="ck-item-variant">${it.variant}</div>` : ''}
            </div>
            <div style="text-align:right">
              ${compareHtml}
              <div class="ck-item-price">${fmt(it.price * it.qty)}</div>
            </div>
          </div>`;
      }).join('');
    }
    updateTotals();
  }

  function updateTotals() {
    const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
    const total    = subtotal + shippingCost - discountAmount;

    const elSub  = $('#summarySubtotal');
    const elShip = $('#summaryShipping');
    const elDisc = $('#summaryDiscount');
    const elTot  = $('#summaryTotal');
    const shipRow = $('#shippingRow');
    const discRow = $('#discountRow');

    if (elSub) elSub.textContent = fmt(subtotal);
    if (elTot) elTot.textContent = fmt(Math.max(0, total));

    if (shippingCost > 0) {
      if (shipRow) shipRow.style.display = '';
      if (elShip) elShip.textContent = fmt(shippingCost);
    } else {
      if (shipRow) shipRow.style.display = 'none';
    }

    if (discountAmount > 0) {
      if (discRow) discRow.style.display = '';
      if (elDisc) elDisc.textContent = `-${fmt(discountAmount)}`;
    } else {
      if (discRow) discRow.style.display = 'none';
    }
  }

  /* ═══════════════════════════════════════
     STEPS NAVIGATION
     ═══════════════════════════════════════ */
  const panels   = { entrega: $('#panelEntrega'), pago: $('#panelPago'), confirm: $('#panelConfirm') };
  const steps    = { entrega: $('#stepEntrega'),  pago: $('#stepPago') };
  const stepLine = document.querySelector('.ck-step-line:last-of-type');

  function showStep(step) {
    // hide all
    Object.values(panels).forEach(p => p && (p.style.display = 'none'));
    // deactivate steps
    Object.values(steps).forEach(s => s && s.classList.remove('active', 'done'));

    if (step === 'entrega') {
      panels.entrega.style.display = '';
      steps.entrega.classList.add('active');
    } else if (step === 'pago') {
      panels.pago.style.display = '';
      steps.entrega.classList.add('done');
      steps.pago.classList.add('active');
      if (stepLine) stepLine.classList.add('done');
    } else if (step === 'confirm') {
      panels.confirm.style.display = '';
      steps.entrega.classList.add('done');
      steps.pago.classList.add('done');
      if (stepLine) stepLine.classList.add('done');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ═══════════════════════════════════════
     STEP 1 — ENTREGA
     ═══════════════════════════════════════ */
  (function initEntrega() {
    const zipInput   = $('#ckZip');
    const zipSpinner = $('#zipSpinner');
    const shipOpts   = $('#shippingOptions');
    const shipCost   = $('#shippingCost');
    let zipTimer;

    // show shipping options when ZIP entered
    on(zipInput, 'input', function () {
      const val = this.value.replace(/\D/g, '').slice(0, 8);
      this.value = val;
      clearTimeout(zipTimer);
      if (val.length >= 4) {
        if (shipOpts) shipOpts.style.display = 'none';
        if (zipSpinner) zipSpinner.style.display = 'flex';
        zipTimer = setTimeout(() => {
          if (zipSpinner) zipSpinner.style.display = 'none';
          if (shipOpts)   shipOpts.style.display   = '';
          // calculate shipping mock
          const free = cartItems.reduce((s, i) => s + i.price * i.qty, 0) >= 250000;
          if (shipCost) shipCost.textContent = free ? 'GRATIS 🎉' : '$2.990';
          shippingCost = free ? 0 : 2990;
          updateTotals();
        }, 900);
      } else {
        if (zipSpinner) zipSpinner.style.display = 'none';
        if (shipOpts)   shipOpts.style.display   = 'none';
        shippingCost = 0;
        updateTotals();
      }
    });

    // shipping radio change
    $$('input[name="shipping"]').forEach(radio => {
      on(radio, 'change', function() {
        shippingCost = this.value === 'sameday' ? 3500 : (cartItems.reduce((s,i)=>s+i.price*i.qty,0) >= 250000 ? 0 : 2990);
        updateTotals();
      });
    });

    // Continue button
    on($('#btnContinuar'), 'click', () => {
      const email = $('#ckEmail')?.value.trim();
      const zip   = $('#ckZip')?.value.trim();

      if (!isEmail(email)) {
        showFieldError('#ckEmail', 'Ingresá un e-mail válido');
        return;
      }
      if (zip.length < 4) {
        showFieldError('#ckZip', 'Ingresá tu código postal');
        return;
      }
      showStep('pago');
    });
  })();

  function showFieldError(sel, msg) {
    const inp = $(sel);
    if (!inp) return;
    inp.style.borderColor = 'var(--danger)';
    inp.focus();
    let err = inp.parentElement.querySelector('.field-err-msg');
    if (!err) {
      err = document.createElement('span');
      err.className = 'field-err-msg';
      err.style.cssText = 'font-size:11px;color:var(--danger);display:block;margin-top:4px;padding-left:16px';
      inp.parentElement.appendChild(err);
    }
    err.textContent = msg;
    inp.addEventListener('input', () => {
      inp.style.borderColor = '';
      if (err) err.textContent = '';
    }, { once: true });
  }

  /* ═══════════════════════════════════════
     STEP 2 — PAGO
     ═══════════════════════════════════════ */
  (function initPago() {
    // Card number formatting
    const cardNum = $('#ckCardNumber');
    on(cardNum, 'input', function() {
      let v = this.value.replace(/\D/g, '').slice(0, 16);
      this.value = v.replace(/(.{4})/g, '$1 ').trim();
    });

    // Expiry formatting
    const exp = $('#ckCardExpiry');
    on(exp, 'input', function() {
      let v = this.value.replace(/\D/g, '').slice(0, 4);
      if (v.length >= 3) v = v.slice(0,2) + ' / ' + v.slice(2);
      this.value = v;
    });

    // CVV
    const cvv = $('#ckCardCvv');
    on(cvv, 'input', function() {
      this.value = this.value.replace(/\D/g, '').slice(0, 4);
    });

    // Payment method toggle — show/hide card form
    $$('input[name="payment"]').forEach(radio => {
      on(radio, 'change', function() {
        const cardForm = $('#cardForm');
        if (cardForm) cardForm.style.display = this.value === 'card' ? '' : 'none';
      });
    });

    // Back
    on($('#btnBackToEntrega'), 'click', () => showStep('entrega'));

    // Pay
    on($('#btnPagar'), 'click', () => {
      const method = $('input[name="payment"]:checked')?.value;

      if (method === 'card') {
        const num  = $('#ckCardNumber')?.value.replace(/\s/g,'');
        const name = $('#ckCardName')?.value.trim();
        const exp  = $('#ckCardExpiry')?.value;
        const cv   = $('#ckCardCvv')?.value;
        if (num.length < 16) { showFieldError('#ckCardNumber', 'Número de tarjeta inválido'); return; }
        if (!name)            { showFieldError('#ckCardName', 'Ingresá el nombre del titular'); return; }
        if (exp.length < 7)   { showFieldError('#ckCardExpiry', 'Vencimiento inválido'); return; }
        if (cv.length < 3)    { showFieldError('#ckCardCvv', 'CVV inválido'); return; }
      }

      const btn = $('#btnPagar');
      btn.textContent = 'Procesando pago... ⏳';
      btn.disabled = true;
      setTimeout(() => {
        // Generate order number
        const ord = '#FCF-' + String(Math.floor(Math.random() * 9000) + 1000);
        const el  = $('#orderNumber');
        if (el) el.textContent = ord;
        // Clear cart
        localStorage.removeItem('fitcake_cart_v2');
        localStorage.removeItem('fitcake_checkout_data');
        showStep('confirm');
        btn.textContent = 'CONFIRMAR PEDIDO';
        btn.disabled = false;
      }, 1800);
    });
  })();

  /* ═══════════════════════════════════════
     COUPON CODE
     ═══════════════════════════════════════ */
  const COUPONS = { 'FIT10': 0.10, 'BIENVENIDO': 0.15, 'KETO20': 0.20 };
  on($('#couponBtn'), 'click', () => {
    const code = $('#couponInput')?.value.trim().toUpperCase();
    const ok   = $('#couponOk');
    const wrap = $('#couponWrap');
    if (!code) return;
    const disc = COUPONS[code];
    if (disc) {
      const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
      discountAmount = Math.round(subtotal * disc);
      updateTotals();
      if (ok)   { ok.textContent = `✅ ${disc*100}% de descuento aplicado`; ok.style.display = ''; }
      if (wrap) wrap.style.display = 'none';
    } else {
      const inp = $('#couponInput');
      if (inp) { inp.style.borderColor = 'var(--danger)'; setTimeout(() => inp.style.borderColor = '', 2000); }
      showToast('❌ Cupón inválido o expirado');
    }
  });

  on($('#couponInput'), 'keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#couponBtn')?.click(); } });

  /* ═══════════════════════════════════════
     TOAST
     ═══════════════════════════════════════ */
  function showToast(msg) {
    let toast = $('#ck-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'ck-toast';
      toast.style.cssText = `position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(20px);background:#222;border:1px solid var(--accent,#904c1b);border-radius:12px;padding:12px 24px;font-size:14px;font-weight:500;color:#fff;z-index:9999;opacity:0;transition:opacity .3s,transform .3s;pointer-events:none;white-space:nowrap;font-family:Inter,sans-serif`;
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
    }, 3000);
  }

  // CSS vars reference
  document.documentElement.style.setProperty('--accent', '#904c1b');
  document.documentElement.style.setProperty('--accent-warm', '#fa8232');
  document.documentElement.style.setProperty('--success', '#4bb98c');
  document.documentElement.style.setProperty('--danger', '#dd7774');
  document.documentElement.style.setProperty('--fg-muted', '#a1a1a1');
  document.documentElement.style.setProperty('--fg-dim', '#555');
  document.documentElement.style.setProperty('--border', '#2e2e2e');
  document.documentElement.style.setProperty('--border-2', '#3e291a');
  document.documentElement.style.setProperty('--bg', '#111');
  document.documentElement.style.setProperty('--bg-2', '#1a1a1a');
  document.documentElement.style.setProperty('--bg-3', '#222');
  document.documentElement.style.setProperty('--adbar-bg', '#3e291a');

  /* ── init ── */
  loadCart();
  showStep('entrega');

})();
