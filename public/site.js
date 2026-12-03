const welcomeName = document.getElementById("username");
const sidebarName = document.getElementById("sidebar-username");
const logoutButton = document.getElementById("logout-button");
const menuToggle = document.getElementById("menu-toggle");
const sidebar = document.getElementById("sidebar");

// Only on the home page
const assistantDialog = document.getElementById("assistant-dialog");
const assistantFab = document.getElementById("assistant-fab");
const assistantClose = document.getElementById("assistant-close");
const assistantCode = document.getElementById("assistant-code");

// ---------- Login check and user info ----------

async function loadUser() {
    try {
        const response = await fetch("/api/me");

        if (!response.ok) {
            window.location.href = "index.html";
            return;
        }

        const user = await response.json();

        if (welcomeName) {
            welcomeName.textContent = user.username;
        }

        if (sidebarName) {
            sidebarName.textContent = user.username;
        }
    } catch (error) {
        window.location.href = "index.html";
    }
}

// ---------- Progress (level, XP, completed lessons) ----------

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// On a track page (like html-track.html): mark finished lessons and lock the rest in order
function markTrackLessons(completed) {
    // "html-track.html" gives the track name "html"
    const page = window.location.pathname.split("/").pop();

    if (!/-track\.html$/.test(page)) {
        return;
    }

    const track = page.replace("-track.html", "");
    const items = document.querySelectorAll(".lesson-item");

    items.forEach(function (item) {
        const numberElement = item.querySelector(".lesson-number");
        const badge = item.querySelector(".lesson-badge");
        const link = item.querySelector("a");

        if (!numberElement || !badge) {
            return;
        }

        const number = parseInt(numberElement.textContent, 10);
        const isDone = completed.indexOf(track + "-" + number) !== -1;
        const previousDone = number === 1 || completed.indexOf(track + "-" + (number - 1)) !== -1;

        if (isDone) {
            item.classList.add("done");
            badge.textContent = "✓ مكتمل";
            return;
        }

        // A lesson that exists but whose previous lesson is not finished yet
        if (link && !previousDone) {
            item.classList.add("locked");
            link.setAttribute("aria-disabled", "true");
            badge.textContent = "أنهِ الدرس السابق";

            link.addEventListener("click", function (event) {
                event.preventDefault();
            });
        }
    });
}

// ---------- "Continue learning" card (home page only) ----------

// The order in which the tracks are suggested
const TRACK_ORDER = ["html", "css", "js"];

const TRACK_LABELS = {
    html: "مسار HTML",
    css: "مسار CSS",
    js: "مسار JavaScript",
};

// Every lesson of a track, in order, from lessons-data.js
function getTrackLessons(track) {
    const lessons = [];

    if (typeof TRACKS === "undefined" || !TRACKS[track]) {
        return lessons;
    }

    TRACKS[track].units.forEach(function (unit) {
        unit.lessons.forEach(function (lesson) {
            lessons.push(lesson);
        });
    });

    return lessons;
}

// Shows the first lesson the user has not finished yet
function updateContinueCard(completed, completedCount) {
    const title = document.getElementById("continue-lesson-title");
    const text = document.getElementById("continue-lesson-text");
    const link = document.getElementById("continue-lesson-link");

    // Not the home page, or lessons-data.js did not load: keep the default card
    if (!title || !text || !link || typeof TRACKS === "undefined") {
        return;
    }

    let next = null; // first unfinished lesson that is already published
    let upcoming = null; // first unfinished lesson that is not published yet

    for (let i = 0; i < TRACK_ORDER.length; i++) {
        const track = TRACK_ORDER[i];

        const unfinished = getTrackLessons(track).find(function (lesson) {
            return completed.indexOf(track + "-" + lesson.number) === -1;
        });

        if (!unfinished) {
            continue;
        }

        if (unfinished.ready) {
            next = { track: track, lesson: unfinished };
            break;
        }

        if (!upcoming) {
            upcoming = { track: track, lesson: unfinished };
        }
    }

    if (next) {
        const label = TRACK_LABELS[next.track];

        title.textContent =
            label + " — الدرس " + next.lesson.number + ": " + next.lesson.title;
        text.textContent = next.lesson.desc || "تابع رحلتك في " + label + ".";
        link.textContent = completedCount > 0 ? "تابع الدرس" : "ابدأ الدرس";
        link.href = next.track + "-lesson-" + next.lesson.number + ".html";
        return;
    }

    // The user finished every lesson that is available now
    title.textContent = "أحسنت! أنهيت كل الدروس المتاحة حاليًا 🎉";

    if (upcoming) {
        text.textContent =
            "الدرس القادم «" +
            upcoming.lesson.title +
            "» في " +
            TRACK_LABELS[upcoming.track] +
            " سيتوفر قريبًا. راجع التقييمات الأسبوعية في الأثناء.";
    } else {
        text.textContent =
            "أنهيت كل دروس المنصة. راجع التقييمات الأسبوعية لتحسّن درجاتك.";
    }

    link.textContent = "شاهد التقييمات الأسبوعية";
    link.href = "assessment.html";
}

async function loadProgress() {
    try {
        const response = await fetch("/api/progress");

        if (!response.ok) {
            return;
        }

        const progress = await response.json();

        setText("sidebar-level", progress.level);
        setText("xp-points", progress.xp);
        setText("completed-lessons", progress.completedCount);
        setText("total-lessons", progress.totalLessons);

        const bar = document.getElementById("overall-progress");

        if (bar) {
            bar.value = progress.percent;
            bar.textContent = progress.percent + "%";
        }

        markTrackLessons(progress.completedLessons);
        updateContinueCard(progress.completedLessons, progress.completedCount);
    } catch (error) {
        // Keep the default numbers if the server is not reachable
    }
}

// ---------- Logout ----------

logoutButton.addEventListener("click", async function () {
    logoutButton.disabled = true;

    try {
        await fetch("/api/logout", { method: "POST" });
    } finally {
        window.location.href = "index.html";
    }
});

// ---------- Mobile menu ----------

function setMenu(isOpen) {
    sidebar.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
}

menuToggle.addEventListener("click", function () {
    setMenu(!sidebar.classList.contains("open"));
});

// Close the menu after choosing a link
sidebar.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
        setMenu(false);
    });
});

// Close the menu with the Escape key
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        setMenu(false);
    }
});

// ---------- Assistant popup (home page only) ----------

if (assistantDialog && assistantFab) {
    function openAssistant() {
        if (!assistantDialog.open) {
            assistantDialog.showModal();
        }

        assistantCode.focus();
    }

    function closeAssistant() {
        if (assistantDialog.open) {
            assistantDialog.close();
        }
    }

    assistantFab.addEventListener("click", openAssistant);
    assistantClose.addEventListener("click", closeAssistant);

    // Clicking outside the panel closes the popup
    assistantDialog.addEventListener("click", function (event) {
        if (event.target === assistantDialog) {
            closeAssistant();
        }
    });
}

// ---------- Code checker (loaded only on pages that have the assistant) ----------

function loadScript(source) {
    return new Promise(function (resolve, reject) {
        const script = document.createElement("script");

        script.src = source;
        script.onload = resolve;
        script.onerror = reject;

        document.body.appendChild(script);
    });
}

if (document.getElementById("assistant-check")) {
    loadScript("checker.js")
        .then(function () {
            return loadScript("assistant.js");
        })
        .catch(function () {
            console.error("Could not load the code checker.");
        });
}

// ---------- Start ----------

loadUser();
loadProgress();