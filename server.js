import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";

dotenv.config();

for (const key of ["ADMIN_PASSWORD", "JWT_SECRET"]) {
  if (!process.env[key] || process.env[key].length < 16) {
    throw new Error(
      `${key} must be set in server/.env and contain at least 16 characters`
    );
  }
}

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
  })
);

app.use(express.json({ limit: "20kb" }));

// DATABASE MODEL
const Request = mongoose.model(
  "Request",
  new mongoose.Schema({
    packageViews: {
      type: Number,
      enum: [1000, 2000, 3000],
      required: true
    },
    username: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30
    },
    password: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  })
);

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8
});

const passwordHash = await bcrypt.hash(
  process.env.ADMIN_PASSWORD,
  12
);

// ADMIN AUTHENTICATION
function requireAdmin(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(
      /^Bearer\s+/i,
      ""
    );

    if (!token) throw new Error("Missing token");

    req.admin = jwt.verify(token, process.env.JWT_SECRET);

    if (req.admin.role !== "admin") {
      throw new Error("Invalid role");
    }

    next();
  } catch {
    res.status(401).json({
      message: "Admin login required."
    });
  }
}

// HEALTH CHECK
app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// SUBMIT DEMO REQUEST
app.post("/api/requests", submitLimiter, async (req, res) => {
  try {
    const { packageViews, username, password, consent } = req.body || {};

    if (![1000, 2000, 3000].includes(Number(packageViews))) {
      return res.status(400).json({
        message: "Select a valid demo package."
      });
    }

    const cleanUsername = String(username || "")
      .trim()
      .replace(/^@/, "");

    if (!/^[A-Za-z0-9._]{1,30}$/.test(cleanUsername)) {
      return res.status(400).json({
        message: "Enter a valid Instagram username."
      });
    }

    const cleanPassword = String(password || "").trim();

    if (!cleanPassword || cleanPassword.length > 100) {
      return res.status(400).json({
        message: "Enter a valid password."
      });
    }

    if (consent !== true) {
      return res.status(400).json({
        message: "Please accept the data notice."
      });
    }

    const saved = await Request.create({
      packageViews: Number(packageViews),
      username: cleanUsername,
      password: cleanPassword
    });

    res.status(201).json({
      ok: true,
      id: saved._id
    });

  } catch (error) {
    console.error("Request save error:", error);

    res.status(500).json({
      message: "Could not save the demo request."
    });
  }
});

// ADMIN LOGIN
app.post("/api/admin/login", loginLimiter, async (req, res) => {
  const usernameOk =
    String(req.body?.username || "") ===
    (process.env.ADMIN_USERNAME || "admin");

  const passwordOk = await bcrypt.compare(
    String(req.body?.password || ""),
    passwordHash
  );

  if (!usernameOk || !passwordOk) {
    return res.status(401).json({
      message: "Incorrect admin username or password."
    });
  }

  const token = jwt.sign(
    { role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "4h" }
  );

  res.json({ token });
});

// ADMIN REQUEST LIST
app.get("/api/admin/requests", requireAdmin, async (_req, res) => {
  const rows = await Request.find()
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();

  res.json(rows);
});

// START SERVER
const port = Number(process.env.PORT || 5000);

await mongoose.connect(
  process.env.MONGODB_URI ||
  "mongodb://127.0.0.1:27017/instaview_demo"
);

app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});