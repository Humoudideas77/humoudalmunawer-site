// Local reading controls. No search text, clipboard contents or form data are collected.
(() => {
  'use strict';
  const page = document.querySelector('main.reader');
  if (!page) return;
  const rtl = document.documentElement.lang === 'ar';
  const say = (en, ar) => rtl ? ar : en;
  const numbers = new Intl.NumberFormat(rtl ? 'ar-KW-u-nu-arab' : 'en');
  const get = (selector, root = page) => root.querySelector(selector);
  const all = (selector, root = page) => Array.from(root.querySelectorAll(selector));
  const flatten = value => value.normalize('NFKD').toLocaleLowerCase()
    .replace(/[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670\u200e\u200f\u2066-\u2069]/gu, '')
    .replace(/[٠-٩۰-۹]/gu, c => String(c.charCodeAt(0) % 16))
    .replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();

  function archive() {
    const controls = get('[data-rd-controls]');
    if (!controls) return;
    const search = get('[data-rd-search]');
    const result = get('[data-rd-result]');
    const tabs = all('[data-rd-filter]');
    const groups = all('[data-rd-group]').map(section => ({
      section,
      count: get('[data-rd-count]', section),
      items: all('[data-rd-kind]', section).map(node => ({
        node, kind: node.dataset.rdKind,
        text: flatten(all('h2,p', node).map(p => p.textContent).join(' '))
      }))
    }));
    let filter = 'all';
    const total = groups.reduce((sum, g) => sum + g.items.length, 0);
    const update = () => {
      const query = flatten(search.value);
      const terms = query ? query.split(' ') : [];
      let count = 0;
      for (const group of groups) {
        let hits = 0;
        for (const item of group.items) {
          const match = (filter === 'all' || item.kind === filter) &&
            terms.every(term => item.text.includes(term));
          item.node.hidden = !match;
          if (match) hits++;
        }
        group.section.hidden = hits === 0;
        group.count.textContent = numbers.format(hits);
        count += hits;
      }
      result.textContent = numbers.format(count) + say(' of ', ' من ') + numbers.format(total);
      get('[data-rd-empty]').hidden = count !== 0;
      for (const tab of tabs) tab.setAttribute('aria-pressed', String(filter === tab.dataset.rdFilter));
    };

    // Name each repeated action after its own article or post.
    const compact = text => text.replace(/\s+/g, ' ').trim();
    const describe = (action, context) => {
      const label = compact(action.textContent);
      if (label && context) action.setAttribute('aria-label', label + ' — ' + context);
    };
    for (const group of groups) {
      for (const {node, kind} of group.items) {
        if (kind !== 'writing') continue;
        const link = get('a', node), heading = get('h2', node);
        if (link && heading && link !== heading) describe(link, compact(heading.textContent));
      }
    }

    // Keep full copies of social posts available, including when scripts are disabled.
    for (const post of all('[data-post-id]')) {
      const body = get('p[lang]', post);
      const link = get('a', post);
      if (!body || !link) continue;
      const source = get('.eyebrow', post);
      const summary = compact(body.textContent);
      const excerpt = summary.length > 58 ? summary.slice(0, 58).replace(/\s+\S*$/, '') + '…' : summary;
      const context = [source && compact(source.textContent), excerpt].filter(Boolean).join(' · ');
      describe(link, context);
      const box = document.createElement('div');
      box.className = 'rd-social-actions';
      post.append(box);
      if (body.textContent.length > 250 || body.textContent.includes('\n')) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'rd-expand';
        button.setAttribute('aria-controls', body.id);
        const setExpanded = open => {
          body.classList.toggle('rd-clamped', !open);
          button.setAttribute('aria-expanded', String(open));
          button.textContent = open ? say('Show less', 'عرض أقل') : say('Read full text', 'اقرأ النص كاملاً');
          describe(button, context);
        };
        setExpanded(false);
        button.addEventListener('click', () => {
          const wasOpen = button.getAttribute('aria-expanded') === 'true';
          setExpanded(!wasOpen);
          if (wasOpen && button.getBoundingClientRect().top < 95) button.scrollIntoView({block:'center'});
        });
        box.append(button);
      }
      box.append(link);
    }
    for (const tab of tabs) {
      tab.addEventListener('click', () => {
        filter = tab.dataset.rdFilter;
        update();
      });
    }
    search.addEventListener('input', update);
    get('[data-rd-reset]').addEventListener('click', () => {
      filter = 'all';
      search.value = '';
      update();
      search.focus();
    });
    controls.hidden = false;
    update();
    window.addEventListener('pageshow', update);
  }

  function reading() {
    const body = get('.rd-prose');
    if (!body) return;
    const outline = get('.rd-outline');
    const narrow = window.matchMedia('(max-width:870px)');
    const setNav = () => { outline.open = !narrow.matches; };
    setNav();
    if (narrow.addEventListener) narrow.addEventListener('change', setNav);
    const links = all('.rd-jump');
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    const bar = get('.rd-progress');
    let last = -1;
    let scheduled = false;
    const refresh = () => {
      scheduled = false;
      let active = -1;
      const top = Math.min(window.innerHeight * 0.3 + 80, 260);
      for (let i = 0; i < sections.length; i++) {
        if (sections[i] && sections[i].getBoundingClientRect().top <= top) active = i;
      }
      const end = page.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      const progress = end > 0 ? Math.min(1, Math.max(0, window.scrollY / end)) : 1;
      if (progress >= 1) active = links.length - 1;
      if (active !== last) {
        if (last >= 0) links[last].removeAttribute('aria-current');
        if (active >= 0) links[active].setAttribute('aria-current', 'location');
        last = active;
      }
      bar.style.transform = 'scaleX(' + progress + ')';
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(refresh);
    };
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule, {passive:true});
    window.addEventListener('pageshow', schedule);
    if (document.fonts) document.fonts.ready.then(schedule);
    outline.addEventListener('toggle', schedule);
    const large = get('[data-rd-size]');
    const change = enabled => {
      page.classList.toggle('rd-enlarged', enabled);
      large.setAttribute('aria-pressed', String(enabled));
      schedule();
    };
    large.hidden = false;
    try { change(localStorage.getItem('ha:reader:large') === '1'); } catch { schedule(); }
    large.addEventListener('click', () => {
      const enabled = large.getAttribute('aria-pressed') !== 'true';
      change(enabled);
      try { localStorage.setItem('ha:reader:large', enabled ? '1' : '0'); } catch {}
    });

    for (const button of all('[data-rd-copy]')) {
      const label = get('span', button);
      const original = label.textContent;
      const task = button.dataset.rdCopy;
      const payload = () => {
        if (task === 'url') return get('link[rel="canonical"]', document).href;
        if (task === 'drill') return get('.drill-card').textContent;
        const mail = get('a[data-analytics-label="workflow-check-button"]');
        return new URL(mail.href).searchParams.get('body') || '';
      };
      button.hidden = false;
      label.setAttribute('aria-live', 'polite');
      let timer, fallback;
      button.addEventListener('click', async () => {
        const value = payload();
        clearTimeout(timer);
        try {
          await navigator.clipboard.writeText(value);
          if (fallback) fallback.remove();
          fallback = null;
          button.dataset.done = 'true';
          label.textContent = say('Copied', 'تم النسخ');
        } catch {
          // The browser can deny clipboard access. Leave a selectable alternative.
          if (!fallback) {
            fallback = document.createElement('textarea');
            fallback.readOnly = true;
            fallback.rows = task === 'url' ? 2 : 8;
            fallback.className = 'rd-fallback';
            fallback.dir = task === 'email' && rtl ? 'rtl' : 'ltr';
            fallback.setAttribute('aria-label', original);
            button.insertAdjacentElement('afterend', fallback);
          }
          fallback.value = value;
          fallback.focus();
          fallback.select();
          label.textContent = say('Select and copy', 'حدّد النص وانسخه');
        }
        timer = setTimeout(() => {
          label.textContent = original;
          delete button.dataset.done;
        }, 2500);
      });
    }
  }
  archive();
  reading();
})();
