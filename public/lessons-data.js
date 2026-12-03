// ==========================================================
// lessons-data.js - قائمة دروس كل مسار
//
// لإضافة درس جاهز: غيّر ready: false إلى ready: true في سطره.
// (ملف الدرس لازم يكون موجود، مثل: html-lesson-5.html أو css-lesson-3.html)
// الوصف (desc) اختياري.
// ==========================================================
const TRACKS = {
    // ---------------- مسار HTML (28 درس) ----------------
    html: {
        summary: "تبدأ بك من الصفر وتنتهي بمشروع كامل من تصميمك.",
        units: [
            {
                title: "البداية",
                lessons: [
                    { number: 1, ready: true, title: "ما هي لغة HTML؟", desc: "التعريف ومعنى الاسم ومكانها في الويب، وأول ملف تكتبه في VS Code." },
                    { number: 2, ready: true, title: "أول صفحة HTML", desc: "نكتب صفحة كاملة ونفهم كل سطر فيها." },
                   { number: 3, ready: true, title: "الوسوم والعناصر والخصائص", desc: "أجزاء العنصر، وكيف نضيف له خصائص (Attributes)." },
                    { number: 4, ready: true, title: "هيكل الصفحة", desc: "عناصر head وbody وmeta ودور كل منها." },
                ]
            },
            {
                title: "النصوص",
                lessons: [
                    { number: 5, ready: true, title: "العناوين والفقرات", desc: "ترتيب العناوين من h1 إلى h6 وكتابة الفقرات." },
                    { number: 6, ready: true, title: "تنسيق النص", desc: "الوسوم strong وem وbr وhr وغيرها." },
                    { number: 7, ready: true, title: "القوائم", desc: "القوائم المرتبة وغير المرتبة والوصفية." },
                    { number: 8, ready: true, title: "الاقتباسات والكود والرموز الخاصة", desc: "وسوم blockquote وcode، والرموز الخاصة، والتعليقات." }
                ]
            },
            {
                title: "الروابط والوسائط",
                lessons: [
                    { number: 9, ready: true, title: "تنظيم ملفات المشروع والمسارات", desc: "المجلدات، والمسارات النسبية والمطلقة." },
                    { number: 10, ready: true, title: "الروابط", desc: "الربط بين الصفحات ومع المواقع الأخرى وأجزاء الصفحة." },
                    { number: 11, ready: true, title: "الصور", desc: "إضافة الصور، وخاصية alt، وأحجام الصور." },
                    { number: 12, ready: true, title: "الصوت والفيديو", desc: "تشغيل الملفات الصوتية والمرئية داخل الصفحة." },
                    { number: 13, ready: true, title: "تضمين المحتوى بـ iframe", desc: "عرض صفحة أو فيديو من مصدر آخر داخل صفحتك." }
                ]
            },
            {
                title: "الجداول",
                lessons: [
                    { number: 14, ready: true, title: "الجداول الأساسية", desc: "الوسوم table وtr وtd وth." },
                    { number: 15, ready: true, title: "جداول متقدمة", desc: "thead وtbody ودمج الخلايا بـ colspan وrowspan." }
                ]
            },
            {
                title: "النماذج",
                lessons: [
                    { number: 16, ready: true, title: "مقدمة النماذج", desc: "الوسوم form وinput وlabel." },
                    { number: 17, ready: true, title: "أنواع حقول الإدخال", desc: "نص وبريد وكلمة مرور وتاريخ وغيرها." },
                    { number: 18, ready: true, title: "textarea وselect والأزرار", desc: "النصوص الطويلة والقوائم المنسدلة والأزرار." },
                    { number: 19, ready: true, title: "التحقق من المدخلات", desc: "الخصائص required وpattern وmin وmax." },
                    { number: 20, ready: true, title: "تنظيم النماذج وإتاحتها", desc: "fieldset وlegend وربط كل حقل بعنوانه." }
                ]
            },
            {
                title: "هيكلة الصفحة",
                lessons: [
                    { number: 21, ready: true, title: "العناصر الدلالية", desc: "header وnav وmain وsection وarticle وfooter." },
                    { number: 22, ready: true, title: "div وspan وclass وid", desc: "تجميع العناصر وإعطاؤها أسماء." },
                    { number: 23, ready: true, title: "إتاحة الصفحة (Accessibility)", desc: "جعل الصفحة مناسبة لقارئات الشاشة وكل المستخدمين." },
                    { number: 24, ready: true, title: "تحسين محركات البحث (SEO)", desc: "العنوان والوصف والهيكل الجيد للصفحة." }
                ]
            },
            {
                title: "متقدم ومشاريع",
                lessons: [
                    { number: 25, ready: true, title: "عناصر تفاعلية", desc: "details وdialog وprogress وmeter." },
                    { number: 26, ready: true, title: "ربط HTML بـ CSS وJavaScript", desc: "ربط ملفات التنسيق والسكربت بالصفحة." },
                    { number: 27, ready: true, title: "مشروع: صفحة تعريف شخصية", desc: "نجمع ما تعلمناه في صفحة كاملة من تصميمك." },
                    { number: 28, ready: true, title: "مشروع نهائي: موقع صغير", desc: "موقع من عدة صفحات، ثم مراجعة عامة على المسار." }
                ]
            }
        ]
    },

    // ---------------- مسار CSS (45 درس) ----------------
    css: {
        summary: "من أول قاعدة تكتبها إلى تصميم صفحة كاملة متجاوبة مع الموبايل.",
        units: [
            {
                title: "البداية",
                lessons: [
                    { number: 1, ready: true, title: "ما هي CSS؟" },
                    { number: 2, ready: true, title: "طرق إضافة CSS" },
                    { number: 3, ready: true, title: "بنية القاعدة (محدد وخاصية وقيمة)" },
                    { number: 4, ready: true, title: "أدوات المطوّر وأخطاء المبتدئين" },
                    { number: 5, ready: true, title: "المحددات الأساسية (عنصر وclass وid)" }
                ]
            },
            {
                title: "الألوان والخلفيات",
                lessons: [
                    { number: 6, ready: true, title: "الألوان (اسم وhex وrgb وhsl)" },
                    { number: 7, ready: true, title: "الشفافية" },
                    { number: 8, ready: true, title: "الخلفيات" },
                    { number: 9, ready: true, title: "التدرجات" }
                ]
            },
            {
                title: "النصوص والخطوط",
                lessons: [
                    { number: 10, ready: true, title: "الخطوط وfont-family" },
                    { number: 11, ready: true, title: "حجم الخط ووزنه ونمطه" },
                    { number: 12, ready: true, title: "محاذاة النص والمسافات" },
                    { number: 13, ready: true, title: "زخرفة النص وظلاله وتحويله" },
                    { number: 14, ready: true, title: "خطوط جوجل والخطوط العربية" }
                ]
            },
            {
                title: "الوحدات",
                lessons: [
                    { number: 15, ready: true, title: "الوحدات المطلقة (px)" },
                    { number: 16, ready: true, title: "الوحدات النسبية (% وem وrem)" },
                    { number: 17, ready: true, title: "vw وvh ودوال calc وclamp" }
                ]
            },
            {
                title: "الصندوق",
                lessons: [
                    { number: 18, ready: true, title: "نموذج الصندوق" },
                    { number: 19, ready: true, title: "الهوامش" },
                    { number: 20, ready: true, title: "الحشو" },
                    { number: 21, ready: true, title: "الحدود والزوايا المستديرة" },
                    { number: 22, ready: true, title: "الظلال box-shadow" },
                    { number: 23, ready: true, title: "العرض والارتفاع وoverflow وbox-sizing" }
                ]
            },
            {
                title: "المحددات المتقدمة",
                lessons: [
                    { number: 24, ready: true, title: "المحددات المركّبة" },
                    { number: 25, ready: true, title: "محددات الخصائص" },
                    { number: 26, ready: true, title: "hover وfocus وactive" },
                    { number: 27, ready: true, title: "nth-child وأخواتها" },
                    { number: 28, ready: true, title: "::before و::after" },
                    { number: 29, ready: true, title: "الأولوية والوراثة" }
                ]
            },
            {
                title: "التخطيط",
                lessons: [
                    { number: 30, ready: true, title: "display" },
                    { number: 31, ready: true, title: "position (1)" },
                    { number: 32, ready: true, title: "position (2) وz-index" },
                    { number: 33, ready: true, title: "Flexbox: الأساسيات" },
                    { number: 34, ready: true, title: "Flexbox: المحاذاة" },
                    { number: 35, ready: true, title: "Flexbox: التحكم في العناصر" },
                    { number: 36, ready: true, title: "Grid: الأساسيات" },
                    { number: 37, ready: true, title: "Grid: الأعمدة والصفوف والمناطق" },
                    { number: 38, ready: true, title: "Grid: التجاوب التلقائي" }
                ]
            },
            {
                title: "التجاوب",
                lessons: [
                    { number: 39, ready: true, title: "viewport وMedia Queries" },
                    { number: 40, ready: true, title: "التصميم للموبايل أولاً" },
                    { number: 41, ready: true, title: "الصور والجداول المتجاوبة" }
                ]
            },
            {
                title: "الحركة والمشروع",
                lessons: [
                    { number: 42, ready: true, title: "transition" },
                    { number: 43, ready: true, title: "transform وanimation" },
                    { number: 44, ready: true, title: "متغيرات CSS والوضع الداكن" },
                    { number: 45, ready: true, title: "مشروع نهائي: صفحة بتصميم كامل" }
                ]
            }
        ]
    },

    // ---------------- مسار JavaScript (80 درس) ----------------
    js: {
        summary: "من أول سطر كود إلى مشاريع حقيقية تتفاعل مع المستخدم ومع الـ APIs.",
        units: [
            {
                title: "البداية",
                lessons: [
                    { number: 1, ready: true, title: "ما هي JavaScript؟" },
                    { number: 2, ready: true, title: "ربط JavaScript بالصفحة" },
                    { number: 3, ready: true, title: "console.log وأدوات المطوّر" },
                    { number: 4, ready: true, title: "المتغيرات var وlet وconst" },
                    { number: 5, ready: true, title: "أنواع البيانات" },
                    { number: 6, ready: true, title: "الصياغة والتعليقات وأخطاء المبتدئين" }
                ]
            },
            {
                title: "الأساسيات",
                lessons: [
                    { number: 7, ready: true, title: "العمليات الحسابية" },
                    { number: 8, ready: true, title: "عمليات المقارنة" },
                    { number: 9, ready: true, title: "العمليات المنطقية" },
                    { number: 10, ready: true, title: "تحويل الأنواع" },
                    { number: 11, ready: true, title: "الإدخال والإخراج (prompt وalert)" }
                ]
            },
            {
                title: "التحكم",
                lessons: [
                    { number: 12, ready: true, title: "if وelse" },
                    { number: 13, ready: true, title: "else if والشروط المتداخلة" },
                    { number: 14, ready: true, title: "switch" },
                    { number: 15, ready: true, title: "العامل الثلاثي والتقييم المختصر" },
                    { number: 16, ready: true, title: "حلقة for" },
                    { number: 17, ready: true, title: "حلقتا while وdo...while" },
                    { number: 18, ready: true, title: "break وcontinue والحلقات المتداخلة" }
                ]
            },
            {
                title: "الدوال",
                lessons: [
                    { number: 19, ready: true, title: "مقدمة الدوال" },
                    { number: 20, ready: true, title: "المعاملات والقيم المرجعة" },
                    { number: 21, ready: true, title: "النطاق (Scope)" },
                    { number: 22, ready: true, title: "الدوال التعبيرية والسهمية" },
                    { number: 23, ready: true, title: "الدوال كقيم (Callbacks)" },
                    { number: 24, ready: true, title: "الإغلاقات (Closures)" }
                ]
            },
            {
                title: "النصوص والأرقام",
                lessons: [
                    { number: 25, ready: true, title: "النصوص" },
                    { number: 26, ready: true, title: "دوال النصوص" },
                    { number: 27, ready: true, title: "Template Literals" },
                    { number: 28, ready: true, title: "الأرقام وكائن Math" },
                    { number: 29, ready: true, title: "الأرقام العشوائية" },
                    { number: 30, ready: true, title: "التواريخ (Date)" }
                ]
            },
            {
                title: "المصفوفات",
                lessons: [
                    { number: 31, ready: true, title: "مقدمة المصفوفات" },
                    { number: 32, ready: true, title: "الإضافة والحذف" },
                    { number: 33, ready: true, title: "البحث والفرز" },
                    { number: 34, ready: true, title: "forEach وfor...of" },
                    { number: 35, ready: true, title: "map" },
                    { number: 36, ready: true, title: "filter وreduce" },
                    { number: 37, ready: true, title: "النسخ وspread والمصفوفات المتعددة" }
                ]
            },
            {
                title: "الكائنات",
                lessons: [
                    { number: 38, ready: true, title: "مقدمة الكائنات" },
                    { number: 39, ready: true, title: "الدوال وthis" },
                    { number: 40, ready: true, title: "Destructuring" },
                    { number: 41, ready: true, title: "Spread وrest" },
                    { number: 42, ready: true, title: "JSON" },
                    { number: 43, ready: true, title: "keys وvalues وentries" }
                ]
            },
            {
                title: "DOM",
                lessons: [
                    { number: 44, ready: true, title: "ما هو DOM؟" },
                    { number: 45, ready: true, title: "اختيار العناصر" },
                    { number: 46, ready: true, title: "تعديل المحتوى" },
                    { number: 47, ready: true, title: "تعديل الخصائص والأنماط" },
                    { number: 48, ready: true, title: "classList" },
                    { number: 49, ready: true, title: "إنشاء العناصر وإضافتها" },
                    { number: 50, ready: true, title: "الحذف والتنقل بين العناصر" },
                    { number: 51, ready: true, title: "الأحداث الأساسية" },
                    { number: 52, ready: true, title: "كائن الحدث وEvent Delegation" }
                ]
            },
            {
                title: "النماذج",
                lessons: [
                    { number: 53, ready: true, title: "قراءة قيم النماذج" },
                    { number: 54, ready: true, title: "حدث submit" },
                    { number: 55, ready: true, title: "التحقق من المدخلات" },
                    { number: 56, ready: true, title: "رسائل الأخطاء" },
                    { number: 57, ready: true, title: "مشروع: نموذج تسجيل تفاعلي" }
                ]
            },
            {
                title: "التخزين",
                lessons: [
                    { number: 58, ready: true, title: "localStorage" },
                    { number: 59, ready: true, title: "sessionStorage" },
                    { number: 60, ready: true, title: "مشروع: حفظ بيانات التطبيق" }
                ]
            },
            {
                title: "الأخطاء",
                lessons: [
                    { number: 61, ready: true, title: "try وcatch" },
                    { number: 62, ready: true, title: "تنقيح الأخطاء (Debugging)" },
                    { number: 63, ready: true, title: "أخطاء شائعة وحلولها" }
                ]
            },
            {
                title: "البرمجة غير المتزامنة",
                lessons: [
                    { number: 64, ready: true, title: "المؤقتات setTimeout وsetInterval" },
                    { number: 65, ready: true, title: "المتزامن وغير المتزامن" },
                    { number: 66, ready: true, title: "Promises" },
                    { number: 67, ready: true, title: "async وawait" },
                    { number: 68, ready: true, title: "fetch والـ APIs" },
                    { number: 69, ready: true, title: "التعامل مع بيانات API" },
                    { number: 70, ready: true, title: "مشروع: تطبيق يقرأ من API" }
                ]
            },
            {
                title: "JavaScript حديثة",
                lessons: [
                    { number: 71, ready: true, title: "Modules" },
                    { number: 72, ready: true, title: "Classes" },
                    { number: 73, ready: true, title: "الوراثة" },
                    { number: 74, ready: true, title: "Map وSet" }
                ]
            },
            {
                title: "مشاريع",
                lessons: [
                    { number: 75, ready: true, title: "مشروع: قائمة مهام" },
                    { number: 76, ready: true, title: "مشروع: لعبة تخمين" },
                    { number: 77, ready: true, title: "مشروع: آلة حاسبة" },
                    { number: 78, ready: true, title: "مشروع: مؤقت وساعة" },
                    { number: 79, ready: true, title: "مشروع: تطبيق ملاحظات" },
                    { number: 80, ready: true, title: "مشروع نهائي ومراجعة" }
                ]
            }
        ]
    }
};