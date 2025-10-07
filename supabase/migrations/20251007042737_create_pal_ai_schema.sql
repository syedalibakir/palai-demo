/*
  # PAL AI Database Schema

  ## Overview
  Complete schema for AI-powered college counseling platform with student and counselor roles.

  ## New Tables
  
  ### Core Tables
  - `users` - All platform users with role-based access
    - `id` (uuid, primary key)
    - `role` (text, enum: student/counselor)
    - `name` (text)
    - `email` (text, unique)
    - `avatar_url` (text, optional)
    - `created_at` (timestamptz)
  
  - `student_profiles` - Extended student information
    - `user_id` (uuid, FK to users)
    - `academics` (jsonb, GPA, test scores, coursework)
    - `interests` (jsonb, academic interests, career goals)
    - `prefs` (jsonb, college preferences)
    - `updated_at` (timestamptz)
  
  - `colleges` - College database
    - `id` (uuid, primary key)
    - `name` (text)
    - `location` (text)
    - `selectivity` (text, enum: Most Selective/Highly/Moderate/Less)
    - `cost_band` (text)
    - `majors` (jsonb, array of programs)
    - `culture_tags` (jsonb, campus culture descriptors)
    - `acceptance_rate` (numeric)
  
  ### College List Management
  - `student_college_lists` - Student's college list configuration
    - `id` (uuid, primary key)
    - `student_id` (uuid, FK to users)
    - `mix_config` (jsonb, reach/match/safety distribution)
    - `balance` (jsonb, calculated distribution)
    - `locked` (boolean, counselor lock)
    - `created_at` (timestamptz)
  
  - `list_items` - Individual colleges on student's list
    - `id` (uuid, primary key)
    - `list_id` (uuid, FK to student_college_lists)
    - `college_id` (uuid, FK to colleges)
    - `band` (text, enum: Safety/Match/Reach/Lottery)
    - `fit_score` (numeric, 0-100)
    - `why_here` (text, AI-generated fit reasoning)
    - `stage` (text, enum: Interested/Applying/Applied/Decision)
    - `notes` (text)
    - `created_at` (timestamptz)
  
  ### Essays & Feedback
  - `essays` - Student essays
    - `id` (uuid, primary key)
    - `student_id` (uuid, FK to users)
    - `title` (text)
    - `prompt` (text)
    - `body` (text)
    - `status` (text, enum: Draft/Review/Revised/Final)
    - `admit_band` (text, optional target college tier)
    - `word_count` (integer)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
  
  - `essay_comments` - Inline essay feedback
    - `id` (uuid, primary key)
    - `essay_id` (uuid, FK to essays)
    - `author_id` (uuid, FK to users)
    - `selection_range` (jsonb, {start, end} positions)
    - `body` (text)
    - `resolved` (boolean)
    - `created_at` (timestamptz)
  
  ### Activities & Impact
  - `activities` - Extracurricular activities
    - `id` (uuid, primary key)
    - `student_id` (uuid, FK to users)
    - `title` (text)
    - `role` (text)
    - `start_date` (date)
    - `end_date` (date, optional)
    - `hours_per_week` (numeric)
    - `impact` (jsonb, leadership, achievement metrics)
    - `significance_score` (numeric, 0-100 AI calculated)
    - `created_at` (timestamptz)
  
  ### Supplements & Deadlines
  - `supplements` - College-specific supplemental essays
    - `id` (uuid, primary key)
    - `student_id` (uuid, FK to users)
    - `college_id` (uuid, FK to colleges)
    - `prompt` (text)
    - `word_limit` (integer)
    - `status` (text, enum: Not Started/Draft/Complete)
    - `due_date` (date)
    - `body` (text)
    - `created_at` (timestamptz)
  
  - `deadlines` - Important dates tracker
    - `id` (uuid, primary key)
    - `student_id` (uuid, FK to users)
    - `label` (text)
    - `due_at` (timestamptz)
    - `kind` (text, enum: Essay/Supplement/Scholarship/Application)
    - `status` (text, enum: Upcoming/Complete/Overdue)
    - `created_at` (timestamptz)
  
  ### Financial Aid
  - `scholarships` - Scholarship opportunities
    - `id` (uuid, primary key)
    - `name` (text)
    - `provider` (text)
    - `amount_min` (integer)
    - `amount_max` (integer)
    - `deadline` (date)
    - `criteria` (jsonb, eligibility requirements)
    - `url` (text)

  ## Security
  - RLS enabled on all tables
  - Students can only access their own data
  - Counselors can access all student data
  - Policies enforce role-based permissions
*/

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('student', 'counselor')),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Counselors can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'counselor'
    )
  );

-- Student profiles
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  academics jsonb DEFAULT '{}'::jsonb,
  interests jsonb DEFAULT '{}'::jsonb,
  prefs jsonb DEFAULT '{}'::jsonb,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own profile"
  ON student_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Students can update own profile"
  ON student_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Counselors can view all profiles"
  ON student_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'counselor'
    )
  );

