// server.js
const express = require("express");
const bodyParser = require("body-parser");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const morgan = require("morgan");
const csrf = require("csurf");
const cookieParser = require("cookie-parser");

const app = express();
const PORT = 4000;

// ---------------- Middleware ----------------
app.use(bodyParser.json());
app.use(cookieParser());
app.use(helmet());
app.use(morgan("combined")); // logs all requests

// ---------------- Rate Limiting (API) ----------------
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  message: { error: "Too many requests, please try later" }
});
app.use("/api", apiLimiter);

// ---------------- Users (Dummy) ----------------
const USERS = { admin: "password123", test: "test123" };

// ---------------- Login Route with Brute-Force Protection ----------------
let loginAttempts = {};
const MAX_ATTEMPTS = 5;
const BLOCK_TIME = 1 * 60 * 1000; // 1 min

function isBlocked(ip) {
  const attempt = loginAttempts[ip];
  if (!attempt) return false;
  if (attempt.blockUntil && attempt.blockUntil > Date.now()) return true;
  return false;
}

app.post("/login", (req, res) => {
  const ip = req.ip;
  if (isBlocked(ip)) {
    return res.status(403).json({ error: "Too many failed attempts, try later" });
  }

  const { username, password } = req.body;

  // ---------------- SQLi Safe Check Placeholder ----------------
  // In real backend, use prepared statements:
  // const [rows] = await db.execute('SELECT * FROM users WHERE username=? AND password=?', [username, password]);

  if (USERS[username] && USERS[username] === password) {
    loginAttempts[ip] = null;
    return res.json({ message: "Login successful" });
  } else {
    if (!loginAttempts[ip]) loginAttempts[ip] = { count: 1 };
    else loginAttempts[ip].count++;

    if (loginAttempts[ip].count >= MAX_ATTEMPTS) {
      loginAttempts[ip].blockUntil = Date.now() + BLOCK_TIME;
    }
    return res.status(401).json({ error: "Invalid username or password" });
  }
});

// ---------------- API Key Authentication ----------------
const API_KEY = "mysecretkey";
function checkApiKey(req, res, next) {
  const key = req.headers["x-api-key"];
  if (key === API_KEY) next();
  else res.status(403).json({ error: "Forbidden - Invalid API key" });
}

app.get("/api/secure", checkApiKey, (req, res) => {
  res.json({ message: "You accessed the secure API" });
});

// ---------------- CSRF Protection ----------------
const csrfProtection = csrf({ cookie: true });

app.get("/form", csrfProtection, (req, res) => {
  res.send(`<form action="/process" method="POST">
              <input type="hidden" name="_csrf" value="${req.csrfToken()}">
              <button type="submit">Submit</button>
            </form>`);
});

app.post("/process", csrfProtection, (req, res) => {
  res.send("Form submission successful!");
});

// ---------------- Start Server ----------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Use x-api-key: ${API_KEY} to access /api/secure`);
});
