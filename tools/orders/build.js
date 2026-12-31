'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const samples = {before: read('examples/packing-list.csv').trim(),after: read('examples/latest-orders.csv').trim()};
const out = read('template.html.in')
  .replace('/* INSERT_CORE */',()=>read('core.js'))
  .replace('/* INSERT_UI */',()=>read('ui.js').replace('null /* INSERT_SAMPLES */',()=>JSON.stringify(samples)));
if(out.includes('/* INSERT_')) throw Error('Unresolved template marker');
fs.writeFileSync(path.join(__dirname, 'index.html'),out);
