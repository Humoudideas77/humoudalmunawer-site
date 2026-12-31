(() => {
  'use strict';
  const copy = {
    allTools:['All tools','كل الأدوات'],
    brand:['Humoud Almunawer','حمود المناور'],
    title:['Order Change Checker','مراجعة تغييرات الطلبات'],
    intro:['Compare the packing list with the latest orders. Check changed quantities and missing items before dispatch.','قارن قائمة التجهيز بآخر نسخة من الطلبات، وراجع الكميات المتغيّرة والأصناف الناقصة قبل الشحن.'],
    review:['Packing review','مراجعة التجهيز'], attention:['lines to check','بنود للمراجعة'],
    flagged:['Needs review','للمراجعة'],all:['All lines','كل البنود'],
    identifier:['Order / SKU','الطلب والصنف'],before:['Before','قبل'],after:['After','بعد'],next:['What to check','ما الذي تراجعه؟'],
    download:['Save review (.txt)','حفظ التقرير النصي'],print:['Print this view','طباعة المعروض'],
    note:['A missing line may have shipped or been filtered out. Check the source before treating it as cancelled.','قد يختفي بند بسبب الشحن أو تصفية القائمة. راجع المصدر قبل اعتباره ملغى.'],
    files:['Order lists','قوائم الطلبات'], sample:['Load example','تحميل المثال'], packing:['1. Packing list','١. قائمة التجهيز'], latest:['2. Latest orders','٢. آخر نسخة من الطلبات'],
    open:['Open file','فتح ملف'],digits:['Match Arabic and Western digits in codes (٠٠٤٢ = 0042). Keep leading zeros.','طابق الأرقام في الرموز مثل ٠٠٤٢ و0042 مع الاحتفاظ بالأصفار في البداية.'],
    compare:['Compare lists','مقارنة القائمتين'],clear:['Clear','مسح'],
    format:['How to prepare your lists','كيف تجهّز القائمتين؟'],
    guide:['Paste spreadsheet columns with a header row, or open a UTF-8 CSV or TSV file. Include Order ID, SKU and Quantity, or رقم الطلب، رمز الصنف، الكمية. Use a comma or tab between fields.','الصق الأعمدة مع صف العناوين أو افتح ملف CSV أو TSV بترميز UTF-8. استخدم عناوين رقم الطلب ورمز الصنف والكمية أو Order ID وSKU وQuantity. افصل الحقول بفاصلة إنجليزية أو علامة جدولة.'],
    limit:['Use the same unit in both lists. Whole quantities only. Each order and SKU pair should appear once. Codes are case-sensitive. Limit per list is 5,000 lines and 1 million characters.','وحّد وحدة القياس في القائمتين واستخدم أعداداً صحيحة. اكتب كل صنف مرة واحدة في كل طلب وانتبه لحالة الأحرف. الحد لكل قائمة ٥٬٠٠٠ بند ومليون حرف.'],
    privacy:['Use anonymized data. The checker reads only the selected files and keeps data in this tab. Saved reports include order and item codes.','استخدم بيانات من دون معلومات شخصية. تقرأ الأداة الملفات التي تختارها داخل هذه الصفحة فقط. يشمل التقرير المحفوظ أرقام الطلبات ورموز الأصناف.'],
    local:['Runs on your device. No uploads or changes to live orders.','تتم المقارنة على جهازك من دون رفع ملفات أو تعديل طلباتك الفعلية.'],
    work:['Request a free workflow check ↗','اطلب تقييماً مجانياً لسير العمل ↗'],
    demo:['Example','مثال تجريبي'],input:['Your comparison','نتيجة المقارنة'], matched:['distinct lines','بنود مختلفة'],
    changed:['Quantity changed','تغيّرت الكمية'],changedHelp:['Verify the latest count with the packer.','أكّد الكمية الجديدة مع مسؤول التجهيز.'],
    same:['Same quantity','الكمية نفسها'],sameHelp:['This line matches.','الكمية متطابقة في القائمتين.'],
    missing:['Missing from latest','غائب عن القائمة الأخيرة'],missingHelp:['Check the order status.','تحقّق من حالة الطلب.'],
    added:['New in latest','بند جديد'],addedHelp:['Check if it belongs in this shipment.','تأكّد من أنه ضمن هذه الشحنة.'],
    duplicate:['Duplicate line','بند مكرّر'],duplicateHelp:['Check repeated codes. Ambiguous counts are hidden.','راجع الرموز المكرّرة. أخفينا الكميات الملتبسة.'],
    none:['All quantities match. No duplicate or missing lines.','تطابقت كل الكميات ولم نجد بنوداً مكررة أو ناقصة.'],
    pending:['Waiting for comparison','بانتظار المقارنة'],dirty:['Lists changed. Select Compare lists to update the report.','تغيّرت القوائم. اضغط على مقارنة القائمتين لتحديث التقرير.'],
    size:['Use up to 5,000 lines and 1 million characters per list.','استخدم حتى ٥٬٠٠٠ بند ومليون حرف لكل قائمة.'],
    empty:['Include headers and at least one item in each list.','أضف صف العناوين وبنداً واحداً على الأقل لكل قائمة.'],
    csv:['Check UTF-8 encoding, commas or tabs, and quotation marks.','تحقّق من ترميز UTF-8 والفواصل وعلامات الاقتباس.'],
    header:['Use one column each for Order ID, SKU and Quantity.','استخدم عموداً واحداً لكل من رقم الطلب ورمز الصنف والكمية.'],
    row:['The number of fields differs from the header.','عدد الحقول مختلف عن عدد العناوين.'],
    qty:['Enter a whole quantity of zero or more without separators.','اكتب الكمية عدداً صحيحاً من صفر فما فوق ومن دون فواصل.'],
    id:['Check that the order ID and SKU are both valid and present.','تأكّد من وجود رقم الطلب ورمز الصنف وصحّتهما.'],
    record:['record','سجل'],reading:['Reading file…','جارٍ قراءة الملف…'],
    reset:['Replace both lists with the example?','هل تريد استبدال القائمتين بالمثال؟'],
    mixed:['One list still matches the example. Check that you selected both of your own lists before using this result.','إحدى القائمتين ما زالت مطابقة للمثال. تأكّد من اختيار قائمتَيك قبل الاعتماد على النتيجة.'],
    partial:['Example data present','توجد بيانات من المثال']
  };
  const $ = id => document.getElementById(id);
  const example = null /* INSERT_SAMPLES */;
  const sides = ['before','after'], jobs = {before:0,after:0}, reading = new Set();
  let ar = location.hash === '#ar', result = null, filter = 'review', error = null;
  const t = k => copy[k][ar ? 1 : 0];
  const n = v => v == null ? '—' : ar ? String(v).replace(/[0-9]/g, x=>'٠١٢٣٤٥٦٧٨٩'[Number(x)]) : String(v);
  const helpFor = item => {
    if (item.status==='changed' && item.before!=null && item.after!=null && item.after<item.before) {
      const extra = item.before-item.after;
      return ar
        ? 'ضع الكمية الزائدة جانبًا ('+n(extra)+') وأكّد الكمية الجديدة ('+n(item.after)+') مع مسؤول التجهيز.'
        : 'Set '+extra+' aside. Confirm '+item.after+' with the packer.';
    }
    return t(item.status+'Help');
  };
  const showListStart = () => {
    for (const side of sides) {
      const area=$(side);
      area.scrollTop=0;
      area.scrollLeft=0;
    }
  };
  const demo = () => sides.every(k=>$(k).value.trim() === example[k].trim());
  const visibleRows = () => result.filter(r=>filter==='all'||r.status!=='same');
  function el(tag, text, cls) {
    const node=document.createElement(tag);
    node.textContent=text;
    if(cls) node.className=cls;
    return node;
  }
  function render() {
    const valid = result !== null;
    const partial = valid && sides.filter(k=>$(k).value.trim()===example[k].trim()).length===1;
    $('mixed').hidden=!partial;
    $('mixed').textContent=partial?t('mixed'):'';
    $('report').hidden=!valid;
    $('error').hidden=valid;
    $('compare').disabled=reading.size>0;
    for(const side of sides) $(side).setAttribute('aria-invalid', String(error?.side===side));
    if(!valid) {
      $('rows').replaceChildren();
      $('total').textContent='—';
      $('mode').textContent=t('pending');
      const sideName = error?.side==='before'?'packing':'latest';
      const pre = error?.side ? t(sideName)+(error.row?' · '+t('record')+' '+n(error.row):'')+' — ':'';
      $('error').textContent=reading.size?t('reading'):pre+t(error?.code||'dirty');
      return;
    }
    $('error').textContent='';
    $('mode').textContent=(demo()?t('demo'):partial?t('partial'):t('input'))+' · '+n(result.length)+' '+t('matched');
    $('total').textContent=n(result.filter(r=>r.status!=='same').length);
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
    const view=visibleRows();
    $('message').hidden=view.length>0;
    $('message').textContent=view.length?'':t('none');
    $('tablewrap').hidden=view.length===0;
    const list=document.createDocumentFragment();
    for(const item of view){
      const tr=el('tr','',item.status), key=el('td',''), action=el('td','','action');
      key.append(el('bdi',item.order,'id'),el('bdi',item.sku,'sku'));
      action.append(el('strong',t(item.status)),el('span',helpFor(item)));
      tr.append(key,el('td',n(item.before),'qty'),el('td',n(item.after),'qty latest'),action);
      list.append(tr);
    }
    $('rows').replaceChildren(list);
    $('tablewrap').scrollTop=0;
  }
  function translate(){
    document.documentElement.lang=ar?'ar':'en';
    document.documentElement.dir=ar?'rtl':'ltr';
    document.title=t('title')+' · '+t('brand');
    $('lang').lang=ar?'en':'ar';
    $('lang').textContent=ar?'English':'العربية';
    document.querySelectorAll('[data-t]').forEach(x=>x.textContent=t(x.dataset.t));
    const root='https://humoudalmunawer.com/'+(ar?'ar':'en')+'/';
    $('home').href=root;
    $('back').href=root+'tools';
    $('work').href='https://humoudalmunawer.com/'+(ar?'ar':'en')+'/work-with-ventram';
    $('before').placeholder=$('after').placeholder=ar?'رقم الطلب,رمز الصنف,الكمية':'Order ID,SKU,Quantity';
    render();
  }
  function invalidate(e=null){result=null;error=e;render();}
  function run(scroll=false) {
    if(reading.size) return;
    error=null;filter='review';
    try {result=OrderCheck.compare($('before').value,$('after').value,$('digits').checked);}
    catch(e){result=null;error=e.code?e:{code:'csv'};}
    render();
    if(scroll) {
      $('results').focus({preventScroll:true});
      $('results').scrollIntoView({block:'nearest'});
    }
  }
  function cancel(side) {jobs[side]++;reading.delete(side);$('file-'+side).value='';}
  function fill(useExample){
    for(const k of sides){cancel(k);$(k).value=useExample?example[k]:'';}
    $('digits').checked=true;
    if(useExample)run();else{invalidate({code:'empty'});$('before').focus();}
    showListStart();
  }
  for(const side of sides) {
    $(side).addEventListener('input',()=>{cancel(side);invalidate();});
    $('file-'+side).addEventListener('change',async e=>{
      const file=e.target.files[0];
      if(!file)return;
      const id=++jobs[side];
      reading.add(side);$(side).value='';invalidate();
      let nextError=null;
      try {
        if(file.size>4000000) throw {code:'size'};
        const txt=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
        if(txt.length>1000000)throw {code:'size'};
        if(id===jobs[side])$(side).value=txt;
      } catch(err) {nextError={code:err.code==='size'?'size':'csv',side};}
      finally {
        if(id===jobs[side]){reading.delete(side);e.target.value='';invalidate(nextError);showListStart();}
      }
    });
  }
  $('digits').onchange=()=>run();
  $('lang').onclick=()=>{ar=!ar;translate();location.hash=ar?'ar':'en'};
  $('sample').onclick=()=>{if(demo()||sides.every(k=>!$(k).value.trim())||confirm(t('reset')))fill(true)};
  $('clear').onclick=()=>fill(false);
  $('compare').onclick=()=>run(true);
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;render()});
  $('print').onclick=()=>window.print();
  $('download').onclick=()=>{
    if(!result)return;
    const view=visibleRows();
    const lines=[t('title')+' · '+t('brand'),$('mode').textContent+' · '+t(filter==='all'?'all':'flagged'),t('note'),''];
    if(!$('mixed').hidden)lines.push(t('mixed'),'');
    for(const r of view) lines.push(t('identifier')+'   '+r.order+' / '+r.sku,t('before')+' '+n(r.before)+'   '+t('after')+' '+n(r.after),'  '+t(r.status)+' · '+helpFor(r),'');
    if(!view.length)lines.push(t('none'));
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
    a.download='order-review-'+(ar?'ar':'en')+'.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };
  if(typeof window!=='undefined')window.addEventListener('hashchange',()=>{
    const next=location.hash==='#ar';
    if(next!==ar){ar=next;translate();}
  });
  fill(true);translate();showListStart();
})();
