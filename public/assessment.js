(function () {
    "use strict";

    const container = document.getElementById("assessment-lists");
    const note = document.getElementById("assessment-note");

    const TRACK_NAMES = { html: "HTML", css: "CSS", js: "JavaScript" };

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

    function buildItem(item, questionCount) {
        const range = "الدروس " + item.fromLesson + " إلى " + item.toLesson;

        let state;
        let badge;
        let description;

        if (!item.ready) {
            state = "locked";
            badge = "قريباً";
            description = range + " · الأسئلة قيد الإعداد";
        } else if (!item.unlocked) {
            state = "locked";
            badge = "مقفول";
            description =
                "أنهِ " + range + " أولاً (" + item.lessonsDone + " من " + item.lessonsTotal + ")";
        } else if (item.bestScore === null) {
            state = "available";
            badge = "ابدأ";
            description = range + " · " + questionCount + " أسئلة";
        } else {
            state = "done";
            badge = "✓ " + item.bestScore + " من " + questionCount;
            description = range + " · أعلى درجة لك " + item.bestScore + " من " + questionCount + " · اضغط للإعادة";
        }

        const listItem = element("li", "lesson-item " + state);
        let row;

        if (state === "locked") {
            row = element("div", "lesson-row");
            listItem.setAttribute("aria-disabled", "true");
        } else {
            row = document.createElement("a");
            row.href = "exam.html?id=" + encodeURIComponent(item.id);
        }

        row.appendChild(element("span", "lesson-number", String(item.number)));

        const text = element("span", "lesson-text");
        text.appendChild(element("span", "lesson-title", "التقييم الأسبوعي " + item.number));
        text.appendChild(element("span", "lesson-desc", description));
        row.appendChild(text);

        row.appendChild(element("span", "lesson-badge", badge));

        listItem.appendChild(row);

        return listItem;
    }

    async function load() {
        try {
            const response = await fetch("/api/assessments");

            if (response.status === 401) {
                window.location.href = "index.html";
                return;
            }

            if (!response.ok) {
                note.textContent = "تعذّر تحميل التقييمات. حاول مرة أخرى.";
                return;
            }

            const data = await response.json();

            note.textContent =
                "كل تقييم فيه " + data.questionCount + " أسئلة، وكل إجابة صحيحة بـ " +
                data.xpPerCorrect + " نقاط خبرة. تقدر تعيد التقييم، ويُحسب لك أعلى درجة.";

            Object.keys(data.tracks).forEach(function (track) {
                const section = element("section");

                section.appendChild(
                    element("h2", "", "تقييمات مسار " + (TRACK_NAMES[track] || track))
                );

                const list = element("ol", "lesson-list");

                data.tracks[track].forEach(function (item) {
                    list.appendChild(buildItem(item, data.questionCount));
                });

                section.appendChild(list);
                container.appendChild(section);
            });
        } catch (error) {
            note.textContent = "تعذّر الاتصال بالسيرفر. حاول مرة أخرى.";
        }
    }

    load();
})();