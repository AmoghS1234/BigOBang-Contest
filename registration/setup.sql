-- Create the registrations table for the separate registration website
-- This script does NOT drop your existing tables. It simply adds the new one.

CREATE TABLE IF NOT EXISTS registrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_name TEXT NOT NULL UNIQUE,
  p1_name TEXT NOT NULL,
  p1_usn TEXT NOT NULL UNIQUE,
  p2_name TEXT,
  p2_usn TEXT,
  college_email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (public registration)
CREATE POLICY "Allow public insert" ON registrations 
  FOR INSERT WITH CHECK (true);

-- Allow reading for admins (though backend scripts use service_role, so they bypass RLS)
CREATE POLICY "Allow read for all" ON registrations 
  FOR SELECT USING (true);
