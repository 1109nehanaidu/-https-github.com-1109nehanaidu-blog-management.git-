const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// serve public folder
app.use(express.static(path.join(__dirname, "public")));

// home
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

// signup page
// SIGNUP PAGE
app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "signup.html"));
});

app.post("/signup", (req, res) => {
  const { name, email, password } = req.body;
  const file = path.join(__dirname, "data", "users.json");

  const users = JSON.parse(fs.readFileSync(file, "utf8"));
  users.push({ name, email, password });

  fs.writeFileSync(file, JSON.stringify(users, null, 2));
  res.redirect("/login");
});

// login page
app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

// SIGNUP
app.post("/signup", (req, res) => {
  const { name, email, password } = req.body;
  const file = path.join(__dirname, "data", "users.json");

  let users = JSON.parse(fs.readFileSync(file, "utf8"));
  users.push({ name, email, password });

  fs.writeFileSync(file, JSON.stringify(users, null, 2));
  res.redirect("/login");
});

// LOGIN
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const file = path.join(__dirname, "data", "users.json");

  let users = JSON.parse(fs.readFileSync(file, "utf8"));
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) return res.send("Invalid credentials");

  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});




