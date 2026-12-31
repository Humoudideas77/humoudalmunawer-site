// Run against the generated local artifact. No remote browser, account or server required.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const {pathToFileURL} = require('node:url');
const fs = require('node:fs');
const path = require('node:path');
const home = pathToFileURL(path.join(__dirname,'index.html')).href;
let chrome;
before(async()=>{chrome=await chromium.launch(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {});});
after(async()=>{await chrome?.close()});
for(const [width, lang] of [[1360,'en'],[390,'ar'],[360,'en'],[1280,'ar']]){
  test('Offline comparison and bilingual review at '+width+'px '+lang,async()=>{
    const page=await chrome.newPage({viewport:{width,height:920},offline:true});
    const issues=[];
    page.on('pageerror', e=>issues.push(e.message));
    page.on('console',event=>{if(['warning','error'].includes(event.type()))issues.push(event.text())});
    page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('Unexpected network request')});
    page.setDefaultTimeout(3500);
    await page.goto(home+'#'+lang);
    assert.match(await page.title(),/Order Change Checker|مراجعة تغييرات/);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('#rows tr').count(),3);
    assert.equal(await page.locator('#rows tr.changed .latest').innerText(),lang==='en'?'10':'١٠');
    assert.equal(await page.locator('#rows tr.changed .id').innerText(),'0042');
    assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true);
    assert.equal(await page.locator('#tablewrap').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
    if (process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS,lang+width+'.png'),fullPage:true});
    await page.click('[data-filter=all]');
    assert.equal(await page.locator('#rows tr').count(),5);
    await page.click('#lang');
    assert.equal(await page.locator('html').getAttribute('dir'),lang==='en'?'rtl':'ltr');
    assert.equal(await page.locator('#rows tr').count(),5);
    await page.click('#clear');
    assert.equal(await page.locator('#after').inputValue(),'');
    assert.equal(await page.locator('#report').isVisible(),false);
    await page.click('#sample');
    await page.uncheck('#digits');
    assert.equal(await page.locator('#rows tr').count(),8);
    await page.check('#digits');
    const get=page.waitForEvent('download');await page.click('#download');const downloaded=await get;
    const report=fs.readFileSync(await downloaded.path(),'utf8');
    assert.ok(report.includes('0042') && !report.includes('0043'));
    await page.fill('#before','Order,SKU,Qty\nA,X,1\nA,X,2');
    assert.equal(await page.locator('#report').isVisible(),false);
    await page.fill('#after','Order,SKU,Qty\nA,X,2');
    await page.click('#compare');
    assert.equal(await page.locator('tr.duplicate').count(),1);
    await page.fill('#after','Order,SKU,Qty\nA,X,-4');
    await page.click('#compare');
    assert.equal(await page.locator('#after').getAttribute('aria-invalid'),'true');
    for(const [side,file] of [['before','packing-list.csv'],['after','latest-orders.csv']]){
      await page.setInputFiles('#file-'+side,path.join(__dirname,'examples',file));
      await page.waitForFunction(s=>document.getElementById(s).value.includes('CTN'),side);
    }
    await page.click('#compare');
    assert.equal(await page.locator('#rows tr.changed').count(),1);
    await page.fill('#after',await page.locator('#before').inputValue());
    await page.click('#compare');
    assert.equal(await page.locator('#message').isVisible(),true);
    await page.fill('#before','Order,SKU,Qty\n0042,<b>item</b>,12');
    await page.click('#compare');
    assert.equal(await page.locator('#rows .sku b').count(),0);
    assert.deepEqual(issues,[]);
    await page.close();
  });
}
