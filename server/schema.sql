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
CREATE TABLE problem_progress (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id     UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  stage_id    INTEGER NOT NULL,
  problem_id  TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'unsolved'
              CHECK (status IN ('unsolved', 'solved')),
  attempts    INTEGER DEFAULT 0,
  hints_used  INTEGER DEFAULT 0,
  points      INTEGER DEFAULT 0,
  last_code   TEXT,               
  last_result JSONB,              
  last_language TEXT DEFAULT 'python',
  debug_case_verified BOOLEAN DEFAULT FALSE,
  solved_at   TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(team_id, problem_id)
);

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

INSERT INTO global_settings (id) VALUES (1);

-- ─── 5. RPC: record_submission ───────────────────────────────────────
CREATE OR REPLACE FUNCTION record_submission(
  p_team_id   UUID,
  p_stage_id  INTEGER,
  p_problem_id TEXT,
  p_code      TEXT,
  p_status    TEXT,
  p_language  TEXT DEFAULT 'python',
  p_result    TEXT DEFAULT NULL,
  p_points    INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_attempts INTEGER;
  v_status   TEXT;
BEGIN
  INSERT INTO problem_progress (team_id, stage_id, problem_id, status, attempts, last_code, last_language, last_result)
  VALUES (p_team_id, p_stage_id, p_problem_id, 'unsolved', 0, NULL, p_language, NULL)
  ON CONFLICT (team_id, problem_id) DO NOTHING;

  UPDATE problem_progress
  SET
    attempts = attempts + 1,
    last_code = p_code,
    last_language = p_language,
    last_result = CASE WHEN p_result IS NOT NULL THEN p_result::jsonb ELSE last_result END,
    status = CASE
      WHEN p_status = 'solved' THEN 'solved'
      ELSE status  
    END,
    points = CASE
      WHEN p_status = 'solved' THEN GREATEST(points, p_points)
      ELSE points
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
  INSERT INTO problem_progress (team_id, stage_id, problem_id)
  VALUES (p_team_id, p_stage_id, p_problem_id)
  ON CONFLICT (team_id, problem_id) DO NOTHING;

  UPDATE problem_progress
  SET hints_used = hints_used + 1
  WHERE team_id = p_team_id AND problem_id = p_problem_id;

  UPDATE teams
  SET hints_available = GREATEST(0, hints_available - 1)
  WHERE id = p_team_id;
END;
$$;

-- ─── 7. ROW LEVEL SECURITY ──────────────────────────────────────────
-- NOTE: We use custom auth (USN + join code), NOT Supabase Auth.
-- There is no JWT session, so JWT-based policies won't work.
-- Read is open; all writes go through the server (service_role key).
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE problem_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE global_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read for all" ON global_settings FOR SELECT USING (true);
CREATE POLICY "Allow read for all" ON users FOR SELECT USING (true);
CREATE POLICY "Allow read for all" ON teams FOR SELECT USING (true);
CREATE POLICY "Allow read for all" ON problem_progress FOR SELECT USING (true);
