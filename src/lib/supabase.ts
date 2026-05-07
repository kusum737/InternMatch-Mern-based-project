import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  full_name: string;
  college: string;
  location: string;
  github_url: string;
  linkedin_url: string;
  bio: string;
  skills: string[];
  created_at: string;
  updated_at: string;
};

export type Internship = {
  id: string;
  title: string;
  company: string;
  location: string;
  stipend: string;
  duration: string;
  description: string;
  required_skills: string[];
  apply_url: string;
  is_verified: boolean;
  posted_at: string;
};

export type Application = {
  id: string;
  user_id: string;
  internship_id: string;
  status: 'applied' | 'shortlisted' | 'rejected';
  applied_at: string;
  internships?: Internship;
};

export type RecommendedInternship = Internship & {
  match_score: number;
  matching_skills: string[];
  missing_skills: string[];
};

export function computeRecommendations(
  userSkills: string[],
  internships: Internship[]
): RecommendedInternship[] {
  const normalize = (s: string) => s.toLowerCase().trim();
  const userSet = new Set(userSkills.map(normalize));

  return internships
    .map((intern) => {
      const required = intern.required_skills.map(normalize);
      const matching = intern.required_skills.filter((s) => userSet.has(normalize(s)));
      const missing = intern.required_skills.filter((s) => !userSet.has(normalize(s)));
      const score = required.length > 0 ? Math.round((matching.length / required.length) * 100) : 0;
      return { ...intern, match_score: score, matching_skills: matching, missing_skills: missing };
    })
    .filter((i) => i.match_score > 0)
    .sort((a, b) => b.match_score - a.match_score)
    .slice(0, 5);
}
