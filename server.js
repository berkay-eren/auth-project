require("dotenv").config();
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: "http://192.168.225.125:5500",
    credentials: true
}));

const ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS;
const REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH;

let db;

(async () => {
    try {
        db = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });
        console.log("Database connected successfully!");
    } catch (err) {
        console.error("DB Connection failed:", err.message);
    }
})();

// Register
app.post("/register", async (req, res) => {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ message: "Email and password required" });

    try {
        const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
        if(rows.length > 0) return res.status(400).json({ message: "User already exists" });

        const hashedPass = await bcrypt.hash(password, 10);
        await db.execute("INSERT INTO users (email, password) VALUES (?, ?)", [email, hashedPass]);
        res.json({ message: "User registered successfully!" });
    } catch(err) {
        console.error(err);
        res.status(500).json({ message: "Registration failed" });
    }
});

// Login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ message: "Email and password required" });

    try {
        const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
        if(rows.length === 0) return res.status(401).json({ message: "Invalid credentials" });

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);
        if(!match) return res.status(401).json({ message: "Invalid credentials" });

        const accessToken = jwt.sign({ email: user.email }, ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
        const refreshToken = jwt.sign({ email: user.email }, REFRESH_TOKEN_SECRET, { expiresIn: "7d" });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict"
        });

        res.json({ accessToken });
    } catch(err) {
        console.error(err);
        res.status(500).json({ message: "Login failed" });
    }
});

// Refresh token
app.post("/refresh", (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if(!refreshToken) return res.sendStatus(401);

    jwt.verify(refreshToken, REFRESH_TOKEN_SECRET, (err, decoded) => {
        if(err) return res.sendStatus(403);

        const newAccessToken = jwt.sign({ email: decoded.email }, ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
        res.json({ accessToken: newAccessToken });
    });
});

// Guarded route
app.get("/guarded", (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if(!token) return res.sendStatus(401);

    jwt.verify(token, ACCESS_TOKEN_SECRET, (err, decoded) => {
        if(err) return res.sendStatus(403);
        res.json({ message: `Welcome ${decoded.email}, you are authorized.` });
    });
});

app.listen(3000, () => console.log("Server running on port 3000"));
