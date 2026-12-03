const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

// ---------- إعدادات التعلم ----------
const LESSON_COUNTS = { html: 28, css: 45, js: 80 };
const XP_PER_LESSON = 10;
const LESSONS_PER_ASSESSMENT = 7;
const QUESTIONS_PER_ASSESSMENT = 10;
const XP_PER_CORRECT = 5;
const ASSESSMENTS_DIR = path.join(__dirname, "assessments");

const LEVELS = [
  { name: "مبتدئ", minXp: 0 },
  { name: "متعلم", minXp: 100 },
  { name: "متقدم", minXp: 400 },
  { name: "محترف", minXp: 900 },
];

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// تقديم ملفات الكورسات
const COURSES_DIR = path.join(__dirname, "public", "courses");
if (fs.existsSync(COURSES_DIR)) {
  fs.readdirSync(COURSES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .forEach((entry) => {
      app.use(express.static(path.join(COURSES_DIR, entry.name)));
    });
}

// ---------- دوال مساعدة ----------
function createSession(res, user) {
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies.token, JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (err) {
    res.status(401).json({ error: "Not logged in." });
  }
}

function parseLessonId(id) {
  const match = /^([a-z]+)-(\d{1,2})$/.exec(String(id || ""));
  if (!match) return null;
  const track = match[1];
  const number = Number(match[2]);
  if (!LESSON_COUNTS[track] || number < 1 || number > LESSON_COUNTS[track]) return null;
  return { track, number, id: track + "-" + number };
}

async function getCompletedSet(userId) {
  const result = await db.execute({
    sql: "SELECT lesson_id FROM lesson_progress WHERE user_id = ?",
    args: [userId],
  });
  return new Set(result.rows.map((row) => row.lesson_id));
}

async function getAssessmentCorrectTotal(userId) {
  const result = await db.execute({
    sql: "SELECT COALESCE(SUM(best_score), 0) AS total FROM assessment_results WHERE user_id = ?",
    args: [userId],
  });
  return result.rows[0].total;
}

async function getProgress(userId) {
  const completedSet = await getCompletedSet(userId);
  const completedLessons = Array.from(completedSet);
  const totalLessons = Object.values(LESSON_COUNTS).reduce((a, b) => a + b, 0);

  const assessmentTotal = await getAssessmentCorrectTotal(userId);
  const xp = completedLessons.length * XP_PER_LESSON + assessmentTotal * XP_PER_CORRECT;

  let level = LEVELS[0];
  LEVELS.forEach((item) => { if (xp >= item.minXp) level = item; });

  const tracks = {};
  Object.keys(LESSON_COUNTS).forEach((track) => {
    const done = completedLessons.filter((id) => id.startsWith(track + "-")).length;
    tracks[track] = { completed: done, total: LESSON_COUNTS[track] };
  });

  return {
    completedLessons,
    completedCount: completedLessons.length,
    totalLessons,
    xp,
    level: level.name,
    percent: Math.round((completedLessons.length / totalLessons) * 100),
    tracks,
  };
}

function describeAssessment(track, number) {
  const totalLessons = LESSON_COUNTS[track];
  const fromLesson = (number - 1) * LESSONS_PER_ASSESSMENT + 1;
  const toLesson = Math.min(number * LESSONS_PER_ASSESSMENT, totalLessons);
  return { id: track + "-" + number, track, number, fromLesson, toLesson, lessonCount: toLesson - fromLesson + 1 };
}

function parseAssessmentId(id) {
  const match = /^([a-z]+)-(\d{1,2})$/.exec(String(id || ""));
  if (!match) return null;
  const track = match[1];
  const number = Number(match[2]);
  if (!LESSON_COUNTS[track]) return null;
  const count = Math.ceil(LESSON_COUNTS[track] / LESSONS_PER_ASSESSMENT);
  if (number < 1 || number > count) return null;
  return describeAssessment(track, number);
}

async function countCompletedInRange(completedSet, info) {
  let done = 0;
  for (let lesson = info.fromLesson; lesson <= info.toLesson; lesson++) {
    if (completedSet.has(info.track + "-" + lesson)) done++;
  }
  return done;
}

function loadQuestions(assessmentId) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ASSESSMENTS_DIR, assessmentId + ".json"), "utf8"));
  } catch (err) {
    return null;
  }
}

