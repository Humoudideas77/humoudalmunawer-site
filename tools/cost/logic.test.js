// Node 20+. The tests execute the source embedded in the shipped HTML.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const file=fs.readFileSync(__dirname+'/index.html','utf8');
const scripts=[...file.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const context=vm.createContext({});
vm.runInContext(scripts[0],context);
const {read,calculate,example,displayAmount:display}=context;
const run=(overrides={})=>calculate({...example(),...overrides});
test('Arabic and Persian digits use the same arithmetic as Western digits',()=>{
  assert.equal(read({type:'decimal'},'٢٧٫٩۰۱۵'),27901500n);
  assert.equal(read({type:'decimal'},'.001'),1000n);
  assert.equal(read({type:'positive'},'٠٧'),7n);
  assert.equal(read({type:'count'},'۰'),0n);
  const arabic=Object.fromEntries(Object.entries(example()).map(([k,v])=>[k,v.replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]).replace('.','٫')]));
  assert.deepEqual(calculate(arabic),run());
});
test('reject incomplete numbers, grouping marks and values outside limits',()=>{
  for(const value of ['',' ','.','-1','+0','0.','1e6','١،٢','1,000','١٬٠٠٠','NaN','1.0000001','1000000000'])
    assert.throws(()=>read({type:'decimal'},value));
  assert.equal(read({type:'decimal'},'999999999.999999'),999999999999999n);
  for(const count of ['-2','3.2','0',''])assert.equal(run({count}).errors.count,'positive');
});
test('labels reflect sub-millionth positive values and zero correctly',()=>{
  assert.equal(display({n:1n,d:3n}),'<0.000001');
  assert.equal(display({n:1n,d:2n}),'0.000001');
  assert.equal(display({n:0n,d:3n}),'0.000');
  assert.equal(display({n:10999999n,d:1n}),'10.999999');
  assert.equal(display({n:10000000000n,d:1n},2),'10,000.00');
  assert.equal(display(null),'—');
});
test('no external dependencies in the standalone page',()=>{
  assert.equal(scripts.length,2);
  assert.doesNotMatch(file,/<script[^>]*src=|<iframe|<link[^>]*stylesheet|\bfetch\(|localStorage|sessionStorage|XMLHttpRequest|\.innerHTML\s*=/);
});
// A compact document stub for interaction tests. Rendering needs a separate browser check.
function mount(hash=''){
  const dom={},downloads=[];
  function node(tag){
    return {tag,style:{},events:{},children:[],attrs:{},get firstChild(){return this.children[0];},
      set id(name){dom[name]=this;},append(...kids){this.children.push(...kids);},
      replaceChildren(...kids){this.children=kids;},setAttribute(k,v){this.attrs[k]=v;},
      addEventListener(name,fn){this.events[name]=fn;},click(){this.events.click?.();}};
  }
  for(const m of file.matchAll(/<([a-z]+)[^>]*\sid="([^"]+)"/g))dom[m[2]]=node(m[1]);
  const document={getElementById:id=>dom[id],createElement:node,createTextNode:text=>({tag:'#text',textContent:text,children:[]}),documentElement:{}};
  const fake={document,location:{hash},window:node('window'),confirm:()=>true,Blob,setTimeout:()=>{},URL:{createObjectURL:b=>downloads.push(b)}};
  vm.runInContext(scripts.join('\n'),vm.createContext(fake));
  return {dom,document,downloads};
}
test('switch languages, preserve edits, suppress stale results, reset and save a summary',async()=>{
  const {dom,document,downloads}=mount('#ar');
  assert.equal(document.documentElement.dir,'rtl');
  assert.equal(dom.bars.children.length,2);
  assert.match(dom.back.href,/\/ar\/tools$/);
  dom.count.value='';dom.count.events.input();assert.equal(dom.result.hidden,true);
  assert.equal(dom.count.attrs['aria-invalid'],'true');
  dom.count.value='١٢٥';dom.count.events.input();assert.equal(dom.result.hidden,false);
  dom.language.click();assert.equal(dom.count.value,'١٢٥');
  assert.equal(document.documentElement.dir,'ltr');
  assert.match(dom.back.href,/\/en\/tools$/);
  assert.match(dom.workflow.href,/\/en\/work-with-ventram$/);
  dom.currency.value='EUR';dom.currency.events.change();dom.save.click();
  assert.match(await downloads[0].text(),/EUR/);
  dom.reset.click();assert.equal(dom.currency.value,'KWD');
  assert.equal(dom.count.value,example().count);assert.ok(dom.gap.children.length);
});
test('Arabic currency amounts stay in Latin digits inside isolated LTR elements',()=>{
  const {dom}=mount('#ar');
  const totals=dom.bars.children.map(bar=>bar.children[0].children[1]);
  assert.deepEqual(totals.map(node=>[node.tag,node.dir,node.textContent]),[['bdi','ltr','KWD 0.250'],['bdi','ltr','KWD 0.178947']]);
  const gap=dom.gap.children.find(node=>node.tag==='bdi');
  assert.equal(gap.dir,'ltr');
  assert.equal(gap.textContent,'KWD 0.071053');
  const batch=dom.details.children[4].children.slice(1).map(cell=>cell.children[0]);
  assert.deepEqual(batch.map(node=>[node.dir,node.textContent]),[['ltr','KWD 20.000'],['ltr','KWD 17.000']]);
  assert.equal(dom.rate.value,'12');
});
test('the sample counts retries and review and divides by accepted results',()=>{
  const {records:[a,b],winner,gap}=run();
  assert.equal(display(a.metric),'0.250');assert.equal(display(b.metric),'0.178947');
  assert.equal(winner,1);assert.equal(display(gap),'0.071053');
  assert.equal(display(a.details[4]),'20.000');assert.equal(display(b.details[4]),'17.000');
  assert.equal(a.details[0],'80.0%');assert.equal(a.details[1],20n);
  assert.equal(display(a.details[5]),'0.200');
});
test('an empty acceptance set has no comparable amount, but costs remain visible',()=>{
  for(const input of [{acceptedA:'0'},{acceptedA:'0',acceptedB:'0'}]){
    const {records:[a],winner,gap}=run(input);
    assert.equal(a.metric,null);assert.equal(winner,null);assert.equal(gap,null);
    assert.equal(display(a.details[4]),'20.000');
  }
});
test('a task contributes at most one accepted result',()=>{
  assert.equal(run({acceptedB:'101'}).errors.acceptedB,'excess');
  assert.equal(run({acceptedA:'0.5'}).errors.acceptedA,'count');
});
test('fractional minutes and hourly rates retain precision until display',()=>{
  const {records:[a]}=run({initialA:'1',retryA:'2',otherA:'3',rate:'15.50',minutesA:'12.3',acceptedA:'3'});
  assert.equal(display(a.details[3]),'3.1775');
  assert.equal(display(a.metric),'3.059167');
});
test('compare before rounding and represent ties',()=>{
  const input={acceptedA:'100',acceptedB:'100',minutesA:'0',minutesB:'0',initialA:'1',initialB:'1',retryA:'0',retryB:'0'};
  assert.equal(run(input).winner,0);
  const result=run({...input,otherB:'0.000001'});
  assert.equal(result.winner,-1);assert.equal(display(result.gap),'<0.000001');
});
