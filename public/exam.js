(function () {
    "use strict";

    function byId(id) {
        return document.getElementById(id);
    }

    const TRACK_NAMES = { html: "HTML", css: "CSS", js: "JavaScript" };
    const NETWORK_ERROR = "تعذّر الاتصال بالسيرفر. حاول مرة أخرى.";

    const assessmentId = new URLSearchParams(window.location.search).get("id") || "";

    const title = byId("exam-title");
    const intro = byId("exam-intro");
    const status = byId("exam-status");
    const form = byId("exam-form");
    const questionsBox = byId("exam-questions");
    const submitButton = byId("exam-submit");
    const message = byId("exam-message");
    const resultBox = byId("exam-result");

    let questions = [];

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

    function answeredCount() {
        return questionsBox.querySelectorAll("input:checked").length;
    }

    function updateMessage() {
        message.className = "exam-message";
        message.textContent = "أجبت عن " + answeredCount() + " من " + questions.length + " أسئلة.";
    }

    // ---------- Show the questions ----------

    function renderExam(data) {
        questions = data.questions;

        title.textContent =
            "التقييم الأسبوعي " + data.number + " · مسار " + (TRACK_NAMES[data.track] || data.track);

        intro.textContent =
            "يغطي الدروس " + data.fromLesson + " إلى " + data.toLesson + ". " +
            questions.length + " أسئلة، وكل إجابة صحيحة بـ " + data.xpPerCorrect + " نقاط خبرة.";

        status.textContent = "";

        questions.forEach(function (item, index) {
            const fieldset = element("fieldset", "exam-question");
            fieldset.appendChild(element("legend", "", (index + 1) + ". " + item.q));

            const options = element("div", "exam-options");

            item.options.forEach(function (optionText, optionIndex) {
                const label = element("label", "exam-option");

                const input = document.createElement("input");
                input.type = "radio";
                input.name = "question-" + index;
                input.value = String(optionIndex);

                const text = element("span", "", optionText);
                text.dir = "auto";

                input.addEventListener("change", function () {
                    options.querySelectorAll(".exam-option").forEach(function (other) {
                        other.classList.remove("selected");
                    });

                    label.classList.add("selected");
                    updateMessage();
                });

                label.appendChild(input);
                label.appendChild(text);
                options.appendChild(label);
            });

            fieldset.appendChild(options);
            fieldset.appendChild(element("p", "exam-feedback"));
            questionsBox.appendChild(fieldset);
        });

        form.hidden = false;
        updateMessage();
    }

    // ---------- Show the result ----------

    function showResult(data) {
        const fieldsets = questionsBox.querySelectorAll(".exam-question");

        data.results.forEach(function (item, index) {
            const fieldset = fieldsets[index];

            fieldset.querySelectorAll(".exam-option").forEach(function (label, optionIndex) {
                label.querySelector("input").disabled = true;

                if (optionIndex === item.answer) {
                    label.classList.add("correct");
                } else if (optionIndex === item.chosen) {
                    label.classList.add("wrong");
                }
            });

            const feedback = fieldset.querySelector(".exam-feedback");
            feedback.className = "exam-feedback " + (item.correct ? "ok" : "no");
            feedback.textContent = (item.correct ? "✓ إجابة صحيحة. " : "✗ إجابة خاطئة. ") + (item.explain || "");
        });

        submitButton.hidden = true;
        message.textContent = "";

        resultBox.textContent = "";
        resultBox.appendChild(element("strong", "", "نتيجتك: " + data.score + " من " + data.total));

        if (data.earnedXp > 0) {
            resultBox.appendChild(element("p", "", "حصلت على " + data.earnedXp + " XP 🎉"));
        } else {
            resultBox.appendChild(
                element("p", "", "لم تحصل على نقاط جديدة، لأن أعلى درجة سابقة لك أعلى أو تساوي هذه النتيجة.")
            );
        }

        resultBox.appendChild(element("p", "", "أعلى درجة لك: " + data.bestScore + " من " + data.total));

        const actions = element("div", "exam-actions");

        const retry = element("button", "btn-primary", "أعد المحاولة");
        retry.type = "button";
        retry.addEventListener("click", function () {
            window.location.reload();
        });
        actions.appendChild(retry);

        const back = element("a", "btn-secondary", "العودة إلى التقييمات");
        back.href = "assessment.html";
        actions.appendChild(back);

        resultBox.appendChild(actions);
        resultBox.hidden = false;
        resultBox.scrollIntoView({ behavior: "smooth", block: "center" });

        // The level in the sidebar may have changed
        const level = byId("sidebar-level");

        if (level && data.progress) {
            level.textContent = data.progress.level;
        }
    }

    // ---------- Send the answers ----------

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const answers = questions.map(function (item, index) {
            const checked = form.querySelector('input[name="question-' + index + '"]:checked');

            return checked ? Number(checked.value) : null;
        });

        const missing = answers.indexOf(null);

        if (missing !== -1) {
            message.className = "exam-message error";
            message.textContent = "جاوب على كل الأسئلة أولاً. السؤال رقم " + (missing + 1) + " من غير إجابة.";

            const firstInput = form.querySelector('input[name="question-' + missing + '"]');

            if (firstInput) {
                firstInput.focus();
            }

            return;
        }

        submitButton.disabled = true;

        try {
            const response = await fetch("/api/assessments/" + encodeURIComponent(assessmentId) + "/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ answers: answers })
            });

            if (response.status === 401) {
                window.location.href = "index.html";
                return;
            }

            if (!response.ok) {
                message.className = "exam-message error";
                message.textContent = "تعذّر تسليم التقييم. حاول مرة أخرى.";
                submitButton.disabled = false;
                return;
            }

            showResult(await response.json());
        } catch (error) {
            message.className = "exam-message error";
            message.textContent = NETWORK_ERROR;
            submitButton.disabled = false;
        }
    });

    // ---------- Load the questions ----------

    async function loadExam() {
        if (!assessmentId) {
            intro.textContent = "";
            status.textContent = "لم يتم اختيار تقييم. اختر واحداً من صفحة التقييمات.";
            return;
        }

        try {
            const response = await fetch("/api/assessments/" + encodeURIComponent(assessmentId));

            if (response.status === 401) {
                window.location.href = "index.html";
                return;
            }

            if (response.status === 403) {
                intro.textContent = "";
                status.textContent = "هذا التقييم مقفول. أنهِ دروسه أولاً ثم ارجع له من صفحة التقييمات.";
                return;
            }

            if (!response.ok) {
                intro.textContent = "";
                status.textContent = "هذا التقييم غير متاح الآن.";
                return;
            }

            renderExam(await response.json());
        } catch (error) {
            intro.textContent = "";
            status.textContent = NETWORK_ERROR;
        }
    }

    loadExam();
})();