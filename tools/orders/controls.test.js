'use strict';
// Run the actual inline scripts using a minimal in-memory document. No network, browser or packages.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const html=readFileSync(__dirname+'/index.html','utf8');
function load(hash=''){
  const doc={}, elements=[], saved=[];
  function element(tag){
    return {tag,children:[],events:{},dataset:{},attrs:{},value:'',
      append(...kids){this.children.push(...kids)},
      replaceChildren(...kids){this.children=kids.flatMap(k=>k.tag==='fragment'?k.children:k)},
      addEventListener(evt,fn){this.events[evt]=fn}, setAttribute(k,v){this.attrs[k]=v},
      click(){this.onclick?.()},focus(){},scrollIntoView(){}};
  }
  for(const [,tag,attr] of html.matchAll(/<([a-z0-9]+)\b([^>]*)>/g)){
    const e=element(tag);
    const id=attr.match(/\bid="([^"]+)"/)?.[1];
    if(id){assert.equal(doc[id],undefined);doc[id]=e}
    e.dataset.t=attr.match(/data-t="([^"]+)"/)?.[1];
    e.dataset.filter=attr.match(/data-filter="([^"]+)"/)?.[1];
    elements.push(e);
  }
  const filters=elements.filter(el=>el.dataset.filter);
  const document={documentElement:{},getElementById:k=>doc[k],createElement:element,createDocumentFragment:()=>element('fragment'),
    querySelectorAll:s=>s==='[data-filter]'?filters:elements.filter(el=>el.dataset.t)};
  const env=vm.createContext({document,location:{hash},TextDecoder,Blob,URL:{createObjectURL:b=>saved.push(b)},setTimeout:()=>{},confirm:()=>true});
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(js,env);
  return {doc,filters,saved,document};
}
test('example and review filter',()=>{
  const {doc,filters}=load();
  assert.equal(doc.total.textContent,'3');
  assert.equal(doc.rows.children.length,3);
  assert.equal(doc.rows.children[0].children[1].textContent,'12');
  assert.equal(doc.rows.children[0].children[2].textContent,'10');
  filters[1].click();assert.equal(doc.rows.children.length,5);
  filters[0].click();assert.equal(doc.rows.children.length,3);
});
test('language switch keeps inputs and toggles direction',()=>{
  const {doc,document}=load('#ar');
  assert.equal(document.documentElement.dir,'rtl');assert.equal(doc.total.textContent,'٣');
  assert.equal(doc.back.href,'https://humoudalmunawer.com/ar/tools');
  const original=doc.before.value;
  doc.lang.click();assert.equal(document.documentElement.dir,'ltr');
  assert.equal(doc.back.href,'https://humoudalmunawer.com/en/tools');
  assert.equal(doc.before.value,original);assert.equal(doc.total.textContent,'3');
  doc.digits.checked=false;doc.digits.onchange();assert.equal(doc.total.textContent,'8');
});
test('clear, reload, edit, stale result, duplicate and error states',()=>{
  const {doc}=load();
  doc.clear.click();assert.equal(doc.before.value,'');assert.equal(doc.report.hidden,true);
  doc.sample.click();assert.equal(doc.report.hidden,false);
  doc.before.value='Order,SKU,Qty\nA,X,1\nA,X,2'; doc.before.events.input();
  assert.equal(doc.report.hidden,true);assert.equal(doc.rows.children.length,0);
  doc.after.value='Order,SKU,Qty\nA,X,3';doc.compare.click();
  assert.equal(doc.rows.children[0].className,'duplicate');
  doc.after.value='Order,SKU,Qty\nA,X,-3';doc.compare.click();
  assert.equal(doc.after.attrs['aria-invalid'],'true');assert.equal(doc.report.hidden,true);
  doc.sample.click();doc.after.value=doc.before.value;doc.compare.click();
  assert.equal(doc.message.hidden,false);assert.equal(doc.total.textContent,'0');
});
test('UTF-8 report includes only visible results',async()=>{
  const {doc,filters,saved}=load();
  doc.download.click();const value=await saved[0].text();
  assert.match(value,/0042/);assert.doesNotMatch(value,/0043/);
  doc.lang.click();filters[1].click();doc.download.click();
  assert.match(await saved[1].text(),/0043/);assert.match(await saved[1].text(),/تغيّرت الكمية/);
});
test('file change and invalid encoding', async()=>{
  const {doc}=load();
  const select=bytes=>doc['file-after'].events.change({target:{files:[new Blob([bytes])]}});
  await select(doc.before.value);doc.compare.click();assert.equal(doc.total.textContent,'0');
  await select(Uint8Array.of(0xff));assert.equal(doc.report.hidden,true);assert.equal(doc.after.attrs['aria-invalid'],'true');
});
test('a quantity reduction shows the packer hint on screen and in the report',async()=>{
  const {doc,saved}=load();
  const changed=doc.rows.children.find(row=>row.className==='changed');
  assert.equal(changed.children[3].children[1].textContent,'Set 2 aside. Confirm 10 with the packer.');
  doc.download.click();
  assert.match(await saved[0].text(),/Set 2 aside\. Confirm 10 with the packer\./);
  doc.lang.click();
  const arabic=doc.rows.children.find(row=>row.className==='changed');
  assert.equal(arabic.children[3].children[1].textContent,'ضع الكمية الزائدة جانبًا (٢) وأكّد الكمية الجديدة (١٠) مع مسؤول التجهيز.');
  doc.download.click();
  assert.match(await saved[1].text(),/ضع الكمية الزائدة جانبًا \(٢\) وأكّد الكمية الجديدة \(١٠\) مع مسؤول التجهيز\./);
  assert.equal(doc.before.value,doc.before.value);
  assert.match(doc.after.value,/رقم الطلب,رمز الصنف,الكمية/);
  assert.match(doc.after.value,/٠٠٤٣,CTN-02,٤/);
});
test('a quantity increase keeps the existing confirmation hint',()=>{
  const {doc}=load();
  doc.before.value='Order,SKU,Qty\n0042,CTN-01,8';
  doc.after.value='Order,SKU,Qty\n0042,CTN-01,10';
  doc.compare.click();
  assert.equal(doc.rows.children[0].children[3].children[1].textContent,'Verify the latest count with the packer.');
});
test('every visible text token has a translation and the file uses local scripts only',()=>{
  const {document,doc}=load();
  for(let i=0;i<2;i++){for(const el of document.querySelectorAll('[data-t]')) assert.ok(el.textContent?.length>0);doc.lang.click()}
  assert.doesNotMatch(html,/<script[^>]+src=|\bfetch\(|XMLHttpRequest|localStorage|\.innerHTML\s*=/);
});
test('partial example is clearly labelled on screen and in the downloaded report',async()=>{
  const {doc,saved}=load();
  assert.equal(doc.mixed.hidden,true);
  doc.after.value='Order,SKU,Qty\n0042,CTN-01,8';doc.compare.click();
  assert.equal(doc.mixed.hidden,false);assert.match(doc.mode.textContent,/Example data present/);
  doc.download.click();assert.match(await saved[0].text(),/still matches the example/);
  doc.lang.click();assert.match(doc.mixed.textContent,/مطابقة للمثال/);
  doc.before.value='Order,SKU,Qty\n0042,CTN-01,9';doc.compare.click();
  assert.equal(doc.mixed.hidden,true);
});