function isBankReady(questions) {
  return Array.isArray(questions) && questions.length === QUESTIONS_PER_ASSESSMENT && questions.every((item) => item && typeof item.q === "string" && Array.isArray(item.options) && item.options.length >= 2 && Number.isInteger(item.answer));
}

// ---------- المسارات (Routes) ----------

app.post("/api/signup", async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || username.trim().length < 3) return res.status(400).json({ error: "Username must be at least 3 characters." });
  if (!/^\S+@\S+\.\S+$/.test(email || "")) return res.status(400).json({ error: "Please enter a valid email." });
  if (!password || password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });

  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await db.execute({
      sql: "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
      args: [username.trim(), email.toLowerCase(), hash],
    });
    createSession(res, { id: Number(result.lastInsertRowid) });
    res.status(201).json({ message: "Account created." });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") return res.status(409).json({ error: "This email is already in use." });
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Please enter your email and password." });

  try {
    const result = await db.execute({
      sql: "SELECT * FROM users WHERE email = ?",
      args: [email.trim().toLowerCase()],
    });
    const user = result.rows[0];
    const passwordMatches = user && (await bcrypt.compare(password, user.password_hash));
    if (!passwordMatches) return res.status(401).json({ error: "Incorrect email or password." });
    createSession(res, user);
    res.json({ message: "Logged in." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/api/me", requireAuth, async (req, res) => {
  const result = await db.execute({
    sql: "SELECT id, username, email, created_at FROM users WHERE id = ?",
    args: [req.userId],
  });
  const user = result.rows[0];
  if (!user) return res.status(401).json({ error: "Not logged in." });
  res.json(user);
});

app.post("/api/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out." });
});

