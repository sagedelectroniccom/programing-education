(function () {
    "use strict";

    const languageSelect = document.getElementById("assistant-language");
    const codeBox = document.getElementById("assistant-code");
    const checkButton = document.getElementById("assistant-check");
    const placeholder = document.getElementById("assistant-placeholder");
    const issuesList = document.getElementById("assistant-issues");

    if (!languageSelect || !codeBox || !checkButton || !placeholder || !issuesList) {
        return;
    }

    const DEFAULT_TEXT = placeholder.textContent;

    const LABELS = {
        error: "❌ خطأ",
        warning: "⚠️ تنبيه",
        tip: "💡 نصيحة"
    };

    const COLORS = {
        error: "#C53030",
        warning: "#D69E2E",
        tip: "#45BFA5"
    };

    function addLine(parent, text) {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        paragraph.style.marginTop = "4px";
        parent.appendChild(paragraph);
    }

    function render(issues, code) {
        const codeLines = code.split("\n");
        const counts = { error: 0, warning: 0, tip: 0 };

        issuesList.textContent = "";

        issues.forEach(function (issue) {
            counts[issue.severity]++;
        });

        if (issues.length === 0) {
            placeholder.textContent =
                "لم أجد أخطاء في هذا الكود. 🎉 تذكّر أن الفاحص يكتشف الأخطاء الشائعة فقط، فجرّب تشغيل الكود في معمل الأكواد للتأكد.";
            return;
        }

        placeholder.textContent =
            "نتيجة الفحص: " + counts.error + " أخطاء، " +
            counts.warning + " تنبيهات، " + counts.tip + " نصائح.";

        issues.forEach(function (issue) {
            const item = document.createElement("li");
            item.style.borderInlineStartColor = COLORS[issue.severity];

            const title = document.createElement("strong");
            title.style.display = "block";
            title.textContent =
                LABELS[issue.severity] +
                (issue.line ? " (السطر " + issue.line + ")" : "") +
                ": " + issue.title;
            item.appendChild(title);

            if (issue.line && codeLines[issue.line - 1] !== undefined) {
                const snippet = document.createElement("code");
                snippet.dir = "ltr";
                snippet.style.display = "block";
                snippet.style.marginTop = "6px";
                snippet.style.padding = "6px 10px";
                snippet.style.background = "#EAF8FF";
                snippet.style.borderRadius = "8px";
                snippet.style.fontFamily = "Consolas, 'Courier New', monospace";
                snippet.style.fontSize = "14px";
                snippet.style.whiteSpace = "pre-wrap";
                snippet.textContent = codeLines[issue.line - 1].trim().slice(0, 120);
                item.appendChild(snippet);
            }

            addLine(item, issue.explanation);
            addLine(item, "الحل: " + issue.fix);

            issuesList.appendChild(item);
        });
    }

    checkButton.addEventListener("click", function () {
        const code = codeBox.value;
        const issues = window.CodeChecker.check(languageSelect.value, code);

        render(issues, code);
    });

    // Clear the old report when the language changes
    languageSelect.addEventListener("change", function () {
        issuesList.textContent = "";
        placeholder.textContent = DEFAULT_TEXT;
    });
})();