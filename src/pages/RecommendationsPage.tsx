import { useEffect, useState } from 'react';
import { Sparkles, AlertCircle, Loader2, Brain, Target, BookOpen } from 'lucide-react';
import { supabase, Internship, RecommendedInternship, computeRecommendations } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import InternshipCard from '../components/InternshipCard';

type Page = 'dashboard' | 'internships' | 'recommendations' | 'profile' | 'applications';

type Props = { onNavigate: (page: Page) => void };

export default function RecommendationsPage({ onNavigate }: Props) {
  const { user, profile } = useAuth();
  const [recommendations, setRecommendations] = useState<RecommendedInternship[]>([]);
  const [applications, setApplications] = useState<Set<string>>(new Set());
  const [allSkillsNeeded, setAllSkillsNeeded] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    async function load() {
      const [{ data: internships }, { data: aData }] = await Promise.all([
        supabase.from('internships').select('*'),
        supabase.from('applications').select('internship_id').eq('user_id', user!.id),
      ]);
      setApplications(new Set((aData || []).map((a: { internship_id: string }) => a.internship_id)));

      if (profile?.skills?.length && internships) {
        const recos = computeRecommendations(profile.skills, internships as Internship[]);
        setRecommendations(recos);
        const allMissing = recos.flatMap((r) => r.missing_skills);
        const unique = [...new Set(allMissing)];
        setAllSkillsNeeded(unique.slice(0, 8));
      }
      setLoading(false);
    }
    load();
  }, [user, profile]);

  async function handleApply(internship: Internship) {
    setApplyingId(internship.id);
    const { error } = await supabase.from('applications').insert({
      user_id: user!.id,
      internship_id: internship.id,
    });
    if (!error) {
      setApplications((prev) => new Set([...prev, internship.id]));
      showToast(`Applied to ${internship.title} at ${internship.company}!`);
    }
    setApplyingId(null);
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  if (!profile?.skills?.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={28} className="text-amber-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Skills Required</h2>
        <p className="text-gray-500 mb-6">Add your skills in the Profile section so the AI can find the best internship matches for you.</p>
        <button
          onClick={() => onNavigate('profile')}
          className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition"
        >
          Update Profile
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
          <Sparkles size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Recommendations</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Showing top {recommendations.length} matches based on your {profile.skills.length} skill{profile.skills.length > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Brain size={16} className="text-blue-600" />
          <span className="text-sm font-semibold text-blue-800">How AI Matching Works</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 text-xs text-blue-700">
          <div className="flex items-start gap-2">
            <Target size={13} className="mt-0.5 flex-shrink-0" />
            <span>Your skills are compared against each internship's required skills using content-based filtering</span>
          </div>
          <div className="flex items-start gap-2">
            <Sparkles size={13} className="mt-0.5 flex-shrink-0" />
            <span>A match score (0–100%) is calculated based on the proportion of required skills you have</span>
          </div>
          <div className="flex items-start gap-2">
            <BookOpen size={13} className="mt-0.5 flex-shrink-0" />
            <span>Missing skills are identified as your learning roadmap to improve future match scores</span>
          </div>
        </div>
      </div>

      {/* Your skills */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 mb-6">
        <p className="text-xs font-semibold text-gray-500 mb-2">YOUR SKILL PROFILE</p>
        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill) => (
            <span key={skill} className="text-sm bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full font-medium">
              {skill}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 gap-2">
          <Loader2 size={20} className="animate-spin" /> Calculating matches...
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Sparkles size={22} className="text-gray-300" />
          </div>
          <h3 className="font-semibold text-gray-700 mb-1">No Matches Yet</h3>
          <p className="text-sm text-gray-400">Try adding more relevant tech skills to your profile.</p>
          <button onClick={() => onNavigate('profile')} className="mt-4 text-blue-600 text-sm font-semibold hover:underline">
            Add More Skills
          </button>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {recommendations.map((reco) => (
              <div key={reco.id} className={applyingId === reco.id ? 'opacity-70 pointer-events-none' : ''}>
                <InternshipCard
                  internship={reco}
                  applied={applications.has(reco.id)}
                  onApply={handleApply}
                />
              </div>
            ))}
          </div>

          {/* Skill gap section */}
          {allSkillsNeeded.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen size={16} className="text-amber-500" />
                <h3 className="font-semibold text-gray-800 text-sm">Skills to Learn Next</h3>
              </div>
              <p className="text-xs text-gray-400 mb-3">
                Adding these skills could significantly boost your match scores:
              </p>
              <div className="flex flex-wrap gap-2">
                {allSkillsNeeded.map((skill) => (
                  <span key={skill} className="text-sm bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full font-medium">
                    {skill}
                  </span>
                ))}
              </div>
              <button
                onClick={() => onNavigate('profile')}
                className="mt-4 text-sm text-blue-600 font-semibold hover:underline"
              >
                Add these to my profile →
              </button>
            </div>
          )}
        </>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-xl z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
