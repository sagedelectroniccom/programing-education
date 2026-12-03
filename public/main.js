const signupForm = document.getElementById("signup-form");
const loginForm = document.getElementById("login-form");

const signupWelcome = document.getElementById("signup-welcome");
const loginWelcome = document.getElementById("login-welcome");

const showLoginButton = document.getElementById("show-login");
const showSignupButton = document.getElementById("show-signup");
const loginLink = document.getElementById("login-link");
const signupLink = document.getElementById("signup-link");

const signupUsername = document.getElementById("signup-username");
const signupEmail = document.getElementById("signup-email");
const signupPassword = document.getElementById("signup-password");
const signupMessage = document.getElementById("signup-message");

const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginMessage = document.getElementById("login-message");

// ---------- Helpers ----------

function clearErrors(form) {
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

function setError(input, message) {
    input.classList.add("invalid");
    document.getElementById(input.id + "-error").textContent = message;
}

function showMessage(element, text, type) {
    element.textContent = text;
    element.className = "form-message " + type;
}

// Arabic messages for the errors that come back from the server
function signupServerMessage(status) {
    if (status === 409) {
        return "هذا البريد الإلكتروني مستخدم من قبل.";
    }

    if (status === 400) {
        return "تأكد من البيانات المكتوبة وحاول مرة أخرى.";
    }

    return "حدث خطأ، حاول مرة أخرى.";
}

function loginServerMessage(status) {
    if (status === 401) {
        return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    }

    if (status === 400) {
        return "اكتب بريدك الإلكتروني وكلمة المرور.";
    }

    return "حدث خطأ، حاول مرة أخرى.";
}

const NETWORK_ERROR = "تعذّر الاتصال بالسيرفر. حاول مرة أخرى.";

// ---------- Switching between forms ----------

function showSignup() {
    clearErrors(signupForm);
    clearErrors(loginForm);

    signupForm.hidden = false;
    signupWelcome.hidden = false;

    loginForm.hidden = true;
    loginWelcome.hidden = true;

    signupUsername.focus();
}

function showLogin() {
    clearErrors(signupForm);
    clearErrors(loginForm);

    signupForm.hidden = true;
    signupWelcome.hidden = true;

    loginForm.hidden = false;
    loginWelcome.hidden = false;

    loginEmail.focus();
}

loginLink.addEventListener("click", showLogin);
showLoginButton.addEventListener("click", showLogin);
signupLink.addEventListener("click", showSignup);
showSignupButton.addEventListener("click", showSignup);

// ---------- Signup validation ----------

function validateSignup(username, email, password) {
    let isValid = true;

    if (username.length < 3) {
        setError(signupUsername, "اسم المستخدم يجب ألا يقل عن 3 أحرف.");
        isValid = false;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
        setError(signupEmail, "اكتب بريداً إلكترونياً صحيحاً.");
        isValid = false;
    }

    if (password.length < 8) {
        setError(signupPassword, "كلمة المرور يجب ألا تقل عن 8 أحرف.");
        isValid = false;
    }

    return isValid;
}

// ---------- Signup submit ----------

signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    clearErrors(signupForm);

    const username = signupUsername.value.trim();
    const email = signupEmail.value.trim();
    const password = signupPassword.value;

    if (!validateSignup(username, email, password)) {
        return;
    }

    const submitButton = signupForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const response = await fetch("/api/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password })
        });

        if (response.ok) {
            // The server logged the new user in, so show the intro page
            window.location.href = "welcome.html";
            return;
        }

        if (response.status === 409) {
            setError(signupEmail, signupServerMessage(response.status));
        } else {
            showMessage(signupMessage, signupServerMessage(response.status), "fail");
        }
    } catch (error) {
        showMessage(signupMessage, NETWORK_ERROR, "fail");
    }

    submitButton.disabled = false;
});

// ---------- Login submit ----------

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    clearErrors(loginForm);

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    if (!email || !password) {
        showMessage(loginMessage, "اكتب بريدك الإلكتروني وكلمة المرور.", "fail");
        return;
    }

    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        if (response.ok) {
            window.location.href = "home.html";
            return;
        }

        showMessage(loginMessage, loginServerMessage(response.status), "fail");
    } catch (error) {
        showMessage(loginMessage, NETWORK_ERROR, "fail");
    }

    submitButton.disabled = false;
});

// ---------- If already logged in, go straight to home ----------

fetch("/api/me")
    .then(function (response) {
        if (response.ok) {
            window.location.href = "home.html";
        }
    })
    .catch(function () {});

// Start with the Create Account form
showSignup();