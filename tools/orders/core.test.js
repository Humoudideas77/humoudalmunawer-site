'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./core.js');
const { compare, parse } = globalThis.OrderCheck;
const header = 'Order ID,SKU,Quantity\n';
const row = header + '0012,CTN-4,12';
const arabic = 'الكمية\tرمز الصنف\tرقم الطلب\r\n١٠\tCTN-۴\t٠٠١٢';

test('Arabic TSV and English CSV match by field name, normalize both digit sets', () => {
  assert.deepEqual(compare(row, arabic), [
    { order: '0012', sku: 'CTN-4', before: 12, after: 10, status: 'changed' }
  ]);
  assert.deepEqual(compare(row, arabic, false), [
    { order: '0012', sku: 'CTN-4', before: 12, after: null, status: 'missing' },
    { order: '٠٠١٢', sku: 'CTN-۴', before: null, after: 10, status: 'added' }
  ]);
  assert.equal(compare(arabic, arabic.replace('١٠', '۱۰'), false)[0].status, 'same');
});

test('reordered rows, alternate headers, multiple SKUs, zeros and leading zeros', () => {
  const prior = header + '001,A,0\n1,A,4\n1,B,5';
  const latest = 'qty,order_no,item code\n6,1,B\n0,001,A\n0,2,C';
  assert.deepEqual(compare(prior, latest), [
    {order: '001', sku: 'A', before: 0, after: 0, status: 'same'},
    {order: '1', sku: 'A', before: 4, after: null, status: 'missing'},
    {order: '1', sku: 'B', before: 5, after: 6, status: 'changed'},
    {order: '2', sku: 'C', before: null, after: 0, status: 'added'}
  ]);
});

test('UTF-8 BOM, quotes, escaped quotes, mixed line breaks, embedded lines and ignored data', () => {
  const data = '\ufeff"PO #","SKU",Note,Qty\r\n"A, B","C""D","packed\r\nnext day",٠٠١\r\n\r\n' +
    ' 9 , G , ,2\r10,H,"",3\n';
  assert.deepEqual(parse(data), [
    {order: 'A, B', sku: 'C"D', qty: 1}, {order: '9', sku: 'G', qty: 2}, {order: '10', sku: 'H', qty: 3}
  ]);
  assert.deepEqual(parse('رقم أمر الشراء,كود المنتج,عدد الوحدات\n٠٢,كتاب,۲۹'),
    [{order: '02',sku: 'كتاب',qty: 29}]);
});

test('composite keys are unambiguous, even for punctuation and object property names', () => {
  const text = header + 'a|b,c,1\na,b|c,2\n__proto__,constructor,3\na,B|c,4';
  assert.equal(compare(text, text).length, 4);
});

test('duplicate on either side suppresses only ambiguous counts, even for three matching rows', () => {
  const before = header + '3,X,1\n3,X,1\n3,X,1\n4,A,0\n5,B,1\n٥,B,2\n7,C,6\n7,C,6';
  const after = header + '3,X,0\n4,A,8\n4,A,9\n6,B,4\n6,B,5\n7,C,1\n7,C,2';
  const result = compare(before, after);
  assert.ok(result.every(r => r.status === 'duplicate'));
  assert.deepEqual(result.map(r => [r.order, r.before, r.after]), [
    ['3',null,0], ['4',0,null], ['5',null,null], ['7',null,null], ['6',null,null]
  ]);
  assert.equal(compare(before, after, false).length, 6);
});

for (const [code, examples] of Object.entries({
  empty: ['', '\ufeff\r\n', header, ' \n'],
  csv: ['"broken', header + '""X,A,1', header + 'A,"B,1', header + 'A,B",1', header + 'A,\ufffd,1', null],
  header: ['Order ID,Qty\n1,2', 'SKU,qty,Order ID,Quantity\na,2,1,2', 'A;B;C\n1;2;3'],
  row: [header + '1,2', header + '1,2,3,4'],
  id: [header + ',x,1', header + '2,  ,1', header + 'x,"A\nB",1', header + 'A,\u202e2,3'],
  qty: ['', '-5', '1.0', '2e3', '+3', '١٫٥', 'NaN', '9007199254740992', '"1,000"'].map(v => header + 'A,B,' + v)
})) {
  test('reports ' + code + ' and names the invalid input', () => {
    for (const bad of examples) {
      assert.throws(() => compare(bad, row), {code, side: 'before'});
      assert.throws(() => compare(row, bad), {code, side: 'after'});
    }
  });
}

test('error record includes the header and excludes quoted line breaks', () => {
  assert.throws(() => compare(row, 'Order,SKU,Qty,Note\n1,X,1,"a\nb"\n2,X,-1,y'),
    {code:'qty', side:'after', row:3});
});

test('size limits allow exactly 5,000 records and one million code units on each side', () => {
  const limit = header + '1,X,1\n'.repeat(5000);
  assert.equal(parse(limit).length, 5000);
  assert.throws(() => compare(row, limit + '2,X,1'), {code:'size',side:'after',row:5002});
  const chars = 'Order,SKU,Qty,Note\n1,A,3,'.padEnd(1_000_000, 'a');
  assert.equal(parse(chars)[0].qty, 3);
  assert.throws(() => compare(chars + 'a', row), {code:'size',side:'before'});
});
