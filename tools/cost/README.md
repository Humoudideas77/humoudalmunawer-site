# Cost per Accepted AI Result · تكلفة كل نتيجة مقبولة من الذكاء الاصطناعي

[Open in English](https://humoudalmunawer.com/tools/cost) · [افتح الأداة بالعربية](https://humoudalmunawer.com/tools/cost#ar) · [All tools](https://humoudalmunawer.com/en/tools) · [كل الأدوات](https://humoudalmunawer.com/ar/tools)

Compare the cost of two workflows on the same batch. Include the first attempt, retries, other charges and human review. Divide the total by the number of results you accept. A workflow with zero accepted results still has a batch cost and cannot be ranked by cost per accepted result.

Open **index.html** offline and edit the sample. For 100 tasks, A costs KWD 6 for first attempts, KWD 2 for retries and KWD 12 for one hour of review. The total is KWD 20. With 80 accepted outputs, that is KWD 0.250 each. In the same example B costs KWD 17 for 95 accepted outputs, or about KWD 0.179 each.

Use the same quality threshold, currency and number of tasks. Count one accepted output at most per task. Use total minutes and costs for the entire batch, including failures.

## بالعربية

افتح **index.html** واضغط على «العربية». قارن الطريقتين على المهام نفسها وبمعيار قبول موحّد. أدخل تكاليف المحاولات الأولى والإعادات والمصاريف الأخرى وإجمالي دقائق المراجعة.

في المثال تبلغ تكلفة الدفعة الأولى ٢٠ ديناراً مقابل ٨٠ نتيجة مقبولة، أي ٠٫٢٥٠ دينار للنتيجة. إذا لم تُقبل أي نتيجة، يظهر إجمالي الإنفاق وتبقى تكلفة النتيجة المقبولة غير محددة.

استخدم عملة واحدة. اختيار الرمز لا يحوّل المبالغ. تُجرى الحسابات على جهازك. يشمل التقرير المحفوظ الأرقام التي أدخلتها.

## Formats and tests

The currency selector only changes labels. Use Arabic, Persian or Western digits, up to nine whole digits and six decimal places without grouping marks. Comparisons use exact arithmetic before display rounding. Values stay on your device. Saved reports include the inputs.

Run `node --test logic.test.js` with Node.js 20 or later. Tests cover arithmetic and simulated controls.

[MIT License](../LICENSE) · © 2026 Humoud Almunawer
