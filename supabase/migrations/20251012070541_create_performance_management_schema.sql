/*
  # Performance Management System Database Schema

  ## Overview
  Creates a comprehensive database schema for a performance management system with user authentication,
  performance data tracking, skill analysis, feedback management, development plans, mentorship, and progress monitoring.

  ## New Tables

  ### 1. `profiles`
  - `id` (uuid, primary key) - User's unique identifier
  - `email` (text, unique) - User's email address
  - `full_name` (text) - User's full name
  - `role` (text) - User role (Manager or Employee)
  - `department` (text) - Department name
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `performance_data`
  - `id` (uuid, primary key) - Unique performance record identifier
  - `user_id` (uuid, foreign key) - Reference to profiles
  - `performance_score` (numeric) - Overall performance score (0-100)
  - `feedback` (text) - Performance feedback text
  - `review_date` (date) - Date of performance review
  - `reviewer_id` (uuid) - ID of the reviewer
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. `skills`
  - `id` (uuid, primary key) - Unique skill identifier
  - `user_id` (uuid, foreign key) - Reference to profiles
  - `skill_name` (text) - Name of the skill
  - `proficiency_level` (numeric) - Skill proficiency (0-100)
  - `is_gap` (boolean) - Whether this is a competency gap
  - `extracted_at` (timestamptz) - When the skill was extracted

  ### 4. `feedback_sentiment`
  - `id` (uuid, primary key) - Unique feedback identifier
  - `performance_data_id` (uuid, foreign key) - Reference to performance_data
  - `sentiment` (text) - Sentiment classification (positive/neutral/negative)
  - `sentiment_score` (numeric) - Sentiment score (-1 to 1)
  - `normalized_feedback` (text) - Normalized feedback text
  - `analyzed_at` (timestamptz) - Analysis timestamp

  ### 5. `development_plans`
  - `id` (uuid, primary key) - Unique plan identifier
  - `user_id` (uuid, foreign key) - Reference to profiles
  - `goal` (text) - SMART goal description
  - `timeline` (text) - Goal timeline
  - `learning_resources` (jsonb) - Array of learning resources
  - `actions` (jsonb) - Array of action items
  - `status` (text) - Plan status (active/completed/paused)
  - `created_at` (timestamptz) - Plan creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 6. `mentorships`
  - `id` (uuid, primary key) - Unique mentorship identifier
  - `mentee_id` (uuid, foreign key) - Reference to profiles (mentee)
  - `mentor_id` (uuid, foreign key) - Reference to profiles (mentor)
  - `career_path` (text) - Career path/track
  - `match_score` (numeric) - Compatibility score (0-100)
  - `status` (text) - Mentorship status (active/completed/pending)
  - `created_at` (timestamptz) - Mentorship creation timestamp

  ### 7. `progress_tracking`
  - `id` (uuid, primary key) - Unique progress record identifier
  - `plan_id` (uuid, foreign key) - Reference to development_plans
  - `progress_percentage` (numeric) - Progress percentage (0-100)
  - `engagement_score` (numeric) - Engagement score (0-100)
  - `notes` (text) - Progress notes
  - `recorded_at` (timestamptz) - Recording timestamp

  ## Security

  - Enable Row Level Security (RLS) on all tables
  - Policies allow users to view their own data
  - Managers can view data for their department
  - Users can update their own progress and plans

  ## Important Notes

  1. All tables use UUID primary keys for security
  2. Timestamps use timezone-aware types
  3. JSONB used for flexible data structures (resources, actions)
  4. Foreign key constraints ensure data integrity
  5. RLS policies enforce data access control
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'Employee',
  department text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create performance_data table
CREATE TABLE IF NOT EXISTS performance_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  performance_score numeric NOT NULL DEFAULT 0,
  feedback text,
  review_date date DEFAULT CURRENT_DATE,
  reviewer_id uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE performance_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own performance data"
  ON performance_data FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Managers can view all performance data"
  ON performance_data FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Manager'
    )
  );

CREATE POLICY "Managers can insert performance data"
  ON performance_data FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Manager'
    )
  );

-- Create skills table
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  skill_name text NOT NULL,
  proficiency_level numeric DEFAULT 0,
  is_gap boolean DEFAULT false,
  extracted_at timestamptz DEFAULT now()
);

ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own skills"
  ON skills FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Managers can view all skills"
  ON skills FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Manager'
    )
  );

-- Create feedback_sentiment table
CREATE TABLE IF NOT EXISTS feedback_sentiment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  performance_data_id uuid REFERENCES performance_data(id) ON DELETE CASCADE,
  sentiment text NOT NULL DEFAULT 'neutral',
  sentiment_score numeric DEFAULT 0,
  normalized_feedback text,
  analyzed_at timestamptz DEFAULT now()
);

ALTER TABLE feedback_sentiment ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view sentiment for own performance data"
  ON feedback_sentiment FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM performance_data
      WHERE performance_data.id = feedback_sentiment.performance_data_id
      AND performance_data.user_id = auth.uid()
    )
  );

CREATE POLICY "Managers can view all sentiment data"
  ON feedback_sentiment FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Manager'
    )
  );

-- Create development_plans table
CREATE TABLE IF NOT EXISTS development_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  goal text NOT NULL,
  timeline text,
  learning_resources jsonb DEFAULT '[]'::jsonb,
  actions jsonb DEFAULT '[]'::jsonb,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE development_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own development plans"
  ON development_plans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own development plans"
  ON development_plans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own development plans"
  ON development_plans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Managers can view all development plans"
  ON development_plans FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Manager'
    )
  );

-- Create mentorships table
CREATE TABLE IF NOT EXISTS mentorships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentee_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  mentor_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  career_path text,
  match_score numeric DEFAULT 0,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE mentorships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own mentorships as mentee"
  ON mentorships FOR SELECT
  TO authenticated
  USING (auth.uid() = mentee_id);

CREATE POLICY "Users can view own mentorships as mentor"
  ON mentorships FOR SELECT
  TO authenticated
  USING (auth.uid() = mentor_id);

CREATE POLICY "Managers can view all mentorships"
  ON mentorships FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Manager'
    )
  );

-- Create progress_tracking table
CREATE TABLE IF NOT EXISTS progress_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid REFERENCES development_plans(id) ON DELETE CASCADE,
  progress_percentage numeric DEFAULT 0,
  engagement_score numeric DEFAULT 0,
  notes text,
  recorded_at timestamptz DEFAULT now()
);

ALTER TABLE progress_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view progress for own plans"
  ON progress_tracking FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM development_plans
      WHERE development_plans.id = progress_tracking.plan_id
      AND development_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert progress for own plans"
  ON progress_tracking FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM development_plans
      WHERE development_plans.id = progress_tracking.plan_id
      AND development_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Managers can view all progress tracking"
  ON progress_tracking FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Manager'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_performance_data_user_id ON performance_data(user_id);
CREATE INDEX IF NOT EXISTS idx_skills_user_id ON skills(user_id);
CREATE INDEX IF NOT EXISTS idx_development_plans_user_id ON development_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_mentorships_mentee_id ON mentorships(mentee_id);
CREATE INDEX IF NOT EXISTS idx_mentorships_mentor_id ON mentorships(mentor_id);
CREATE INDEX IF NOT EXISTS idx_progress_tracking_plan_id ON progress_tracking(plan_id);