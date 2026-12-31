(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const arabic = document.documentElement.lang === 'ar';
  const label = (en, ar) => arabic ? ar : en;
  const header = $('[data-site-header]');
  const menu = $('[data-nav-toggle]');
  if (menu && header) {
    const open = on => {
      header.classList.toggle('is-open',on);
      menu.setAttribute('aria-expanded', String(on));
      if (on) header.querySelector('nav a').focus();
    };
    menu.addEventListener('click', () => open(!header.classList.contains('is-open')));
    document.addEventListener('click', e => {
      if (!header.contains(e.target) || e.target.closest('a')) open(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && header.classList.contains('is-open')) {
        open(false);
        menu.focus();
      }
    });
    header.addEventListener('focusout',e => {
      if (e.relatedTarget && !header.contains(e.relatedTarget)) open(false);
    });
    window.addEventListener('resize', () => { if (innerWidth>760) open(false); });
  }

  const amount = $('#amount');
  if (amount) {
    const result = $('#result');
    const cartons = [...document.querySelectorAll('.pack')];
    const buttons = [...document.querySelectorAll('[data-step]')];
    const count = n => n.toLocaleString(arabic ? 'ar-KW-u-nu-arab' : 'en-US');
    function render(check) {
      const n = amount.valueAsNumber;
      const good = Number.isInteger(n) && n >= 0 && n <= 12;
      buttons.forEach(b => {
        const blocked = good && (Number(b.dataset.step)<0 ? n === 0 : n === 12);
        b.disabled = false;
        b.setAttribute('aria-disabled', String(blocked));
      });
      amount.setAttribute('aria-invalid', String(!good));
      result.classList.toggle('active', check);
      if (!good) {
        result.textContent = label('Enter a whole number from 0 to 12.', 'أدخل عددًا صحيحًا من ٠ إلى ١٢.');
        return;
      }
      cartons.forEach((box,i) => box.classList.toggle('lifted', i>=n));
      const q = count(n);
      if (!check) {
        result.textContent = label('Example order #0042 · 12 → '+q+' cartons','مثال للطلب ٠٠٤٢ · من ١٢ إلى '+q);
      } else if (n === 0) {
        result.textContent = label('Hold all 12 cartons. Confirm the customer meant to cancel before changing the shipment.', 'أوقف تجهيز الكمية كاملة. تأكّد من طلب الإلغاء قبل تعديل الشحنة.');
      } else if (n === 12) {
        result.textContent = label('Both lists show 12 cartons. No quantity change.', 'تتطابق الكميتان. لا تغيير في عدد الكراتين.');
      } else {
        result.textContent = label('Set aside '+(12-n)+(n===11?' carton.':' cartons.')+' Confirm the new quantity of '+q+' before dispatch.', 'الكمية الزائدة '+count(12-n)+' من أصل ١٢. أكّد الكمية الجديدة ('+q+') قبل الشحن.');
      }
    }
    buttons.forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      const current = Number.isFinite(amount.valueAsNumber) ? Math.round(amount.valueAsNumber) : 10;
      amount.value = Math.max(0,Math.min(12,current + Number(b.dataset.step)));
      render(false);
    }));
    amount.addEventListener('input', () => render(false));
    amount.addEventListener('keydown', e => {if (e.key === 'Enter') render(true);});
    $('.check-now').addEventListener('click', () => render(true));
    render(false);
    if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
      const stage = $('.stage');
      stage.addEventListener('pointermove', e => stage.style.setProperty('--shine', (100*e.clientX/innerWidth)+'%'));
      stage.addEventListener('pointerleave', () => stage.style.removeProperty('--shine'));
    }
  }
  const search = $('#lookup');
  if (search) {
    $('#find-tool').hidden = false;
    const entries = [...document.querySelectorAll('#projects .ha-line')];
    const norm = s => s.toLowerCase().trim().replace(/[\u0640\u064b-\u065f]/g,'').replace(/[أإآ]/g,'ا');
    search.addEventListener('input', () => {
      const value = norm(search.value);
      entries.forEach(e => {e.hidden = !norm(e.textContent+' '+e.getAttribute('href')).includes(value);});
      $('#empty').hidden = entries.some(e => !e.hidden);
    });
  }
})();
