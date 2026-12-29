const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'skillbridge.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')),
  department TEXT DEFAULT '',
  graduation_year INTEGER DEFAULT 2027,
  skills TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('Job','Internship')),
  location TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'Hybrid',
  description TEXT NOT NULL,
  skills TEXT DEFAULT '',
  stipend TEXT DEFAULT '',
  deadline TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  cover_note TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Applied' CHECK(status IN ('Applied','Under Review','Shortlisted','Rejected','Selected')),
  applied_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, opportunity_id)
);
CREATE TABLE IF NOT EXISTS application_status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL CHECK(new_status IN ('Applied','Under Review','Shortlisted','Rejected','Selected')),
  changed_by_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  note TEXT NOT NULL DEFAULT '',
  changed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_application_status_history_application
  ON application_status_history(application_id, changed_at, id);

CREATE TABLE IF NOT EXISTS saved_opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, opportunity_id)
);
CREATE INDEX IF NOT EXISTS idx_saved_opportunities_user
  ON saved_opportunities(user_id, saved_at DESC);

CREATE TABLE IF NOT EXISTS career_goals (id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,title TEXT NOT NULL,target_role TEXT NOT NULL,target_date TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','completed','paused','cancelled')),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_career_goals_user_status ON career_goals(user_id,status,target_date);
CREATE TABLE IF NOT EXISTS learning_tasks (id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,goal_id INTEGER REFERENCES career_goals(id) ON DELETE SET NULL,title TEXT NOT NULL,category TEXT NOT NULL DEFAULT 'practice',estimated_hours REAL NOT NULL DEFAULT 0 CHECK(estimated_hours>=0),status TEXT NOT NULL DEFAULT 'not_started' CHECK(status IN ('not_started','in_progress','completed')),due_date TEXT,completed_at TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_learning_tasks_user_status ON learning_tasks(user_id,status,due_date);
CREATE TABLE IF NOT EXISTS interview_practice_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,role TEXT NOT NULL,topic TEXT NOT NULL,duration_minutes INTEGER NOT NULL CHECK(duration_minutes BETWEEN 1 AND 240),clarity INTEGER NOT NULL CHECK(clarity BETWEEN 1 AND 5),relevance INTEGER NOT NULL CHECK(relevance BETWEEN 1 AND 5),structure INTEGER NOT NULL CHECK(structure BETWEEN 1 AND 5),confidence INTEGER NOT NULL CHECK(confidence BETWEEN 1 AND 5),score REAL NOT NULL,notes TEXT NOT NULL DEFAULT '',practiced_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_interview_practice_user_date ON interview_practice_sessions(user_id,practiced_at DESC);

CREATE TABLE IF NOT EXISTS student_projects (id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,title TEXT NOT NULL,description TEXT NOT NULL,technologies TEXT NOT NULL DEFAULT '[]',repository_url TEXT NOT NULL DEFAULT '',demo_url TEXT NOT NULL DEFAULT '',start_date TEXT,end_date TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_student_projects_user ON student_projects(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS student_resume_profiles (user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,summary TEXT NOT NULL DEFAULT '',education TEXT NOT NULL DEFAULT '',experience TEXT NOT NULL DEFAULT '',skills TEXT NOT NULL DEFAULT '[]',links TEXT NOT NULL DEFAULT '[]',updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);

`);

module.exports = db;
