/* Standalone, local order comparison. Input is decoded UTF-8 text. */
(() => {
  'use strict';

  const MAX_CHARS = 1_000_000;
  const MAX_ROWS = 5_000;
  const aliases = {
    order: ['Order ID', 'Order', 'Order No', 'Order Number', 'Order #',
      'PO', 'PO No', 'PO Number', 'PO ID', 'PO #', 'Purchase Order', 'Purchase Order Number',
      'رقم الطلب', 'الطلب', 'رقم طلب', 'معرف الطلب', 'كود الطلب', 'رقم أمر الشراء', 'رقم طلب الشراء'],
    sku: ['SKU', 'SKU Code', 'Product SKU', 'Product Code', 'Item Code', 'Item SKU',
      'Item ID', 'Product ID', 'Item Number', 'Part Number', 'Part No', 'Product Variant SKU',
      'رمز الصنف', 'كود الصنف', 'رقم الصنف', 'معرف الصنف', 'رمز المنتج', 'كود المنتج', 'رقم المنتج', 'معرف المنتج'],
    qty: ['Quantity', 'Qty', 'Units', 'Order Quantity', 'Order Qty', 'Quantity Ordered',
      'Ordered Qty', 'Ordered Quantity', 'Qty Ordered', 'الكمية', 'كمية', 'العدد', 'عدد', 'عدد الوحدات', 'الكمية المطلوبة']
  };

  const headerKey = s => s.toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/[\s_.\-\u0640\u064b-\u065f\u200e\u200f]/gu, '');
  const fields = new Map();
  for (const [field, names] of Object.entries(aliases)) {
    for (const name of names) fields.set(headerKey(name), field);
  }

  // Arabic-Indic and Eastern Arabic-Indic digit ranges both start at a multiple of 16.
  const digits = s => s.replace(/[٠-٩۰-۹]/gu, c => String(c.charCodeAt(0) % 16));

  function fail(code, side, row) {
    const error = new Error(code);
    error.code = code;
    error.side = side;
    if (row !== undefined) error.row = row;
    throw error;
  }

  function delimiter(text) {
    let quoted = false;
    for (const c of text) {
      if (c === '"') quoted = !quoted;
      if (!quoted && (c === ',' || c === '\t')) return c;
      if (!quoted && (c === '\r' || c === '\n')) break;
    }
    return ',';
  }

  // Quotes must enclose the whole field. Inside them, "" is a literal quote.
  // Record numbers include the header. Embedded newlines don't advance the record.
  function* records(text, side) {
    const sep = delimiter(text);
    let i = 0, row = 1;
    while (i < text.length) {
      const start = i;
      const cells = [];
      for (;;) {
        let value;
        if (text[i] === '"') {
          i++;
          value = '';
          for (;;) {
            const end = text.indexOf('"', i);
            if (end < 0) fail('csv', side, row);
            value += text.slice(i, end);
            i = end + 1;
            if (text[i] !== '"') break;
            value += '"';
            i++;
          }
        } else {
          const from = i;
          while (i < text.length && text[i] !== sep && text[i] !== '\r' && text[i] !== '\n') {
            if (text[i] === '"') fail('csv', side, row);
            i++;
          }
          value = text.slice(from, i);
        }
        cells.push(value.trim());
        if (text[i] !== sep) break;
        i++;
      }
      if (i < text.length && text[i] !== '\r' && text[i] !== '\n') fail('csv', side, row);
      if (i > start) yield { cells, row };
      if (text[i] === '\r') i++;
      if (text[i] === '\n') i++;
      row++;
    }
  }

  function parse(input, normalizeIds = true, side = 'before') {
    if (typeof input !== 'string') fail('csv', side);
    if (input.length > MAX_CHARS) fail('size', side);
    if (/[\u0000\ufffd]/u.test(input)) fail('csv', side);
    const text = input.replace(/^\ufeff/, '').replace(/^[\r\n]+/, '');
    if (!text.trim()) fail('empty', side);

    const columns = new Map();
    const result = [];
    let width;
    for (const { cells, row } of records(text, side)) {
      if (width === undefined) {
        width = cells.length;
        cells.forEach((cell, index) => {
          const field = fields.get(headerKey(cell));
          if (!field) return;
          if (columns.has(field)) fail('header', side, row);
          columns.set(field, index);
        });
        if (columns.size !== 3) fail('header', side, row);
        continue;
      }
      if (result.length >= MAX_ROWS) fail('size', side, row);
      if (cells.length !== width) fail('row', side, row);
      const order = cells[columns.get('order')];
      const sku = cells[columns.get('sku')];
      const qty = digits(cells[columns.get('qty')]);
      const invalidId = /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u;
      if (!order || !sku || invalidId.test(order) || invalidId.test(sku)) fail('id', side, row);
      if (!/^\d+$/.test(qty) || !Number.isSafeInteger(Number(qty))) fail('qty', side, row);
      result.push({
        order: normalizeIds ? digits(order) : order,
        sku: normalizeIds ? digits(sku) : sku,
        qty: Number(qty)
      });
    }
    if (!result.length) fail('empty', side);
    return result;
  }

  function compare(beforeText, afterText, normalizeIds = true) {
    const rows = new Map();
    for (const [side, text] of [['before', beforeText], ['after', afterText]]) {
      for (const { order, sku, qty } of parse(text, normalizeIds, side)) {
        const key = JSON.stringify([order, sku]);
        let item = rows.get(key);
        if (!item) {
          item = { order, sku, before: null, after: null, status: '' };
          rows.set(key, item);
        }
        // undefined is a temporary marker for a duplicate, even if all values agree.
        item[side] = item[side] === null ? qty : undefined;
      }
    }
    for (const item of rows.values()) {
      const { before, after } = item;
      if (before === undefined || after === undefined) {
        item.status = 'duplicate';
        item.before = before ?? null;
        item.after = after ?? null;
      } else if (before === null) item.status = 'added';
      else if (after === null) item.status = 'missing';
      else item.status = before === after ? 'same' : 'changed';
    }
    return [...rows.values()];
  }

  globalThis.OrderCheck = { compare, parse };
})();
