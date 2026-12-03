// ==========================================================
// sidebar.js - القائمة الجانبية لكل الصفحات (في مكان واحد)
//
// لتغيير القائمة: عدّل MENU هنا فقط.
// الملف لازم يتحمّل قبل site.js في كل صفحة.
// ==========================================================
(function () {
    "use strict";

    const aside = document.getElementById("sidebar");

    if (!aside) {
        return;
    }

    // اسم الصفحة الحالية، مثل: html-track.html
    const page = window.location.pathname.split("/").pop() || "home.html";

    // صفحات تتبع عنصراً آخر في القائمة
    const PAGE_ALIASES = { "exam.html": "assessment.html" };
    const currentPage = PAGE_ALIASES[page] || page;

    const MENU = [
        {
            links: [{ href: "home.html", text: "الرئيسية" }]
        },
        {
            title: "قسم التعلم",
            links: [
                { href: "html-track.html", text: "مسار HTML" },
                { href: "css-track.html", text: "مسار CSS" },
                { href: "js-track.html", text: "مسار JavaScript" },
                { href: "code-lab.html", text: "معمل الأكواد" }
            ]
        },
        {
            title: "التقدم",
            links: [{ href: "assessment.html", text: "التقييم الأسبوعي" }]
        },
        {
            title: "المساعدة",
            links: [{ href: "assistant.html", text: "المساعد الشخصي" }]
        }
    ];

    function element(tag, className, text) {
        const node = document.createElement(tag);

        if (className) {
            node.className = className;
        }

        if (text !== undefined) {
            node.textContent = text;
        }

        return node;
    }

    // ---------- Brand ----------
    const brand = element("div", "brand");
    brand.appendChild(element("h2", "", "Programming Education"));
    brand.appendChild(element("p", "", "منصتك لتعلم البرمجة خطوة بخطوة"));
    aside.appendChild(brand);

    // ---------- Navigation ----------
    const nav = element("nav");
    nav.setAttribute("aria-label", "القائمة الرئيسية");

    MENU.forEach(function (group) {
        if (group.title) {
            nav.appendChild(element("p", "nav-title", group.title));
        }

        const list = element("ul");

        group.links.forEach(function (link) {
            const item = element("li");
            const anchor = element("a", "", link.text);

            anchor.href = link.href;

            if (link.href === currentPage) {
                anchor.setAttribute("aria-current", "page");
            }

            item.appendChild(anchor);
            list.appendChild(item);
        });

        nav.appendChild(list);
    });

    aside.appendChild(nav);

    // ---------- Account box ----------
    const account = element("div", "sidebar-account");

    const name = element("p", "", "اسم المستخدم");
    name.id = "sidebar-username";
    account.appendChild(name);

    const levelLine = element("p", "", "المستوى: ");
    const level = element("span", "", "مبتدئ");
    level.id = "sidebar-level";
    levelLine.appendChild(level);
    account.appendChild(levelLine);

    const accountLink = element("a", "", "الحساب الشخصي");
    accountLink.href = "account.html";
    account.appendChild(accountLink);

    const logout = element("button", "", "تسجيل الخروج");
    logout.type = "button";
    logout.id = "logout-button";
    account.appendChild(logout);

    aside.appendChild(account);
})();