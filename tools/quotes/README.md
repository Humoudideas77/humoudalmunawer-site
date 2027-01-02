# Supplier Quote Comparator · مقارنة عروض المورّدين

[Open in English](https://humoudalmunawer.com/tools/quotes) · [افتح الأداة بالعربية](https://humoudalmunawer.com/tools/quotes#ar) · [All tools](https://humoudalmunawer.com/en/tools) · [كل الأدوات](https://humoudalmunawer.com/ar/tools)

Compare two suppliers by total cost when one quotes per carton and one per item. Open **index.html** offline and edit the sample. Buying 120 items as 10 cartons of 12 at KWD 6 each plus KWD 8 delivery costs KWD 68. Buying 120 individual items at KWD 0.550 with delivery included costs KWD 66.

The calculator rounds up whole packs, enforces the minimum pack count and adds delivery and fees once per order. Try 121 units to see how the extra carton affects cost per unit needed and cost per unit received. Surplus has no assumed resale value.

Enter net prices for the same product and destination. Use one unit per pack for individual items and zero delivery if included. Add applicable fees yourself. Compare delivery dates, quality and warranty separately.

## بالعربية

افتح **index.html** واضغط على «العربية». أدخل الكمية المطلوبة وعدد الوحدات في العبوة وسعرها والحد الأدنى لكل مورّد. إذا كان السعر للحبة، أدخل ١ في عدد الوحدات في العبوة. إذا كان التوصيل مشمولاً فأدخل ٠ في خانة التوصيل.

في مثال ١٢٠ وحدة تبلغ تكلفة العرض الأول ٦٨ ديناراً مع التوصيل، مقابل ٦٦ ديناراً للثاني. غيّر الكمية إلى ١٢١ لتلاحظ أثر شراء عبوة إضافية على المخزون.

استخدم عملة واحدة. اختيار الرمز لا يحوّل المبالغ. تُجرى الحسابات على جهازك. يشمل التقرير المحفوظ الأرقام التي أدخلتها.

## Formats and tests

The currency selector only changes labels. Use Arabic, Persian or Western digits, up to nine whole digits and six decimal places without grouping marks. Comparisons use exact arithmetic before display rounding. Values stay on your device. Saved reports include the inputs.

Run `node --test logic.test.js` with Node.js 20 or later. Tests cover arithmetic and simulated controls.

[MIT License](../LICENSE) · © 2026 Humoud Almunawer
