(function () {
    "use strict";

    // ---------- Data ----------

    const CLOSING = { "(": ")", "[": "]", "{": "}" };
    const OPENING = { ")": "(", "]": "[", "}": "{" };

    const VOID_TAGS = [
        "area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr"
    ];

    const OPTIONAL_CLOSE_TAGS = [
        "p", "li", "dt", "dd", "tr", "td", "th", "option",
        "thead", "tbody", "tfoot"
    ];

    const OLD_TAGS = ["center", "font", "marquee", "big", "strike", "blink"];

    const JS_NAMES = [
        "getElementById", "getElementsByClassName", "getElementsByTagName",
        "querySelector", "querySelectorAll", "addEventListener",
        "removeEventListener", "createElement", "appendChild", "removeChild",
        "setAttribute", "getAttribute", "classList", "innerHTML",
        "textContent", "innerText", "preventDefault", "stopPropagation",
        "parseInt", "parseFloat", "toLowerCase", "toUpperCase", "toString",
        "forEach", "localStorage", "sessionStorage", "setTimeout",
        "setInterval", "console", "stringify"
    ];

    const CSS_PROPERTIES = [
        "align-content", "align-items", "align-self", "animation",
        "animation-delay", "animation-direction", "animation-duration",
        "animation-fill-mode", "animation-iteration-count", "animation-name",
        "animation-timing-function", "appearance", "aspect-ratio",
        "backdrop-filter", "background", "background-attachment",
        "background-clip", "background-color", "background-image",
        "background-position", "background-repeat", "background-size",
        "border", "border-bottom", "border-bottom-color",
        "border-bottom-left-radius", "border-bottom-right-radius",
        "border-bottom-style", "border-bottom-width", "border-collapse",
        "border-color", "border-inline-end", "border-inline-start",
        "border-left", "border-left-color", "border-left-style",
        "border-left-width", "border-radius", "border-right",
        "border-right-color", "border-right-style", "border-right-width",
        "border-spacing", "border-style", "border-top", "border-top-color",
        "border-top-left-radius", "border-top-right-radius",
        "border-top-style", "border-top-width", "border-width", "bottom",
        "box-shadow", "box-sizing", "caret-color", "clear", "color",
        "column-gap", "columns", "content", "cursor", "direction", "display",
        "fill", "filter", "flex", "flex-basis", "flex-direction", "flex-flow",
        "flex-grow", "flex-shrink", "flex-wrap", "float", "font",
        "font-family", "font-size", "font-style", "font-weight", "gap",
        "grid", "grid-area", "grid-auto-columns", "grid-auto-flow",
        "grid-auto-rows", "grid-column", "grid-gap", "grid-row",
        "grid-template", "grid-template-areas", "grid-template-columns",
        "grid-template-rows", "height", "inset", "inset-inline-end",
        "inset-inline-start", "justify-content", "justify-items",
        "justify-self", "left", "letter-spacing", "line-height", "list-style",
        "list-style-type", "margin", "margin-bottom", "margin-inline",
        "margin-left", "margin-right", "margin-top", "max-height",
        "max-width", "min-height", "min-width", "object-fit",
        "object-position", "opacity", "order", "outline", "outline-color",
        "outline-offset", "outline-style", "outline-width", "overflow",
        "overflow-x", "overflow-y", "padding", "padding-bottom",
        "padding-inline", "padding-left", "padding-right", "padding-top",
        "place-content", "place-items", "pointer-events", "position",
        "resize", "right", "row-gap", "scroll-behavior", "scroll-margin-top",
        "stroke", "text-align", "text-decoration", "text-indent",
        "text-overflow", "text-shadow", "text-transform", "top", "transform",
        "transition", "transition-delay", "transition-duration",
        "transition-property", "transition-timing-function", "user-select",
        "vertical-align", "visibility", "white-space", "width", "word-break",
        "word-spacing", "z-index"
    ];

    const LENGTH_PROPERTIES = [
        "width", "height", "min-width", "max-width", "min-height",
        "max-height", "margin", "margin-top", "margin-right",
        "margin-bottom", "margin-left", "padding", "padding-top",
        "padding-right", "padding-bottom", "padding-left", "font-size",
        "top", "right", "bottom", "left", "gap", "row-gap", "column-gap",
        "border-radius", "border-width", "letter-spacing"
    ];

    const SEVERITY_RANK = { error: 0, warning: 1, tip: 2 };

    // ---------- Helpers ----------

    function lineAt(text, index) {
        let line = 1;
        const limit = Math.min(index, text.length);

        for (let i = 0; i < limit; i++) {
            if (text[i] === "\n") {
                line++;
            }
        }

        return line;
    }

    // Replace every character except new lines with a space,
    // so positions and line numbers stay the same.
    function blank(text) {
        return text.replace(/[^\n]/g, " ");
    }

    function makeIssue(severity, line, title, explanation, fix) {
        return {
            severity: severity,
            line: line,
            title: title,
            explanation: explanation,
            fix: fix
        };
    }

    function distance(a, b) {
        const table = [];

        for (let i = 0; i <= a.length; i++) {
            table[i] = [i];
        }

        for (let j = 1; j <= b.length; j++) {
            table[0][j] = j;
        }

        for (let i = 1; i <= a.length; i++) {
            for (let j = 1; j <= b.length; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;

                table[i][j] = Math.min(
                    table[i - 1][j] + 1,
                    table[i][j - 1] + 1,
                    table[i - 1][j - 1] + cost
                );
            }
        }

        return table[a.length][b.length];
    }

    function closest(word, list) {
        const maxDistance = word.length <= 5 ? 1 : 2;
        let best = null;
        let bestDistance = maxDistance + 1;

        list.forEach(function (item) {
            const d = distance(word, item);

            if (d < bestDistance) {
                best = item;
                bestDistance = d;
            }
        });

        return best;
    }

    // ---------- Brackets (JavaScript and CSS) ----------

    function checkBrackets(code, language) {
        const issues = [];
        const stack = [];
        let i = 0;
        let line = 1;

        while (i < code.length) {
            const ch = code[i];
            const next = code[i + 1];

            if (ch === "\n") {
                line++;
                i++;
                continue;
            }

            // Block comments
            if (ch === "/" && next === "*") {
                const end = code.indexOf("*/", i + 2);
                const stop = end === -1 ? code.length : end + 2;
                line += (code.slice(i, stop).match(/\n/g) || []).length;
                i = stop;
                continue;
            }

            // Line comments (JavaScript only)
            if (language === "javascript" && ch === "/" && next === "/") {
                while (i < code.length && code[i] !== "\n") {
                    i++;
                }
                continue;
            }

            // Strings
            if (ch === '"' || ch === "'" || ch === "`") {
                const quote = ch;
                const startLine = line;
                let closed = false;

                i++;

                while (i < code.length) {
                    const c = code[i];

                    if (c === "\\") {
                        i += 2;
                        continue;
                    }

                    if (c === quote) {
                        closed = true;
                        i++;
                        break;
                    }

                    if (c === "\n") {
                        if (quote !== "`") {
                            break;
                        }
                        line++;
                    }

                    i++;
                }

                if (!closed) {
                    issues.push(makeIssue(
                        "error",
                        startLine,
                        "علامة تنصيص غير مغلقة",
                        "النص الذي بدأ بعلامة " + quote + " لم يُغلق.",
                        "أضف علامة التنصيص الناقصة في نهاية النص."
                    ));
                }

                continue;
            }

            if (ch === "(" || ch === "[" || ch === "{") {
                stack.push({ ch: ch, line: line });
            } else if (ch === ")" || ch === "]" || ch === "}") {
                if (stack.length === 0) {
                    issues.push(makeIssue(
                        "error",
                        line,
                        "الرمز " + ch + " زائد",
                        "هذا الرمز يغلق شيئاً لم يُفتح.",
                        "احذف الرمز " + ch + " أو أضف رمز الفتح " + OPENING[ch] + " المناسب قبله."
                    ));
                } else if (stack[stack.length - 1].ch !== OPENING[ch]) {
                    const top = stack[stack.length - 1];

                    issues.push(makeIssue(
                        "error",
                        line,
                        "الرمز " + ch + " في غير مكانه",
                        "الرمز " + top.ch + " المفتوح في السطر " + top.line + " لم يُغلق قبل هذا الرمز.",
                        "أغلق الرمز " + top.ch + " بالرمز " + CLOSING[top.ch] + " قبل هذا السطر."
                    ));

                    stack.pop();
                } else {
                    stack.pop();
                }
            }

            i++;
        }

        stack.forEach(function (open) {
            issues.push(makeIssue(
                "error",
                open.line,
                "الرمز " + open.ch + " لم يُغلق",
                "الرمز " + open.ch + " المفتوح في السطر " + open.line + " ليس له إغلاق.",
                "أضف الرمز " + CLOSING[open.ch] + " في المكان المناسب."
            ));
        });

        return issues;
    }

    // ---------- JavaScript ----------

    function maskJs(code) {
        return code.replace(
            /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`/g,
            blank
        );
    }

    function explainSyntaxError(error) {
        const message = String(error && error.message);
        const raw = " (رسالة المتصفح: " + message + ")";

        const rules = [
            {
                test: /Unexpected end of input/i,
                title: "الكود انتهى فجأة",
                explanation: "ينقص جزء في آخر الكود، مثل قوس أو علامة تنصيص غير مغلقة.",
                fix: "راجع آخر الكود وتأكد أن كل { و ( و [ له إغلاق."
            },
            {
                test: /Invalid or unexpected token/i,
                title: "رمز غير صالح",
                explanation: "في الكود رمز غريب أو علامة تنصيص غير مغلقة.",
                fix: "ابحث عن علامة تنصيص ناقصة أو حرف غريب نسخته بالخطأ."
            },
            {
                test: /missing \) after argument list/i,
                title: "قوس الإغلاق ناقص في استدعاء دالة",
                explanation: "استدعاء الدالة ناقصه قوس إغلاق أو فاصلة بين القيم.",
                fix: "تأكد أن القيم داخل الأقواس بينها فواصل، وأن القوس ) موجود في النهاية."
            },
            {
                test: /Unexpected identifier|missing ; before statement/i,
                title: "كلمة في غير مكانها",
                explanation: "غالباً نسيت فاصلة منقوطة ; أو عامل (مثل +) أو فاصلة بين عنصرين.",
                fix: "راجع السطر المذكور وما قبله، وأضف الرمز الناقص بين الكلمتين."
            },
            {
                test: /Unexpected (string|number)/i,
                title: "نص أو رقم في غير مكانه",
                explanation: "جاء نص أو رقم في مكان لا يصح فيه، غالباً بسبب فاصلة أو عامل ناقص.",
                fix: "أضف الفاصلة أو العامل (مثل +) بين القيمتين."
            },
            {
                test: /Unexpected token/i,
                title: "رمز غير متوقع",
                explanation: "ظهر رمز في مكان لا يصح فيه، مثل قوس أو فاصلة زايدة أو ناقصة.",
                fix: "راجع الأقواس والفواصل والفواصل المنقوطة حول السطر المذكور."
            },
            {
                test: /already been declared/i,
                title: "متغير معرّف مرتين",
                explanation: "استخدمت let أو const لنفس الاسم أكثر من مرة.",
                fix: "غيّر اسم أحد المتغيرين، أو احذف let/const من المرة الثانية."
            },
            {
                test: /Missing initializer in const/i,
                title: "const من غير قيمة",
                explanation: "المتغير المعرّف بـ const لازم تعطيه قيمة وقت التعريف.",
                fix: "اكتب قيمة بعد الاسم، مثل: const name = \"Ali\";"
            }
        ];

        for (let i = 0; i < rules.length; i++) {
            if (rules[i].test.test(message)) {
                return makeIssue(
                    "error",
                    null,
                    rules[i].title,
                    rules[i].explanation + raw,
                    rules[i].fix
                );
            }
        }

        return makeIssue(
            "error",
            null,
            "خطأ في كتابة الكود",
            "المتصفح لم يستطع قراءة الكود." + raw,
            "راجع الكود جملة جملة، وابحث عن رمز ناقص أو زائد."
        );
    }

    function checkJavaScript(code) {
        const issues = [];
        const masked = maskJs(code);

        // 1) Brackets and strings
        const bracketIssues = checkBrackets(code, "javascript");
        bracketIssues.forEach(function (item) {
            issues.push(item);
        });

        // 2) Syntax (the code is only compiled, it is never run)
        if (bracketIssues.length === 0) {
            try {
                new Function(code);
            } catch (error) {
                issues.push(explainSyntaxError(error));
            }
        }

        // 3) Misspelled method and property names
        const memberPattern = /\.\s*([A-Za-z_$][\w$]*)/g;
        const seen = {};
        let member;

        while ((member = memberPattern.exec(masked)) !== null) {
            const name = member[1];

            if (JS_NAMES.indexOf(name) !== -1) {
                continue;
            }

            const line = lineAt(masked, member.index);
            const key = name + ":" + line;

            if (seen[key]) {
                continue;
            }
            seen[key] = true;

            const sameLetters = JS_NAMES.find(function (item) {
                return item.toLowerCase() === name.toLowerCase();
            });

            if (sameLetters) {
                issues.push(makeIssue(
                    "error",
                    line,
                    "حالة الأحرف غلط في " + name,
                    "JavaScript يفرّق بين الأحرف الكبيرة والصغيرة، والاسم الصحيح مختلف قليلاً.",
                    "اكتب: " + sameLetters
                ));
            } else if (name.length >= 6) {
                const suggestion = closest(name, JS_NAMES);

                if (suggestion) {
                    issues.push(makeIssue(
                        "warning",
                        line,
                        "هل كتبت " + name + " بالخطأ؟",
                        "هذا الاسم قريب جداً من اسم معروف في JavaScript.",
                        "ربما تقصد: " + suggestion
                    ));
                }
            }
        }

        // 4) "=" instead of "==" inside a condition
        const conditionPattern = /\b(?:if|while)\s*\(([^()]*)\)/g;
        let condition;

        while ((condition = conditionPattern.exec(masked)) !== null) {
            if (/(^|[^=!<>])=(?![=>])/.test(condition[1])) {
                issues.push(makeIssue(
                    "warning",
                    lineAt(masked, condition.index),
                    "استخدمت = داخل الشرط",
                    "العلامة = تعطي قيمة للمتغير، لكنها لا تقارن. الشرط سيتغير شكله ولن يعمل كما تتوقع.",
                    "استخدم === للمقارنة، مثل: if (x === 5)"
                ));
            }
        }

        // 5) Tips
        const varMatch = /\bvar\s+[A-Za-z_$]/.exec(masked);

        if (varMatch) {
            issues.push(makeIssue(
                "tip",
                lineAt(masked, varMatch.index),
                "الأفضل استخدام let أو const",
                "الكلمة var قديمة، وتتصرف بشكل غريب أحياناً.",
                "استخدم const للقيم التي لا تتغير، و let للقيم التي تتغير."
            ));
        }

        const looseMatch = /[^=!<>]==[^=]/.exec(masked);

        if (looseMatch) {
            issues.push(makeIssue(
                "tip",
                lineAt(masked, looseMatch.index),
                "الأفضل استخدام === بدل ==",
                "العلامة == تحوّل الأنواع قبل المقارنة (مثل 5 و \"5\")، وقد تعطي نتائج غير متوقعة.",
                "استخدم === لمقارنة القيمة والنوع معاً."
            ));
        }

        return issues;
    }

    // ---------- CSS ----------

    function checkCss(code) {
        const issues = [];
        const clean = code.replace(/\/\*[\s\S]*?\*\//g, blank);

        checkBrackets(clean, "css").forEach(function (item) {
            issues.push(item);
        });

        const blockPattern = /([^{}]*)\{([^{}]*)\}/g;
        let block;

        while ((block = blockPattern.exec(clean)) !== null) {
            const selector = block[1].trim();
            const bodyStart = block.index + block[1].length + 1;
            const body = block[2];

            if (!selector) {
                issues.push(makeIssue(
                    "error",
                    lineAt(clean, bodyStart),
                    "قاعدة CSS من غير محدد",
                    "كتبت { } من غير أن تحدد العنصر الذي تريد تنسيقه.",
                    "اكتب اسم العنصر قبل القوس، مثل: h1 { ... }"
                ));
            }

            let offset = 0;

            body.split(";").forEach(function (part) {
                const leading = part.length - part.trimStart().length;
                const start = bodyStart + offset + leading;
                offset += part.length + 1;

                const declaration = part.trim();

                if (!declaration) {
                    return;
                }

                const line = lineAt(clean, start);
                const colon = declaration.indexOf(":");

                if (colon === -1) {
                    issues.push(makeIssue(
                        "error",
                        line,
                        "نقصت النقطتان : ",
                        "الجملة \"" + declaration.slice(0, 40) + "\" ليست خاصية CSS كاملة.",
                        "اكتب الخاصية ثم : ثم القيمة، مثل: color: red;"
                    ));
                    return;
                }

                const property = declaration.slice(0, colon).trim().toLowerCase();
                const value = declaration.slice(colon + 1).trim();

                // Misspelled property
                if (
                    /^[a-z-]+$/.test(property) &&
                    property.charAt(0) !== "-" &&
                    CSS_PROPERTIES.indexOf(property) === -1
                ) {
                    const suggestion = closest(property, CSS_PROPERTIES);

                    if (suggestion) {
                        issues.push(makeIssue(
                            "error",
                            line,
                            "الخاصية " + property + " مكتوبة غلط",
                            "لا توجد خاصية بهذا الاسم في CSS، فسيتجاهلها المتصفح.",
                            "ربما تقصد: " + suggestion
                        ));
                    }
                }

                // Missing semicolon between two declarations
                const breakMatch = /\n\s*[a-zA-Z-]+\s*:/.exec(declaration);

                if (breakMatch) {
                    const problemLine = line + declaration.slice(0, breakMatch.index).split("\n").length - 1;

                    issues.push(makeIssue(
                        "error",
                        problemLine,
                        "فاصلة منقوطة ; ناقصة",
                        "الخاصية في هذا السطر لم تنتهِ بـ ; فالمتصفح يقرأ السطر التالي كأنه جزء منها.",
                        "أضف ; في آخر هذا السطر."
                    ));
                    return;
                }

                if (!value) {
                    issues.push(makeIssue(
                        "warning",
                        line,
                        "الخاصية " + property + " من غير قيمة",
                        "كتبت اسم الخاصية ولم تكتب القيمة بعد النقطتين.",
                        "اكتب قيمة بعد : ، مثل: " + property + ": 10px;"
                    ));
                    return;
                }

                // Hex colors
                const hexColors = value.match(/#[0-9a-fA-F]+(?![0-9a-zA-Z])/g) || [];

                hexColors.forEach(function (hex) {
                    const length = hex.length - 1;

                    if ([3, 4, 6, 8].indexOf(length) === -1) {
                        issues.push(makeIssue(
                            "warning",
                            line,
                            "اللون " + hex + " غير صحيح",
                            "اللون بنظام hex لازم يكون 3 أو 6 خانات بعد علامة #.",
                            "مثال: #fff أو #1F6F66"
                        ));
                    }
                });

                // Number without a unit
                if (LENGTH_PROPERTIES.indexOf(property) !== -1) {
                    const missingUnit = value.split(/\s+/).some(function (token) {
                        return /^-?\d*\.?\d+$/.test(token) && parseFloat(token) !== 0;
                    });

                    if (missingUnit) {
                        issues.push(makeIssue(
                            "warning",
                            line,
                            "الرقم في " + property + " من غير وحدة",
                            "في CSS لازم تكتب وحدة بعد الرقم، وإلا سيتجاهل المتصفح القيمة.",
                            "مثال: " + property + ": " + value.replace(/(\d)(?=\s|$)/g, "$1px")
                        ));
                    }
                }
            });
        }

        return issues;
    }

    // ---------- HTML ----------

    function checkHtml(code) {
        const issues = [];

        // Hide comments and the content of <script> and <style>
        let masked = code.replace(/<!--[\s\S]*?-->/g, blank);
        masked = masked.replace(
            /(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi,
            function (all, open, name, inner, close) {
                return open + blank(inner) + close;
            }
        );

        const tagPattern = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
        const stack = [];
        const ids = {};
        let tag;

        function reportUnclosed(open, before) {
            const optional = OPTIONAL_CLOSE_TAGS.indexOf(open.name) !== -1;
            const where = before ? " قبل " + before : "";

            issues.push(makeIssue(
                optional ? "warning" : "error",
                open.line,
                "الوسم <" + open.name + "> لم يُغلق",
                "الوسم <" + open.name + "> المفتوح في السطر " + open.line + " ليس له وسم إغلاق" + where + ".",
                "أضف </" + open.name + "> في المكان المناسب."
            ));
        }

        while ((tag = tagPattern.exec(masked)) !== null) {
            const isClosing = tag[1] === "/";
            const name = tag[2].toLowerCase();
            const attributes = tag[3];
            const line = lineAt(masked, tag.index);

            if (isClosing) {
                if (VOID_TAGS.indexOf(name) !== -1) {
                    continue;
                }

                let position = -1;

                for (let k = stack.length - 1; k >= 0; k--) {
                    if (stack[k].name === name) {
                        position = k;
                        break;
                    }
                }

                if (position === -1) {
                    issues.push(makeIssue(
                        "error",
                        line,
                        "وسم الإغلاق </" + name + "> زائد",
                        "هذا الوسم يغلق شيئاً لم يُفتح.",
                        "احذفه، أو أضف الوسم <" + name + "> المناسب قبله."
                    ));
                    continue;
                }

                for (let k = stack.length - 1; k > position; k--) {
                    reportUnclosed(stack[k], "</" + name + ">");
                }

                stack.length = position;
                continue;
            }

            // Opening tags
            if (OLD_TAGS.indexOf(name) !== -1) {
                issues.push(makeIssue(
                    "warning",
                    line,
                    "الوسم <" + name + "> قديم",
                    "هذا الوسم لم يعد مستخدماً في HTML الحديث.",
                    "استخدم CSS لتنسيق الشكل بدل هذا الوسم."
                ));
            }

            if (name === "img" && !/\balt\s*=/i.test(attributes)) {
                issues.push(makeIssue(
                    "warning",
                    line,
                    "الصورة من غير alt",
                    "الخاصية alt تصف الصورة لمن لا يراها، وتظهر لو فشل تحميلها.",
                    "أضف alt, مثل: <img src=\"photo.png\" alt=\"وصف الصورة\">"
                ));
            }

            const idMatch = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attributes);

            if (idMatch) {
                const idValue = idMatch[1] || idMatch[2] || idMatch[3];

                if (ids[idValue]) {
                    issues.push(makeIssue(
                        "error",
                        line,
                        "الـ id \"" + idValue + "\" مكرر",
                        "نفس الـ id مستخدم أيضاً في السطر " + ids[idValue] + "، والـ id لازم يكون فريداً.",
                        "غيّر الـ id في أحد العنصرين."
                    ));
                } else {
                    ids[idValue] = line;
                }
            }

            const bare = attributes.replace(/"[^"]*"|'[^']*'/g, "\"\"");

            if (/\s[\w:-]+\s*=\s*[^"'\s>][^\s>]*/.test(bare)) {
                issues.push(makeIssue(
                    "warning",
                    line,
                    "قيمة خاصية من غير علامات تنصيص",
                    "قيمة الخاصية في الوسم <" + name + "> مكتوبة من غير \" \"، وقد تتكسر لو فيها مسافة.",
                    "اكتب القيمة بين علامتي تنصيص، مثل: href=\"page.html\""
                ));
            }

            if (VOID_TAGS.indexOf(name) === -1 && !/\/\s*$/.test(attributes)) {
                stack.push({ name: name, line: line });
            }
        }

        stack.forEach(function (open) {
            reportUnclosed(open, "");
        });

        // Whole-page checks (only when the code looks like a full page)
        const isFullPage = /<html[\s>]/i.test(masked) || /<head[\s>]/i.test(masked);

        if (isFullPage) {
            if (!/<!doctype\s+html/i.test(masked)) {
                issues.push(makeIssue(
                    "warning",
                    1,
                    "ينقص <!DOCTYPE html>",
                    "هذا السطر يخبر المتصفح أنك تكتب HTML الحديث.",
                    "اكتب <!DOCTYPE html> في أول سطر."
                ));
            }

            const htmlTag = /<html\b([^>]*)>/i.exec(masked);

            if (htmlTag && !/\blang\s*=/i.test(htmlTag[1])) {
                issues.push(makeIssue(
                    "warning",
                    lineAt(masked, htmlTag.index),
                    "الوسم <html> من غير lang",
                    "الخاصية lang تحدد لغة الصفحة، وتفيد قارئات الشاشة ومحركات البحث.",
                    "اكتب مثلاً: <html lang=\"ar\">"
                ));
            }

            if (!/<title[\s>]/i.test(masked)) {
                issues.push(makeIssue(
                    "warning",
                    null,
                    "الصفحة من غير <title>",
                    "العنوان هو ما يظهر في تبويب المتصفح.",
                    "أضف <title>عنوان الصفحة</title> داخل <head>."
                ));
            }

            if (!/<meta[^>]*charset/i.test(masked)) {
                issues.push(makeIssue(
                    "warning",
                    null,
                    "ينقص تحديد الترميز charset",
                    "من غير الترميز قد تظهر الحروف العربية بشكل غريب.",
                    "أضف <meta charset=\"UTF-8\"> داخل <head>."
                ));
            }

            if (!/<meta[^>]*viewport/i.test(masked)) {
                issues.push(makeIssue(
                    "tip",
                    null,
                    "ينقص وسم viewport",
                    "من غيره لن تظهر الصفحة بشكل مناسب على الموبايل.",
                    "أضف <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"> داخل <head>."
                ));
            }
        }

        return issues;
    }

    // ---------- Public API ----------

    function check(language, code) {
        if (!code || !code.trim()) {
            return [makeIssue(
                "tip",
                null,
                "المربع فارغ",
                "لم تكتب أي كود بعد.",
                "اكتب أو الصق الكود ثم اضغط «افحص الكود»."
            )];
        }

        let issues = [];

        if (language === "html") {
            issues = checkHtml(code);
        } else if (language === "css") {
            issues = checkCss(code);
        } else if (language === "javascript") {
            issues = checkJavaScript(code);
        }

        issues.sort(function (a, b) {
            if (SEVERITY_RANK[a.severity] !== SEVERITY_RANK[b.severity]) {
                return SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
            }

            return (a.line || 0) - (b.line || 0);
        });

        return issues;
    }

    window.CodeChecker = { check: check };
})();