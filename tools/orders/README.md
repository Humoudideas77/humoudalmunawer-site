# Order Change Checker · مراجعة تغييرات الطلبات

[Open in English](https://humoudalmunawer.com/tools/orders) · [افتح الأداة بالعربية](https://humoudalmunawer.com/tools/orders#ar) · [All tools](https://humoudalmunawer.com/en/tools) · [كل الأدوات](https://humoudalmunawer.com/ar/tools)

Compare a packing list against an updated order export. Open **index.html** in a modern browser to use the offline example. Order 0042 changes from 12 cartons to 10, order 0044 is missing and order 0046 is new. Verify missing items with the team before assuming a cancellation.

Paste spreadsheet columns with headings or open two UTF-8 CSV or TSV files. Use the same unit on both sides and one row per order and item. The required headings can be in either language.

| English | العربية | Example |
| --- | --- | --- |
| Order ID | رقم الطلب | 0042 |
| SKU | رمز الصنف | CTN-01 |
| Quantity | الكمية | 12 |

Match codes by order and SKU, regardless of row order. The digit option treats ٠٠٤٢ and 0042 as equal while preserving leading zeros. The checker flags duplicates and hides ambiguous quantities. Each list accepts 5,000 rows and one million UTF-16 code units. Quantities must be whole nonnegative safe integers. Export Excel workbooks as UTF-8 CSV or paste cells directly.

Processing happens on the device. Reports include order numbers and item codes. Use fictional examples for feedback.

## بالعربية

افتح **index.html** واضغط على «العربية». الصق الأعمدة مع العناوين أو افتح ملفين بصيغة CSV أو TSV بترميز UTF-8. وحّد وحدة القياس في القائمتين وأدخل الكميات أعداداً صحيحة.

يعتمد الفحص على رقم الطلب ورمز الصنف معاً. في المثال تغيّرت كمية الطلب ٠٠٤٢ من ١٢ إلى ١٠ كراتين. راجع البنود المكررة مع الموظف وتحقّق من حالة الطلب الغائب قبل اعتباره ملغى. تُجرى المقارنة على جهازك. يتضمّن التقرير المحفوظ أرقام الطلبات ورموز الأصناف.

## Rebuild and test

With Node.js 20 or later, run `node build.js` to generate **index.html**. Then run `node --test core.test.js controls.test.js` for the calculations and simulated controls.

The optional `node --test ui.test.js` requires Playwright and its Chromium binary. Set CHROMIUM to an existing executable when needed.

[MIT License](../LICENSE) · © 2026 Humoud Almunawer
