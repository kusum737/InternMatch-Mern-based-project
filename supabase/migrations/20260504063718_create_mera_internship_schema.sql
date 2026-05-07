
/*
  # MeraInternship – Initial Schema

  1. New Tables
    - `profiles` – Extended user data linked to auth.users
      - id (uuid, FK to auth.users)
      - full_name (text)
      - college (text)
      - location (text)
      - github_url (text)
      - linkedin_url (text)
      - bio (text)
      - skills (text[]) – array of skill strings
      - created_at / updated_at

    - `internships` – Internship listings
      - id (uuid, PK)
      - title (text)
      - company (text)
      - location (text)
      - stipend (text)
      - duration (text)
      - description (text)
      - required_skills (text[])
      - apply_url (text)
      - is_verified (boolean)
      - posted_at (timestamptz)

    - `applications` – Tracks which user applied to which internship
      - id (uuid, PK)
      - user_id (uuid, FK profiles)
      - internship_id (uuid, FK internships)
      - status (text) – applied | shortlisted | rejected
      - applied_at (timestamptz)

  2. Security
    - RLS enabled on all tables
    - Profiles: users can read/update only their own
    - Internships: everyone authenticated can read; only service role can insert
    - Applications: users can insert/select their own rows

  3. Seed Data
    - 15 sample internships covering various tech domains
*/

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  college text DEFAULT '',
  location text DEFAULT '',
  github_url text DEFAULT '',
  linkedin_url text DEFAULT '',
  bio text DEFAULT '',
  skills text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- INTERNSHIPS
CREATE TABLE IF NOT EXISTS internships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  company text NOT NULL,
  location text NOT NULL DEFAULT 'Remote',
  stipend text NOT NULL DEFAULT 'Unpaid',
  duration text NOT NULL DEFAULT '3 months',
  description text DEFAULT '',
  required_skills text[] DEFAULT '{}',
  apply_url text DEFAULT '',
  is_verified boolean DEFAULT true,
  posted_at timestamptz DEFAULT now()
);

ALTER TABLE internships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view internships"
  ON internships FOR SELECT
  TO authenticated
  USING (true);

-- APPLICATIONS
CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  internship_id uuid NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'applied',
  applied_at timestamptz DEFAULT now(),
  UNIQUE(user_id, internship_id)
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own applications"
  ON applications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own applications"
  ON applications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own applications"
  ON applications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- AUTO-UPDATE updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- SEED INTERNSHIPS
INSERT INTO internships (title, company, location, stipend, duration, description, required_skills, apply_url, is_verified) VALUES
('Frontend Developer Intern', 'TechMahindra', 'Pune, Maharashtra', '₹15,000/month', '3 months', 'Work on React-based enterprise dashboards. Collaborate with senior devs on UI components and performance optimization.', ARRAY['React', 'JavaScript', 'CSS', 'HTML'], 'https://techmahindra.com/careers', true),
('Backend Engineer Intern', 'Infosys', 'Bengaluru, Karnataka', '₹12,000/month', '6 months', 'Build and maintain RESTful APIs using Node.js and Express. Work with MongoDB and PostgreSQL databases.', ARRAY['Node.js', 'Express', 'MongoDB', 'JavaScript'], 'https://infosys.com/careers', true),
('Full Stack Developer Intern', 'Wipro', 'Hyderabad, Telangana', '₹18,000/month', '4 months', 'End-to-end development using the MERN stack. Deploy on AWS and work with Agile teams.', ARRAY['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript'], 'https://wipro.com/careers', true),
('Data Science Intern', 'Flipkart', 'Bengaluru, Karnataka', '₹20,000/month', '3 months', 'Analyze large datasets, build ML models for recommendation engines and customer segmentation.', ARRAY['Python', 'Machine Learning', 'Pandas', 'NumPy', 'SQL'], 'https://flipkart.com/careers', true),
('Android Developer Intern', 'Paytm', 'Noida, Uttar Pradesh', '₹16,000/month', '6 months', 'Develop and maintain Android applications using Java and Kotlin. Integrate payment SDKs.', ARRAY['Java', 'Kotlin', 'Android', 'REST APIs'], 'https://paytm.com/careers', true),
('Cloud Infrastructure Intern', 'Amazon India', 'Hyderabad, Telangana', '₹25,000/month', '3 months', 'Work with AWS services including EC2, S3, and Lambda. Automate deployments using Terraform.', ARRAY['AWS', 'Python', 'Linux', 'Docker', 'Terraform'], 'https://amazon.jobs', true),
('Machine Learning Intern', 'Google India', 'Bengaluru, Karnataka', '₹30,000/month', '3 months', 'Research and implement ML models. Work on NLP pipelines and model optimization for production.', ARRAY['Python', 'TensorFlow', 'Machine Learning', 'NLP', 'Mathematics'], 'https://careers.google.com', true),
('UI/UX Design Intern', 'Zomato', 'Gurugram, Haryana', '₹14,000/month', '3 months', 'Design intuitive user interfaces for mobile and web. Conduct user research and usability testing.', ARRAY['Figma', 'Adobe XD', 'UI Design', 'User Research', 'Prototyping'], 'https://zomato.com/careers', true),
('DevOps Intern', 'Razorpay', 'Bengaluru, Karnataka', '₹20,000/month', '4 months', 'Implement CI/CD pipelines, manage Kubernetes clusters, and monitor production systems.', ARRAY['Docker', 'Kubernetes', 'Jenkins', 'Linux', 'Python'], 'https://razorpay.com/careers', true),
('iOS Developer Intern', 'BYJU''S', 'Bengaluru, Karnataka', '₹15,000/month', '6 months', 'Build educational iOS apps using Swift. Implement video streaming and interactive learning modules.', ARRAY['Swift', 'iOS', 'Xcode', 'Objective-C', 'REST APIs'], 'https://byjus.com/careers', true),
('Cybersecurity Intern', 'HCL Technologies', 'Chennai, Tamil Nadu', '₹13,000/month', '3 months', 'Conduct vulnerability assessments, penetration testing, and security audits for enterprise clients.', ARRAY['Cybersecurity', 'Python', 'Linux', 'Networking', 'OWASP'], 'https://hcltech.com/careers', true),
('Blockchain Developer Intern', 'Polygon', 'Mumbai, Maharashtra', '₹22,000/month', '4 months', 'Develop smart contracts on Ethereum and Polygon. Build DApps with Web3.js and Solidity.', ARRAY['Solidity', 'Ethereum', 'JavaScript', 'Web3.js', 'Blockchain'], 'https://polygon.technology/careers', true),
('Data Analyst Intern', 'OYO Rooms', 'Gurugram, Haryana', '₹12,000/month', '3 months', 'Analyze booking patterns, create dashboards in Tableau, and present insights to business teams.', ARRAY['SQL', 'Python', 'Tableau', 'Excel', 'Statistics'], 'https://oyorooms.com/careers', true),
('React Native Intern', 'PhonePe', 'Bengaluru, Karnataka', '₹18,000/month', '6 months', 'Develop cross-platform mobile apps using React Native for one of India''s largest fintech platforms.', ARRAY['React Native', 'JavaScript', 'React', 'Mobile Development'], 'https://phonepe.com/careers', true),
('Software Testing Intern', 'Tata Consultancy Services', 'Multiple Cities', '₹10,000/month', '3 months', 'Perform manual and automated testing using Selenium and Jest. Write test cases and bug reports.', ARRAY['Selenium', 'Java', 'Testing', 'Automation', 'JIRA'], 'https://tcs.com/careers', true);
