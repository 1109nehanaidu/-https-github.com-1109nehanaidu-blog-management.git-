const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");

const router = express.Router();

const USERS_FILE = "./data/users.json";

function loadUsers() {
    return JSON.parse(fs.readFileSync(USERS_FILE));
}

function saveUsers(users) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

router.post("/signup", (req, res) => {
    const { name, email, password, role } = req.body;

    const users = loadUsers();
    if (users.find(u => u.email === email)) {
        return res.json({ error: "User already exists" });
    }

    const hashed = bcrypt.hashSync(password, 10);

    const newUser = {
        id: Date.now(),
        name,
        email,
        password: hashed,
        role: role || "user"
    };

    users.push(newUser);
    saveUsers(users);

    res.json({ message: "Signup successful" });
});

router.post("/login", (req, res) => {
    const { email, password } = req.body;

    const users = loadUsers();
    const user = users.find(u => u.email === email);

    if (!user) return res.json({ error: "User not found" });

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) return res.json({ error: "Incorrect password" });

    const token = jwt.sign(
        { id: user.id, role: user.role },
        "secretkey",
        { expiresIn: "1d" }
    );

    res.json({ message: "Login successful", token, role: user.role });
});

module.exports = router;
