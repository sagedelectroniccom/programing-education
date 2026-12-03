(function () {
    "use strict";

    function byId(id) {
        return document.getElementById(id);
    }

    const TRACKS = ["html", "css", "js"];

    const infoUsername = byId("info-username");
    const infoEmail = byId("info-email");
    const infoJoined = byId("info-joined");
    const sidebarName = byId("sidebar-username");

    const usernameForm = byId("username-form");
    const newUsername = byId("new-username");
    const usernameMessage = byId("username-message");

    const passwordForm = byId("password-form");
    const currentPassword = byId("current-password");
    const newPassword = byId("new-password");
    const confirmPassword = byId("confirm-password");
    const passwordMessage = byId("password-message");

    const deleteDialog = byId("delete-dialog");
    const deleteForm = byId("delete-form");
    const deletePassword = byId("delete-password");
    const deleteMessage = byId("delete-message");

    const NETWORK_ERROR = "تعذّر الاتصال بالسيرفر. حاول مرة أخرى.";

    // ---------- Helpers ----------

    // Sends a request and returns { ok, status, data }
    async function send(url, method, body) {
        const options = { method: method, headers: {} };

        if (body) {
            options.headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        // The user is not logged in
        if (response.status === 401) {
            window.location.href = "index.html";
        }

        let data = {};

        try {
            data = await response.json();
        } catch (error) {
            data = {};
        }

        return { ok: response.ok, status: response.status, data: data };
    }

    function clearForm(form) {
        form.querySelectorAll("input").forEach(function (input) {
            input.classList.remove("invalid");
        });

        form.querySelectorAll(".error").forEach(function (error) {
            error.textContent = "";
        });

        form.querySelectorAll(".form-message").forEach(function (message) {
            message.textContent = "";
            message.className = "form-message";
        });
    }

    function setFieldError(input, text) {
        input.classList.add("invalid");
        byId(input.id + "-error").textContent = text;
    }

    function setMessage(element, text, type) {
        element.textContent = text;
        element.className = "form-message" + (type ? " " + type : "");
    }

    function formatDate(value) {
        if (!value) {
            return "—";
        }

        // SQLite saves the time as UTC, like "2026-10-30 14:05:00"
        const date = new Date(String(value).replace(" ", "T") + "Z");

        if (isNaN(date.getTime())) {
            return "—";
        }

        return date.toLocaleDateString("ar-EG", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    }

    // ---------- Load the account data ----------

    async function loadAccount() {
        try {
            const me = await send("/api/me", "GET");

            if (me.ok) {
                infoUsername.textContent = me.data.username;
                infoEmail.textContent = me.data.email;
                infoJoined.textContent = formatDate(me.data.created_at);
                newUsername.value = me.data.username;
            }

            const progress = await send("/api/progress", "GET");

            if (progress.ok) {
                const data = progress.data;

                byId("account-level").textContent = data.level;
                byId("account-xp").textContent = data.xp;
                byId("account-completed").textContent = data.completedCount;
                byId("account-total").textContent = data.totalLessons;

                TRACKS.forEach(function (track) {
                    const info = data.tracks && data.tracks[track];

                    if (!info) {
                        return;
                    }

                    const bar = byId("progress-" + track);

                    bar.max = info.total;
                    bar.value = info.completed;
                    byId("progress-" + track + "-text").textContent =
                        info.completed + " من " + info.total;
                });
            }
        } catch (error) {
            infoUsername.textContent = "تعذّر تحميل البيانات";
        }
    }

    // ---------- Edit username ----------

    usernameForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        clearForm(usernameForm);

        const username = newUsername.value.trim();

        if (username.length < 3) {
            setFieldError(newUsername, "اسم المستخدم يجب ألا يقل عن 3 أحرف.");
            return;
        }

        if (username.length > 40) {
            setFieldError(newUsername, "اسم المستخدم يجب ألا يزيد عن 40 حرفاً.");
            return;
        }

        const button = usernameForm.querySelector('button[type="submit"]');
        button.disabled = true;

        try {
            const result = await send("/api/account/username", "PUT", { username: username });

            if (result.ok) {
                infoUsername.textContent = result.data.username;
                newUsername.value = result.data.username;

                if (sidebarName) {
                    sidebarName.textContent = result.data.username;
                }

                setMessage(usernameMessage, "تم تحديث اسم المستخدم ✓", "success");
            } else {
                setMessage(usernameMessage, "تعذّر تحديث الاسم. تأكد منه وحاول مرة أخرى.", "fail");
            }
        } catch (error) {
            setMessage(usernameMessage, NETWORK_ERROR, "fail");
        }

        button.disabled = false;
    });

    // ---------- Change password ----------

    passwordForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        clearForm(passwordForm);

        let isValid = true;

        if (!currentPassword.value) {
            setFieldError(currentPassword, "اكتب كلمة المرور الحالية.");
            isValid = false;
        }

        if (newPassword.value.length < 8) {
            setFieldError(newPassword, "كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف.");
            isValid = false;
        }

        if (confirmPassword.value !== newPassword.value) {
            setFieldError(confirmPassword, "كلمتا المرور غير متطابقتين.");
            isValid = false;
        }

        if (!isValid) {
            return;
        }

        const button = passwordForm.querySelector('button[type="submit"]');
        button.disabled = true;

        try {
            const result = await send("/api/account/password", "POST", {
                currentPassword: currentPassword.value,
                newPassword: newPassword.value
            });

            if (result.ok) {
                passwordForm.reset();
                setMessage(passwordMessage, "تم تغيير كلمة المرور ✓", "success");
            } else if (result.status === 403) {
                setFieldError(currentPassword, "كلمة المرور الحالية غير صحيحة.");
            } else {
                setMessage(passwordMessage, "تعذّر تغيير كلمة المرور. تأكد من البيانات وحاول مرة أخرى.", "fail");
            }
        } catch (error) {
            setMessage(passwordMessage, NETWORK_ERROR, "fail");
        }

        button.disabled = false;
    });

    // ---------- Delete account ----------

    byId("delete-open").addEventListener("click", function () {
        clearForm(deleteForm);
        deleteForm.reset();

        deleteDialog.showModal();
        deletePassword.focus();
    });

    byId("delete-cancel").addEventListener("click", function () {
        deleteDialog.close();
    });

    // Clicking outside the popup closes it
    deleteDialog.addEventListener("click", function (event) {
        if (event.target === deleteDialog) {
            deleteDialog.close();
        }
    });

    deleteForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        clearForm(deleteForm);

        if (!deletePassword.value) {
            setFieldError(deletePassword, "اكتب كلمة المرور للتأكيد.");
            return;
        }

        const button = deleteForm.querySelector('button[type="submit"]');
        button.disabled = true;

        try {
            const result = await send("/api/account/delete", "POST", {
                password: deletePassword.value
            });

            if (result.ok) {
                window.location.href = "index.html";
                return;
            }

            if (result.status === 403) {
                setFieldError(deletePassword, "كلمة المرور غير صحيحة.");
            } else {
                setMessage(deleteMessage, "تعذّر حذف الحساب. حاول مرة أخرى.", "fail");
            }
        } catch (error) {
            setMessage(deleteMessage, NETWORK_ERROR, "fail");
        }

        button.disabled = false;
    });

    // ---------- Logout ----------

    byId("account-logout").addEventListener("click", async function () {
        try {
            await send("/api/logout", "POST");
        } finally {
            window.location.href = "index.html";
        }
    });

    // ---------- Start ----------

    loadAccount();
})();