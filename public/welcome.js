(function () {
    "use strict";

    const nameElement = document.getElementById("welcome-name");

    // Only logged-in users can see this page
    fetch("/api/me")
        .then(function (response) {
            if (!response.ok) {
                window.location.href = "index.html";
                return null;
            }

            return response.json();
        })
        .then(function (user) {
            if (user && nameElement) {
                nameElement.textContent = user.username;
            }
        })
        .catch(function () {
            window.location.href = "index.html";
        });
})();