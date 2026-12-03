(function () {
    "use strict";

    const htmlBox = document.getElementById("html-code");
    const cssBox = document.getElementById("css-code");
    const jsBox = document.getElementById("js-code");

    const runButton = document.getElementById("run-button");
    const checkButton = document.getElementById("check-button");
    const resetButton = document.getElementById("reset-button");

    const previewFrame = document.getElementById("preview-frame");
    const consoleOutput = document.getElementById("console-output");

    const reportSummary = document.getElementById("lab-summary");
    const issuesList = document.getElementById("lab-issues");

    const defaults = {
        html: htmlBox.value,
        css: cssBox.value,
        js: jsBox.value
    };

    const DEFAULT_SUMMARY = reportSummary.textContent;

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

    const SEVERITY_RANK = { error: 0, warning: 1, tip: 2 };

    // Runs inside the preview and sends console messages and errors to this page
    const BRIDGE = `
(function () {
    function send(type, text) {
        parent.postMessage({ source: "code-lab", type: type, text: text }, "*");
    }

    function format(args) {
        return Array.prototype.map.call(args, function (item) {
            if (typeof item === "object" && item !== null) {
                try { return JSON.stringify(item); } catch (e) { return String(item); }
            }
            return String(item);
        }).join(" ");
    }

    ["log", "info", "warn", "error"].forEach(function (method) {
        var original = console[method];

        console[method] = function () {
            send(method, format(arguments));
            original.apply(console, arguments);
        };
    });

    window.addEventListener("error", function (event) {
        send("error", event.message);
    });

    window.addEventListener("unhandledrejection", function (event) {
        send("error", String(event.reason));
    });
})();
`;

    // ---------- Console ----------

    const emptyNote = document.createElement("span");
    emptyNote.className = "console-empty";
    emptyNote.dir = "auto";
    emptyNote.textContent = "لا توجد مخرجات بعد. استخدم console.log() في كود JavaScript.";

    function clearConsole() {
        consoleOutput.textContent = "";
        consoleOutput.appendChild(emptyNote);
    }

    function addConsoleLine(type, text) {
        if (emptyNote.parentNode) {
            emptyNote.remove();
        }

        const line = document.createElement("span");
        const prefix = type === "error" ? "❌ " : type === "warn" ? "⚠️ " : "› ";

        line.className = "console-line" + (type === "error" ? " error" : type === "warn" ? " warn" : "");
        line.dir = "auto";
        line.textContent = prefix + text;

        consoleOutput.appendChild(line);
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    window.addEventListener("message", function (event) {
        if (event.source !== previewFrame.contentWindow) {
            return;
        }

        const data = event.data;

        if (!data || data.source !== "code-lab") {
            return;
        }

        addConsoleLine(data.type, String(data.text));
    });

    // ---------- Run ----------

    function buildDocument(html, css, js) {
        const styleTag = "<style>\n" + css + "\n</style>";
        const safeJs = js.replace(/<\/script/gi, "<\\/script");
        const scripts = "<script>" + BRIDGE + "<\/script>" + "<script>\n" + safeJs + "\n<\/script>";

        // The student wrote a full page
        if (/<html[\s>]/i.test(html)) {
            let result = html;

            result = /<\/head>/i.test(result)
                ? result.replace(/<\/head>/i, function () { return styleTag + "</head>"; })
                : styleTag + result;

            result = /<\/body>/i.test(result)
                ? result.replace(/<\/body>/i, function () { return scripts + "</body>"; })
                : result + scripts;

            return result;
        }

        return (
            "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">" +
            styleTag +
            "</head><body>" +
            html +
            scripts +
            "</body></html>"
        );
    }

    function runCode() {
        clearConsole();
        previewFrame.srcdoc = buildDocument(htmlBox.value, cssBox.value, jsBox.value);
    }

    // ---------- Check ----------

    function checkAll() {
        issuesList.textContent = "";

        if (!window.CodeChecker) {
            reportSummary.textContent = "تعذّر تحميل الفاحص. حدّث الصفحة وجرّب مرة أخرى.";
            return;
        }

        const parts = [
            { key: "html", name: "HTML", code: htmlBox.value },
            { key: "css", name: "CSS", code: cssBox.value },
            { key: "javascript", name: "JavaScript", code: jsBox.value }
        ];

        const all = [];
        let checked = 0;

        parts.forEach(function (part) {
            if (!part.code.trim()) {
                return;
            }

            checked++;

            window.CodeChecker.check(part.key, part.code).forEach(function (issue) {
                issue.languageName = part.name;
                issue.codeLines = part.code.split("\n");
                all.push(issue);
            });
        });

        if (checked === 0) {
            reportSummary.textContent = "المحررات فارغة. اكتب كوداً أولاً ثم اضغط «افحص الكود».";
            return;
        }

        all.sort(function (a, b) {
            return SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
        });

        if (all.length === 0) {
            reportSummary.textContent =
                "لم أجد أخطاء في الأكواد. 🎉 شغّل الكود وشاهد النتيجة للتأكد أنها كما تتوقع.";
            return;
        }

        const counts = { error: 0, warning: 0, tip: 0 };

        all.forEach(function (issue) {
            counts[issue.severity]++;
        });

        reportSummary.textContent =
            "نتيجة الفحص: " + counts.error + " أخطاء، " +
            counts.warning + " تنبيهات، " + counts.tip + " نصائح.";

        all.forEach(function (issue) {
            const item = document.createElement("li");
            item.style.borderInlineStartColor = COLORS[issue.severity];

            const title = document.createElement("strong");
            title.style.display = "block";
            title.textContent =
                LABELS[issue.severity] + " [" + issue.languageName +
                (issue.line ? "، السطر " + issue.line : "") + "]: " + issue.title;
            item.appendChild(title);

            if (issue.line && issue.codeLines[issue.line - 1] !== undefined) {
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
                snippet.textContent = issue.codeLines[issue.line - 1].trim().slice(0, 120);

                item.appendChild(snippet);
            }

            [issue.explanation, "الحل: " + issue.fix].forEach(function (text) {
                const paragraph = document.createElement("p");

                paragraph.style.marginTop = "4px";
                paragraph.textContent = text;
                item.appendChild(paragraph);
            });

            issuesList.appendChild(item);
        });
    }

    // ---------- Reset ----------

    function resetAll() {
        htmlBox.value = defaults.html;
        cssBox.value = defaults.css;
        jsBox.value = defaults.js;

        issuesList.textContent = "";
        reportSummary.textContent = DEFAULT_SUMMARY;

        runCode();
    }

    // ---------- Events ----------

    runButton.addEventListener("click", runCode);
    checkButton.addEventListener("click", checkAll);
    resetButton.addEventListener("click", resetAll);

    [htmlBox, cssBox, jsBox].forEach(function (box) {
        box.addEventListener("keydown", function (event) {
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                runCode();
            }
        });
    });

    // Show the starter code result when the page opens
    runCode();
})();