-- Colleges
CREATE TABLE IF NOT EXISTS colleges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text NOT NULL,
  selectivity text NOT NULL CHECK (selectivity IN ('Most Selective', 'Highly Selective', 'Moderately Selective', 'Less Selective')),
  cost_band text,
  majors jsonb DEFAULT '[]'::jsonb,
  culture_tags jsonb DEFAULT '[]'::jsonb,
  acceptance_rate numeric,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view colleges"
  ON colleges FOR SELECT
  TO authenticated
  USING (true);

-- Student college lists
CREATE TABLE IF NOT EXISTS student_college_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mix_config jsonb DEFAULT '{}'::jsonb,
  balance jsonb DEFAULT '{}'::jsonb,
  locked boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE student_college_lists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own lists"
  ON student_college_lists FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Students can manage own lists"
  ON student_college_lists FOR ALL
  TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Counselors can view all lists"
  ON student_college_lists FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'counselor'
    )
  );

CREATE POLICY "Counselors can update lists"
  ON student_college_lists FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'counselor'
    )
  );

-- List items
CREATE TABLE IF NOT EXISTS list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES student_college_lists(id) ON DELETE CASCADE,
  college_id uuid NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  band text NOT NULL CHECK (band IN ('Safety', 'Match', 'Reach', 'Lottery')),
  fit_score numeric CHECK (fit_score >= 0 AND fit_score <= 100),
  why_here text,
  stage text DEFAULT 'Interested' CHECK (stage IN ('Interested', 'Applying', 'Applied', 'Decision')),
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE list_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own list items"
  ON list_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM student_college_lists
      WHERE student_college_lists.id = list_items.list_id
      AND student_college_lists.student_id = auth.uid()
    )
  );

CREATE POLICY "Students can manage own list items"
  ON list_items FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM student_college_lists
      WHERE student_college_lists.id = list_items.list_id
      AND student_college_lists.student_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM student_college_lists
      WHERE student_college_lists.id = list_items.list_id
      AND student_college_lists.student_id = auth.uid()
    )
  );

CREATE POLICY "Counselors can view all list items"
  ON list_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'counselor'
    )
  );

-- Essays
CREATE TABLE IF NOT EXISTS essays (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  prompt text NOT NULL,
  body text DEFAULT '',
  status text DEFAULT 'Draft' CHECK (status IN ('Draft', 'Review', 'Revised', 'Final')),
  admit_band text,
  word_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE essays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own essays"
  ON essays FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Students can manage own essays"
  ON essays FOR ALL
  TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Counselors can view all essays"
  ON essays FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'counselor'
    )
  );

-- Essay comments
CREATE TABLE IF NOT EXISTS essay_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  essay_id uuid NOT NULL REFERENCES essays(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  selection_range jsonb,
  body text NOT NULL,
  resolved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE essay_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments on accessible essays"
  ON essay_comments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM essays
      WHERE essays.id = essay_comments.essay_id
      AND (essays.student_id = auth.uid() OR EXISTS (
        SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'counselor'
      ))
    )
  );

CREATE POLICY "Users can create comments on accessible essays"
  ON essay_comments FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = author_id AND
    EXISTS (
      SELECT 1 FROM essays
      WHERE essays.id = essay_comments.essay_id
      AND (essays.student_id = auth.uid() OR EXISTS (
        SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'counselor'
      ))
    )
  );

-- Activities
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  role text,
  start_date date,
  end_date date,
  hours_per_week numeric,
  impact jsonb DEFAULT '{}'::jsonb,
  significance_score numeric DEFAULT 0 CHECK (significance_score >= 0 AND significance_score <= 100),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own activities"
  ON activities FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Students can manage own activities"
  ON activities FOR ALL
  TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Counselors can view all activities"
  ON activities FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'counselor'
    )
  );

-- Supplements
CREATE TABLE IF NOT EXISTS supplements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  college_id uuid NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  prompt text NOT NULL,
  word_limit integer,
  status text DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'Draft', 'Complete')),
  due_date date,
  body text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE supplements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own supplements"
  ON supplements FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Students can manage own supplements"
  ON supplements FOR ALL
  TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Counselors can view all supplements"
  ON supplements FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'counselor'
    )
  );

-- Deadlines
CREATE TABLE IF NOT EXISTS deadlines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label text NOT NULL,
  due_at timestamptz NOT NULL,
  kind text NOT NULL CHECK (kind IN ('Essay', 'Supplement', 'Scholarship', 'Application')),
  status text DEFAULT 'Upcoming' CHECK (status IN ('Upcoming', 'Complete', 'Overdue')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE deadlines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own deadlines"
  ON deadlines FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Students can manage own deadlines"
  ON deadlines FOR ALL
  TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Counselors can view all deadlines"
  ON deadlines FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'counselor'
    )
  );

-- Scholarships
CREATE TABLE IF NOT EXISTS scholarships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  provider text NOT NULL,
  amount_min integer,
  amount_max integer,
  deadline date,
  criteria jsonb DEFAULT '{}'::jsonb,
  url text
);

ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view scholarships"
  ON scholarships FOR SELECT
  TO authenticated
  USING (true);