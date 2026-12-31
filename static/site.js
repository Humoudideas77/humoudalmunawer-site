(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const arabic = document.documentElement.lang === 'ar';
  const label = (en, ar) => arabic ? ar : en;
  const header = $('[data-site-header]');
  try { if(localStorage.getItem('ha-pause')==='1') document.documentElement.classList.add('is-paused'); } catch {}
  const menu = $('[data-nav-toggle]');
  if (menu && header) {
    header.classList.add('nav-ready');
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
    const copy = $('.dispatch-action .check-now');
    const fallback = $('.dispatch-fallback');
    const feedback = $('.dispatch-feedback');
    const count = n => n.toLocaleString(arabic ? 'ar-KW-u-nu-arab' : 'en-US', {useGrouping:false});
    const arCartons = n => n === 1 ? 'كرتونًا واحدًا' : n === 2 ? 'كرتونين' : count(n) + (n > 2 && n <= 10 ? ' كراتين' : ' كرتونًا');
    const quantity = () => {
      const digits = amount.value.trim().replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) % 16));
      return /^[0-9]+$/.test(digits) ? Number(digits) : NaN;
    };
    const valid = n => Number.isInteger(n) && n >= 0 && n <= 12;
    let revision = 0;
    function instruction(n) {
      if (n === 0) return label(
        'Hold all 12 cartons. Confirm cancellation with the customer before dispatch.',
        'أوقف شحن الكراتين الـ١٢. تأكّد من العميل أنه يريد إلغاء الطلب.'
      );
      if (n === 12) return label(
        'All 12 cartons match the latest order. No quantity change is needed.',
        'طلب العميل ١٢ كرتونًا، وهي الكمية المجهّزة. لا حاجة إلى تعديلها.'
      );
      const extra = 12 - n;
      return label(
        'Set aside ' + extra + (extra === 1 ? ' carton.' : ' cartons.') + ' Confirm the remaining ' + n + ' with the packing team before dispatch.',
        'ضع ' + arCartons(extra) + ' جانبًا. أكّد مع فريق التجهيز شحن ' + arCartons(n) + ' فقط.'
      );
    }
    function render() {
      const n = quantity();
      const good = valid(n);
      revision++;
      feedback.textContent = '';
      fallback.hidden = true;
      fallback.value = '';
      copy.disabled = !good;
      buttons.forEach(b => {
        const blocked = !good || !valid(n + Number(b.dataset.step));
        b.setAttribute('aria-disabled', String(blocked));
      });
      amount.setAttribute('aria-invalid', String(!good));
      cartons.forEach((box, i) => box.classList.toggle('lifted', good && i >= n));
      result.classList.toggle('active', good);
      result.classList.toggle('issue', !good);
      if (good) result.textContent = instruction(n);
      else if (n > 12 && Number.isSafeInteger(n)) {
        const missing = n - 12;
        result.textContent = label(
          'Short by ' + missing + (missing === 1 ? ' carton.' : ' cartons.') + ' Only 12 are packed. Enter 0–12 to try this example.',
          'ينقص الطلب ' + (missing === 1 ? 'كرتون واحد' : missing === 2 ? 'كرتونان' : arCartons(missing)) + '. المتاح ١٢ فقط. أدخل عددًا من ٠ إلى ١٢ لتجربة المثال.'
        );
      } else result.textContent = label('Enter a whole number from 0 to 12.', 'أدخل عددًا صحيحًا من ٠ إلى ١٢.');
    }
    function change(step) {
      const n = quantity();
      if (!valid(n) || !valid(n + step)) return;
      amount.value = count(n + step);
      render();
    }
    buttons.forEach(b => b.addEventListener('click', () => change(Number(b.dataset.step))));
    amount.addEventListener('input', render);
    amount.addEventListener('keydown', e => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        change(e.key === 'ArrowUp' ? 1 : -1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        render();
        if (!copy.disabled) copy.focus();
      }
    });
    $('.dispatch-reset').addEventListener('click', () => {
      amount.value = count(10);
      render();
      amount.focus();
      amount.select();
    });
    copy.addEventListener('click', async () => {
      const n = quantity();
      if (!valid(n)) {render(); return;}
      const message = label('Packing note · 12 cartons packed. ', 'تعليمات التجهيز · الكمية المجهّزة ١٢ كرتونًا. ') + instruction(n);
      const current = ++revision;
      fallback.hidden = true;
      feedback.textContent = '';
      try {
        await navigator.clipboard.writeText(message);
        if (current === revision) feedback.textContent = label('Note copied.', 'نُسخت التعليمات.');
      } catch {
        if (current !== revision) return;
        feedback.textContent = label('Copy the selected note below.', 'انسخ النص المحدّد أدناه.');
        fallback.value = message;
        fallback.hidden = false;
        fallback.focus();
        fallback.select();
      }
    });
    $('.dispatch-entry').hidden = false;
    $('.dispatch-action').hidden = false;
    render();
  }

  // Accept the three numeral sets commonly used on Arabic and English keyboards.
  const digits = s => s.replace(/[٠-٩۰-۹]/gu, c => String(c.charCodeAt(0) % 16));
  const localized = new Intl.NumberFormat(arabic ? 'ar-KW-u-nu-arab' : 'en', {maximumFractionDigits:1});
  const format = v => localized.format(v);
  const calc = $('#time-fields');
  if (calc) {
    const inputs = ['tasks','before','after'].map(key => $('#calc-'+key));
    const sayTime = n => {
      const h = Math.floor(n / 60), m = n % 60;
      return [h && format(h)+label('h',' س'), (m || !h) && format(m)+label('m',' د')].filter(Boolean).join(' ');
    };
    function calculate(){
      const values = inputs.map((el,i)=>{
        const raw=digits(el.value.trim());
        const valid=/^[0-9]+$/.test(raw) && +raw >= (i===2?0:1) && +raw <= (i===0?9999:1440);
        el.setAttribute('aria-invalid',String(!valid));
        return valid?Number(raw):null;
      });
      const bad=values.indexOf(null);
      const [reps,now,after]=values;
      const delta=reps*(now-after), difference=Math.abs(delta);
      const ratio=bad===-1?(now-after)/now:0;
      const partial=Math.min(1,Math.max(0,ratio));
      const readout=$('#time-value');
      $('.arc').style.strokeDashoffset=String(75*(1-partial));
      $('.hand').style.transform='rotate('+(270*partial)+'deg)';
      $('.hand').style.visibility=bad<0?'visible':'hidden';
      $('#time-error').textContent=bad<0?'':[
        label('Use a whole number from 1 to 9,999 tasks.','أدخل عدد مهام صحيحًا من ١ إلى ٩٬٩٩٩.'),
        label('Current time must be 1 to 1,440 whole minutes.','أدخل الوقت الحالي بالدقائق من ١ إلى ١٬٤٤٠ دون كسور.'),
        label('Use 0 to 1,440 whole minutes for AI and review.','أدخل وقت الذكاء الاصطناعي والمراجعة بالدقائق من ٠ إلى ١٬٤٤٠ دون كسور.')
      ][bad];
      if(bad>=0){
        readout.textContent='—';
        $('#time-label').textContent=label('Weekly estimate','التقدير الأسبوعي');
        $('#time-percent').textContent='';
        $('#weekly').textContent='';
        return;
      }
      const saving=delta>0;
      const weekly=label(saving?'Saved per week':delta?'Extra per week':'Weekly change',saving?'التوفير الأسبوعي':delta?'وقت إضافي أسبوعيًا':'التغير الأسبوعي');
      $('#time-label').textContent=weekly;
      const duration=sayTime(difference);
      readout.textContent=duration;
      readout.classList.toggle('long',duration.length>9);
      const pct=format(Math.abs(ratio*100))+label('%','٪');
      $('#time-percent').textContent=delta===0 ? label('Same time','الوقت نفسه') :
        label(pct+(saving?' less time':' more time'), (saving?'وقت أقل بنسبة ':'وقت أكثر بنسبة ')+pct);
      $('#weekly').textContent=label(
        'Weekly total goes from '+sayTime(reps*now)+' to '+sayTime(reps*after)+'. '+
        (saving?'You could save '+duration+' a week.':delta?'This adds '+duration+' a week. Keep the current process.':'There is no time saving.'),
        'المجموع الأسبوعي من '+sayTime(reps*now)+' إلى '+sayTime(reps*after)+'. '+
        (saving?'التوفير المحتمل '+duration+' أسبوعيًا.':delta?'ستحتاج إلى '+duration+' إضافية أسبوعيًا. احتفظ بالطريقة الحالية.':'لا يوجد توفير في الوقت.'));
    }
    inputs.forEach(el=>el.addEventListener('input',calculate));
    $('#calc-reset').addEventListener('click',()=>{
      inputs.forEach(el=>el.value=el.defaultValue);
      calculate();
    });
    calculate();
    calc.hidden=false;
  }

  const search = $('#lookup');
  if (search) {
    const entries = [...document.querySelectorAll('#projects .ha-line')];
    const norm = s => digits(s.normalize('NFKD').toLowerCase())
      .replace(/[\u0640\u064b-\u065f\u0670]/g,'').replace(/ى/g,'ي')
      .replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim();
    const records=entries.map(el=>({
      el,
      text:norm([...el.querySelectorAll('.ha-type,strong,strong+span')].map(n=>n.textContent)
        .concat(el.dataset.terms||'',el.dataset.analyticsLabel||'',el.getAttribute('href')).join(' '))
    }));
    const heads=[...document.querySelectorAll('#projects .tool-kind')];
    const headings=heads.map(title=>{
      const children=[];
      for(let item=title.nextElementSibling;item&&!item.matches('.tool-kind');item=item.nextElementSibling){
        if(item.matches('.ha-line')) children.push(item);
      }
      return {title,children};
    });
    function find(){
      const words=norm(search.value).split(' ').filter(Boolean);
      let shown=0;
      for(const {el,text} of records){
        el.hidden=!words.every(word=>text.includes(word));
        if(!el.hidden)shown++;
      }
      for(const {title,children} of headings)title.hidden=children.every(el=>el.hidden);
      $('#empty').hidden=shown>0;
      $('#clear-search').hidden=!search.value;
      $('#tool-count').textContent=words.length&&shown?label(
        'Showing '+format(shown)+' of '+format(entries.length),
        'النتائج المعروضة '+format(shown)+' من '+format(entries.length)):'';
    }
    search.addEventListener('input',find);
    $('#clear-search').addEventListener('click',()=>{search.value='';find();search.focus()});
    $('#find-tool').hidden=false;
    find();
  }
})();
