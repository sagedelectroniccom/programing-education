const { createClient } = require("@libsql/client");

// حط الـ URL بتاعك هنا
const db = createClient({
  url: "libsql://programming-education-sagedelectroniccom.aws-eu-central-1.turso.io",
  // حط التوكن الجديد بتاعك هنا (اللي عملته بعد ما لغيت القديم)
  authToken: "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTYzMTY1NTUsImlkIjoiMDFhMjNjY2YtMGUwMS03NDVhLWJkN2EtYzhmNWJmNzk0MTM2Iiwia2lkIjoiVG9sc1JJZXROOWJoMmdmN3ViSDVpakRjWmdPRTRHX2pyQUtka1ZrSTIyRSIsInJpZCI6IjlhMjkwZTMxLTQ4ZTItNGFjMi05ZGY0LWRlYTNkODMyYWRiYSJ9.a851V1XVjRNeebVLbgsJj5QJMmsSMI4NuO7SesUqv9-TXm9JOHmwn-LFF7dXk8Krl6s9mXNsifpaUE5rLJFSDw", 
});

// إنشاء الجداول
async function setupDatabase() {
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS lesson_progress (
        user_id INTEGER NOT NULL,
        lesson_id TEXT NOT NULL,
        completed_at TEXT DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, lesson_id)
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS assessment_results (
        user_id INTEGER NOT NULL,
        assessment_id TEXT NOT NULL,
        best_score INTEGER NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, assessment_id)
      )
    `);
    console.log("Database tables are ready.");
  } catch (error) {
    console.error("Error setting up database:", error);
  }
}

setupDatabase();

module.exports = db;