const API = "http://localhost:3000";

async function signup() {
    const data = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
        role: document.getElementById("role").value
    };

    const res = await fetch(`${API}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    alert((await res.json()).message);
}

async function login() {
    const data = {
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    const out = await res.json();

    if (out.token) {
        localStorage.setItem("token", out.token);
        localStorage.setItem("role", out.role);
        window.location = "dashboard.html";
    } else {
        alert(out.error);
    }
}

async function loadPosts() {
    const res = await fetch(`${API}/posts`);
    const data = await res.json();

    document.getElementById("posts").innerHTML =
        data.data.map(p => `<h3>${p.title}</h3><p>${p.content}</p>`).join("");
}

if (location.pathname.includes("index"))
    loadPosts();
