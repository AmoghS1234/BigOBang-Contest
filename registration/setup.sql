-- Create the registrations table for the separate registration website
-- Run this script in Supabase SQL Editor

-- Drop existing table if you need to reset (BE CAREFUL - this deletes all data)
-- DROP TABLE IF EXISTS registrations;

CREATE TABLE IF NOT EXISTS registrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_name TEXT NOT NULL,
  p1_name TEXT NOT NULL,
  p1_usn TEXT NOT NULL,
  p2_name TEXT,
  p2_usn TEXT,
  college_email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),

  -- Constraints
  CONSTRAINT unique_team_name UNIQUE (team_name),
  CONSTRAINT unique_p1_usn UNIQUE (p1_usn),
  CONSTRAINT unique_p2_usn UNIQUE (p2_usn),
  CONSTRAINT different_players CHECK (p1_usn != p2_usn OR p2_usn IS NULL)
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_registrations_team_name ON registrations (LOWER(team_name));
CREATE INDEX IF NOT EXISTS idx_registrations_p1_usn ON registrations (UPPER(p1_usn));
CREATE INDEX IF NOT EXISTS idx_registrations_p2_usn ON registrations (UPPER(p2_usn));

-- Enable Row Level Security
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (public registration)
CREATE POLICY "Allow public insert" ON registrations
  FOR INSERT WITH CHECK (true);

-- Allow reading for checking duplicates
CREATE POLICY "Allow read for all" ON registrations
  FOR SELECT USING (true);

-- Function to check if a USN is already registered (as either p1 or p2)
CREATE OR REPLACE FUNCTION check_usn_exists(check_usn TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM registrations
    WHERE UPPER(p1_usn) = UPPER(check_usn)
       OR UPPER(p2_usn) = UPPER(check_usn)
  );
END;
$$ LANGUAGE plpgsql;
