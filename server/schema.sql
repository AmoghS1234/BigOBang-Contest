-- ╔══════════════════════════════════════════════════════════════════════╗
-- ║  ODYSSEY CONTEST PLATFORM — COMPLETE DATABASE SCHEMA               ║
-- ║  Run this ONCE in Supabase SQL Editor to set up everything.        ║
-- ║  WARNING: This DROPS all existing tables and data!                 ║
-- ╚══════════════════════════════════════════════════════════════════════╝

-- ─── Drop existing objects ───────────────────────────────────────────
DROP FUNCTION IF EXISTS record_submission(uuid, integer, text, text, text, text, text) CASCADE;
DROP FUNCTION IF EXISTS increment_problem_hint(uuid, text, integer) CASCADE;
DROP TABLE IF EXISTS problem_progress CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS teams CASCADE;
DROP TABLE IF EXISTS global_settings CASCADE;

-- ─── 1. TEAMS ────────────────────────────────────────────────────────
CREATE TABLE teams (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name            TEXT NOT NULL,
  join_code       TEXT NOT NULL UNIQUE,
  score           INTEGER DEFAULT 0,
  bonus_score     INTEGER DEFAULT 0,
  hints_available INTEGER DEFAULT 0,
  is_disqualified BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- ─── 2. USERS ────────────────────────────────────────────────────────
CREATE TABLE users (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  usn        TEXT NOT NULL UNIQUE,
  full_name  TEXT NOT NULL,
  team_id    UUID REFERENCES teams(id) ON DELETE SET NULL,
  role       TEXT DEFAULT 'player',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── 3. PROBLEM PROGRESS ────────────────────────────────────────────
-- One row per team per problem. Initialized when teams are imported.
CREATE TABLE problem_progress (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id     UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  stage_id    INTEGER NOT NULL,
  problem_id  TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'unsolved'
              CHECK (status IN ('unsolved', 'solved')),
  attempts    INTEGER DEFAULT 0,
  hints_used  INTEGER DEFAULT 0,
  last_code   TEXT,               -- latest submitted code (for persistence)
  last_result JSONB,              -- latest test result object (for UI restore)
  last_language TEXT DEFAULT 'python',
  solved_at   TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(team_id, problem_id)
);

-- Index for fast lookups
CREATE INDEX idx_progress_team ON problem_progress(team_id);
CREATE INDEX idx_progress_problem ON problem_progress(problem_id);

-- ─── 4. GLOBAL SETTINGS ─────────────────────────────────────────────
CREATE TABLE global_settings (
  id              INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  current_phase   TEXT DEFAULT 'pre_launch',
  global_message  TEXT DEFAULT '',
  is_paused       BOOLEAN DEFAULT FALSE,
  timer_end       TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- Insert default row
INSERT INTO global_settings (id) VALUES (1);

-- ─── 5. RPC: record_submission ───────────────────────────────────────
-- Called on EVERY submission attempt (pass or fail).
-- Increments attempts, updates status/code/result, returns new count.
CREATE OR REPLACE FUNCTION record_submission(
  p_team_id   UUID,
  p_stage_id  INTEGER,
  p_problem_id TEXT,
  p_code      TEXT,
  p_status    TEXT,
  p_language  TEXT DEFAULT 'python',
  p_result    TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_attempts INTEGER;
  v_status   TEXT;
BEGIN
  -- Upsert: create row if it doesn't exist (safety net)
  INSERT INTO problem_progress (team_id, stage_id, problem_id, status, attempts, last_code, last_language, last_result)
  VALUES (p_team_id, p_stage_id, p_problem_id, 'unsolved', 0, NULL, p_language, NULL)
  ON CONFLICT (team_id, problem_id) DO NOTHING;

  -- Increment attempts and update fields
  UPDATE problem_progress
  SET
    attempts = attempts + 1,
    last_code = p_code,
    last_language = p_language,
    last_result = CASE WHEN p_result IS NOT NULL THEN p_result::jsonb ELSE last_result END,
    status = CASE
      WHEN p_status = 'solved' THEN 'solved'
      ELSE status  -- don't overwrite 'solved' with 'unsolved'
    END,
    solved_at = CASE
      WHEN p_status = 'solved' AND solved_at IS NULL THEN now()
      ELSE solved_at
    END
  WHERE team_id = p_team_id AND problem_id = p_problem_id
  RETURNING attempts, status INTO v_attempts, v_status;

  RETURN jsonb_build_object('attempts', v_attempts, 'status', v_status);
END;
$$;

-- ─── 6. RPC: increment_problem_hint ──────────────────────────────────
-- When a student uses a hint on a specific problem.
CREATE OR REPLACE FUNCTION increment_problem_hint(
  p_team_id    UUID,
  p_problem_id TEXT,
  p_stage_id   INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Upsert safety net
  INSERT INTO problem_progress (team_id, stage_id, problem_id)
  VALUES (p_team_id, p_stage_id, p_problem_id)
  ON CONFLICT (team_id, problem_id) DO NOTHING;

  -- Increment hint count on the problem
  UPDATE problem_progress
  SET hints_used = hints_used + 1
  WHERE team_id = p_team_id AND problem_id = p_problem_id;

  -- Decrease team's available hints
  UPDATE teams
  SET hints_available = GREATEST(0, hints_available - 1)
  WHERE id = p_team_id;
END;
$$;

-- ─── 7. ROW LEVEL SECURITY ──────────────────────────────────────────
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE problem_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE global_settings ENABLE ROW LEVEL SECURITY;

-- Global settings: everyone can read (phase, timer, etc.)
CREATE POLICY "Allow read for all" ON global_settings FOR SELECT USING (true);

-- Users: everyone can read (needed for login lookup by USN)
CREATE POLICY "Allow read for all" ON users FOR SELECT USING (true);

-- Teams: students can only read their OWN team (prevents join_code leaks)
-- The user's team_id is looked up from the users table via their USN.
CREATE POLICY "Team members can read own team" ON teams
  FOR SELECT USING (
    id IN (SELECT team_id FROM users WHERE usn = current_setting('request.jwt.claims', true)::jsonb->>'sub')
    OR current_setting('role') = 'service_role'
  );

-- Problem progress: students can only read their OWN team's progress
-- Prevents copying code from other teams via browser console.
CREATE POLICY "Team members can read own progress" ON problem_progress
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM users WHERE usn = current_setting('request.jwt.claims', true)::jsonb->>'sub')
    OR current_setting('role') = 'service_role'
  );

-- Only service role (server) can write — enforced by default since
-- no INSERT/UPDATE/DELETE policies exist for anon/authenticated roles.

-- ╔══════════════════════════════════════════════════════════════════════╗
-- ║  DONE! Now run `node import-teams.js` to populate teams and        ║
-- ║  initialize problem_progress rows for every team.                  ║
-- ╚══════════════════════════════════════════════════════════════════════╝
