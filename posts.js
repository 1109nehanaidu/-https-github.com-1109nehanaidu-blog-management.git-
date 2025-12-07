const express = require("express");
const jwt = require("jsonwebtoken");
const fs = require("fs");

const router = express.Router();

const POSTS_FILE = "./data/posts.json";

function loadPosts() {
    return JSON.parse(fs.readFileSync(POSTS_FILE));
}

function savePosts(posts) {
    fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2));
}

function verifyToken(req, res, next) {
    const token = req.headers.authorization;
    if (!token) return res.json({ error: "No token provided" });

    jwt.verify(token, "secretkey", (err, decoded) => {
        if (err) return res.json({ error: "Invalid token" });
        req.user = decoded;
        next();
    });
}

router.get("/", (req, res) => {
    let { search, category, sort, page = 1, limit = 5 } = req.query;

    let posts = loadPosts();

    if (search) {
        posts = posts.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
    }

    if (category) {
        posts = posts.filter(p => p.category === category);
    }

    if (sort === "asc") posts.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "desc") posts.sort((a, b) => b.title.localeCompare(a.title));

    const start = (page - 1) * limit;
    const paginated = posts.slice(start, start + parseInt(limit));

    res.json({ total: posts.length, data: paginated });
});

router.post("/", verifyToken, (req, res) => {
    if (req.user.role !== "admin")
        return res.json({ error: "Access denied" });

    const posts = loadPosts();
    const newPost = {
        id: Date.now(),
        ...req.body
    };

    posts.push(newPost);
    savePosts(posts);

    res.json({ message: "Post created", post: newPost });
});

router.put("/:id", verifyToken, (req, res) => {
    if (req.user.role !== "admin")
        return res.json({ error: "Access denied" });

    let posts = loadPosts();
    const index = posts.findIndex(p => p.id == req.params.id);

    if (index === -1) return res.json({ error: "Post not found" });

    posts[index] = { ...posts[index], ...req.body };
    savePosts(posts);

    res.json({ message: "Post updated" });
});

router.delete("/:id", verifyToken, (req, res) => {
    if (req.user.role !== "admin")
        return res.json({ error: "Access denied" });

    let posts = loadPosts();
    posts = posts.filter(p => p.id != req.params.id);
    savePosts(posts);

    res.json({ message: "Post deleted" });
});

module.exports = router;