app.put("/api/account/username", requireAuth, async (req, res) => {
  const username = String(req.body.username || "").trim();
  if (username.length < 3 || username.length > 40) return res.status(400).json({ error: "Username must be between 3 and 40 characters." });

  try {
    await db.execute({
      sql: "UPDATE users SET username = ? WHERE id = ?",
      args: [username, req.userId],
    });
    res.json({ username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/account/password", requireAuth, async (req, res) => {
  const currentPassword = String(req.body.currentPassword || "");
  const newPassword = String(req.body.newPassword || "");
  if (!currentPassword || newPassword.length < 8) return res.status(400).json({ error: "New password must be at least 8 characters." });

  try {
    const result = await db.execute({
      sql: "SELECT password_hash FROM users WHERE id = ?",
      args: [req.userId],
    });
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: "Not logged in." });
    const matches = await bcrypt.compare(currentPassword, user.password_hash);
    if (!matches) return res.status(403).json({ error: "Current password is incorrect." });

    const hash = await bcrypt.hash(newPassword, 10);
    await db.execute({
      sql: "UPDATE users SET password_hash = ? WHERE id = ?",
      args: [hash, req.userId],
    });
    res.json({ message: "Password changed." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/account/delete", requireAuth, async (req, res) => {
  const password = String(req.body.password || "");
  if (!password) return res.status(400).json({ error: "Password is required." });

  try {
    const result = await db.execute({
      sql: "SELECT password_hash FROM users WHERE id = ?",
      args: [req.userId],
    });
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: "Not logged in." });
    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) return res.status(403).json({ error: "Password is incorrect." });

    await db.execute({ sql: "DELETE FROM lesson_progress WHERE user_id = ?", args: [req.userId] });
    await db.execute({ sql: "DELETE FROM assessment_results WHERE user_id = ?", args: [req.userId] });
    await db.execute({ sql: "DELETE FROM users WHERE id = ?", args: [req.userId] });

    res.clearCookie("token");
    res.json({ message: "Account deleted." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/api/progress", requireAuth, async (req, res) => {
  try {
    res.json(await getProgress(req.userId));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/progress/complete", requireAuth, async (req, res) => {
  const lesson = parseLessonId(req.body.lessonId);
  if (!lesson) return res.status(400).json({ error: "Unknown lesson." });

  try {
    if (lesson.number > 1) {
      const previousId = lesson.track + "-" + (lesson.number - 1);
      const result = await db.execute({
        sql: "SELECT 1 FROM lesson_progress WHERE user_id = ? AND lesson_id = ?",
        args: [req.userId, previousId],
      });
      if (result.rows.length === 0) return res.status(403).json({ error: "Finish the previous lesson first." });
    }

    const existing = await db.execute({
      sql: "SELECT 1 FROM lesson_progress WHERE user_id = ? AND lesson_id = ?",
      args: [req.userId, lesson.id],
    });

    if (existing.rows.length > 0) {
      const progress = await getProgress(req.userId);
      progress.earnedXp = 0;
      return res.json(progress);
    }

    await db.execute({
      sql: "INSERT INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)",
      args: [req.userId, lesson.id],
    });

    const progress = await getProgress(req.userId);
    progress.earnedXp = XP_PER_LESSON;
    res.json(progress);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/api/assessments", requireAuth, async (req, res) => {
  try {
    const completed = await getCompletedSet(req.userId);
    const results = await db.execute({
      sql: "SELECT assessment_id, best_score FROM assessment_results WHERE user_id = ?",
      args: [req.userId],
    });
    const best = {};
    results.rows.forEach((row) => { best[row.assessment_id] = row.best_score; });

    const tracks = {};
    for (const track of Object.keys(LESSON_COUNTS)) {
      tracks[track] = [];
      const count = Math.ceil(LESSON_COUNTS[track] / LESSONS_PER_ASSESSMENT);
      for (let number = 1; number <= count; number++) {
        const info = describeAssessment(track, number);
        const lessonsDone = await countCompletedInRange(completed, info);
        tracks[track].push({
          id: info.id,
          number: info.number,
          fromLesson: info.fromLesson,
          toLesson: info.toLesson,
          lessonsDone,
          lessonsTotal: info.lessonCount,
          unlocked: lessonsDone === info.lessonCount,
          ready: isBankReady(loadQuestions(info.id)),
          bestScore: best[info.id] === undefined ? null : best[info.id],
        });
      }
    }

    res.json({ tracks, questionCount: QUESTIONS_PER_ASSESSMENT, xpPerCorrect: XP_PER_CORRECT });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/api/assessments/:id", requireAuth, async (req, res) => {
  const info = parseAssessmentId(req.params.id);
  if (!info) return res.status(404).json({ error: "Unknown assessment." });

  try {
    const completed = await getCompletedSet(req.userId);
    if (await countCompletedInRange(completed, info) !== info.lessonCount) return res.status(403).json({ error: "Finish the lessons first." });

    const questions = loadQuestions(info.id);
    if (!isBankReady(questions)) return res.status(404).json({ error: "This assessment is not ready yet." });

    res.json({
      id: info.id,
      track: info.track,
      number: info.number,
      fromLesson: info.fromLesson,
      toLesson: info.toLesson,
      xpPerCorrect: XP_PER_CORRECT,
      questions: questions.map(({ q, options }) => ({ q, options })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/assessments/:id/submit", requireAuth, async (req, res) => {
  const info = parseAssessmentId(req.params.id);
  if (!info) return res.status(404).json({ error: "Unknown assessment." });

  try {
    const completed = await getCompletedSet(req.userId);
    if (await countCompletedInRange(completed, info) !== info.lessonCount) return res.status(403).json({ error: "Finish the lessons first." });

    const questions = loadQuestions(info.id);
    if (!isBankReady(questions)) return res.status(404).json({ error: "This assessment is not ready yet." });

    const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
    let score = 0;
    const results = questions.map((item, index) => {
      const chosen = answers[index];
      const isCorrect = Number.isInteger(chosen) && chosen === item.answer;
      if (isCorrect) score++;
      return { correct: isCorrect, chosen: Number.isInteger(chosen) ? chosen : null, answer: item.answer, explain: item.explain || "" };
    });

    const oldResult = await db.execute({
      sql: "SELECT best_score FROM assessment_results WHERE user_id = ? AND assessment_id = ?",
      args: [req.userId, info.id],
    });
    const previousBest = oldResult.rows[0] ? oldResult.rows[0].best_score : 0;

    await db.execute({
      sql: `INSERT INTO assessment_results (user_id, assessment_id, best_score)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id, assessment_id) DO UPDATE SET
              best_score = MAX(best_score, excluded.best_score),
              attempts = attempts + 1,
              updated_at = CURRENT_TIMESTAMP`,
      args: [req.userId, info.id, score],
    });

    const earnedXp = Math.max(0, score - previousBest) * XP_PER_CORRECT;
    res.json({
      score,
      total: questions.length,
      results,
      bestScore: Math.max(previousBest, score),
      earnedXp,
      progress: await getProgress(req.userId),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
});

// صفحة 404
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, "public", "404.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});