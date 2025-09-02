const API = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", () => {
    const registerBtn = document.getElementById("registerBtn");
    const registerEmail = document.getElementById("registerEmail");
    const registerPassword = document.getElementById("registerPassword");
    const registerMsg = document.getElementById("registerMsg");

    const loginBtn = document.getElementById("loginBtn");
    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");
    const loginMsg = document.getElementById("loginMsg");

    const guardedBtn = document.getElementById("guardedBtn");
    const guardedMsg = document.getElementById("guardedMsg");

    let accessToken = "";

    // Register
    registerBtn.addEventListener("click", async () => {
        const res = await fetch(`${API}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: registerEmail.value, password: registerPassword.value }),
            credentials: "include"
        });
        const data = await res.json();
        if(data.message) registerMsg.innerText = data.message;
        else regFail.innerText = "Error";
    });

    // Login
    loginBtn.addEventListener("click", async () => {
        const res = await fetch(`${API}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: loginEmail.value, password: loginPassword.value }),
            credentials: "include"
        });
        const data = await res.json();
        accessToken = data.accessToken || "";
        if(accessToken) loginMsg.innerText = "Login successful!";
        else loginFail.innerText = "Login failed!";
    });

    // Guarded route
    guardedBtn.addEventListener("click", async () => {
        if (!accessToken) {
            guardedFail.innerText = "No access token. Please login first.";
            return;
        }

        const res = await fetch(`${API}/guarded`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${accessToken}` },
            credentials: "include"
        });

        const data = await res.json();
        if(data.message) guardedMsg.innerText = data.message;
        else guardedFail.innerText = "Error";
    });
});
