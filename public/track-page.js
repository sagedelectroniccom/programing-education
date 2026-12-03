(function () {
    "use strict";

    // "css-track.html" gives the track name "css"
    const page = window.location.pathname.split("/").pop();
    const trackName = page.replace("-track.html", "");

    const track = typeof TRACKS !== "undefined" ? TRACKS[trackName] : null;
    const container = document.getElementById("units");
    const summary = document.getElementById("track-summary");

    if (!track || !container) {
        return;
    }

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

    function lessonsText(count) {
        if (count === 1) {
            return "درس واحد";
        }

        if (count === 2) {
            return "درسان";
        }

        return count <= 10 ? count + " دروس" : count + " درساً";
    }

    function unitsText(count) {
        return count <= 10 ? count + " وحدات" : count + " وحدة";
    }

    function buildLesson(lesson) {
        const item = element("li", "lesson-item " + (lesson.ready ? "available" : "locked"));
        let row;

        if (lesson.ready) {
            row = document.createElement("a");
            row.href = trackName + "-lesson-" + lesson.number + ".html";
        } else {
            row = element("div", "lesson-row");
            item.setAttribute("aria-disabled", "true");
        }

        row.appendChild(element("span", "lesson-number", String(lesson.number)));

        const text = element("span", "lesson-text");
        text.appendChild(element("span", "lesson-title", lesson.title));

        if (lesson.desc) {
            text.appendChild(element("span", "lesson-desc", lesson.desc));
        }

        row.appendChild(text);

        row.appendChild(element("span", "lesson-badge", lesson.ready ? "متاح" : "قريباً"));

        item.appendChild(row);

        return item;
    }

    let totalLessons = 0;

    track.units.forEach(function (unit, index) {
        totalLessons += unit.lessons.length;

        const unitBox = element("div", "unit");

        const heading = element("h3", "unit-title");
        heading.appendChild(element("span", "unit-number", String(index + 1)));
        heading.appendChild(document.createTextNode(" " + unit.title + " "));
        heading.appendChild(element("span", "unit-count", lessonsText(unit.lessons.length)));
        unitBox.appendChild(heading);

        const list = element("ol", "lesson-list");
        list.start = unit.lessons[0].number;

        unit.lessons.forEach(function (lesson) {
            list.appendChild(buildLesson(lesson));
        });

        unitBox.appendChild(list);
        container.appendChild(unitBox);
    });

    if (summary) {
        summary.textContent =
            totalLessons + " درساً في " + unitsText(track.units.length) + ". " + track.summary;
    }
})();