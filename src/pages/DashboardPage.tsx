import { useEffect, useState } from 'react';
import { Sparkles, Briefcase as BriefcaseBusiness, ListChecks, User, TrendingUp, AlertCircle, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, Internship, computeRecommendations } from '../lib/supabase';

type Page = 'dashboard' | 'internships' | 'recommendations' | 'profile' | 'applications';

type Props = { onNavigate: (page: Page) => void };

export default function DashboardPage({ onNavigate }: Props) {
  const { profile } = useAuth();
  const [internshipCount, setInternshipCount] = useState(0);
  const [applicationCount, setApplicationCount] = useState(0);
  const [topReco, setTopReco] = useState<{ title: string; company: string; score: number } | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ count: iCount }, { count: aCount }, { data: internships }] = await Promise.all([
        supabase.from('internships').select('id', { count: 'exact', head: true }),
        supabase.from('applications').select('id', { count: 'exact', head: true }),
        supabase.from('internships').select('*'),
      ]);
      setInternshipCount(iCount ?? 0);
      setApplicationCount(aCount ?? 0);
      if (profile?.skills?.length && internships) {
        const recos = computeRecommendations(profile.skills, internships as Internship[]);
        if (recos[0]) setTopReco({ title: recos[0].title, company: recos[0].company, score: recos[0].match_score });
      }
      setLoadingStats(false);
    }
    load();
  }, [profile]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const stats = [
    { icon: BriefcaseBusiness, label: 'Total Internships', value: internshipCount, color: 'text-blue-600', bg: 'bg-blue-50' },
    { icon: Sparkles, label: 'My Skills', value: profile?.skills?.length ?? 0, color: 'text-cyan-600', bg: 'bg-cyan-50' },
    { icon: ListChecks, label: 'Applications', value: applicationCount, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { icon: TrendingUp, label: 'Top Match', value: topReco ? `${topReco.score}%` : '—', color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {greeting}, {profile?.full_name?.split(' ')[0] || 'Student'} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's your internship journey at a glance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={18} className={color} />
            </div>
            {loadingStats ? (
              <div className="h-7 w-16 bg-gray-100 rounded-lg animate-pulse mb-1" />
            ) : (
              <div className="text-2xl font-bold text-gray-900">{value}</div>
            )}
            <div className="text-xs text-gray-400 font-medium">{label}</div>
          </div>
        ))}
      </div>

      {/* No skills prompt */}
      {!profile?.skills?.length && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-8 flex gap-4 items-start">
          <AlertCircle size={20} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800">Add your skills to get started</p>
            <p className="text-sm text-amber-700 mt-0.5">
              The AI recommendation engine needs your skill set to find matching internships for you.
            </p>
            <button
              onClick={() => onNavigate('profile')}
              className="mt-3 text-sm font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2"
            >
              Go to Profile →
            </button>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <QuickCard
          icon={Sparkles}
          title="AI Recommendations"
          desc="Get top 5 internships matched to your skills"
          color="from-blue-600 to-cyan-500"
          onClick={() => onNavigate('recommendations')}
        />
        <QuickCard
          icon={BriefcaseBusiness}
          title="Browse All"
          desc="Explore all verified internship listings"
          color="from-slate-700 to-slate-600"
          onClick={() => onNavigate('internships')}
        />
        <QuickCard
          icon={User}
          title="Update Profile"
          desc="Add skills, education & social links"
          color="from-emerald-600 to-teal-500"
          onClick={() => onNavigate('profile')}
        />
      </div>

      {/* Top recommendation highlight */}
      {topReco && (
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="opacity-80" />
            <span className="text-sm font-medium opacity-80">Your Top AI Pick</span>
          </div>
          <h3 className="text-xl font-bold">{topReco.title}</h3>
          <p className="opacity-80 text-sm">{topReco.company}</p>
          <div className="flex items-center justify-between mt-4">
            <div className="bg-white/20 rounded-full px-3 py-1 text-sm font-semibold">
              {topReco.score}% Match
            </div>
            <button
              onClick={() => onNavigate('recommendations')}
              className="flex items-center gap-1 text-sm font-semibold hover:underline"
            >
              See All Picks <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function QuickCard({
  icon: Icon, title, desc, color, onClick
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string; desc: string; color: string; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="bg-white border border-gray-100 rounded-2xl p-5 text-left hover:shadow-md transition-all duration-200 group"
    >
      <div className={`w-10 h-10 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3 shadow-sm`}>
        <Icon size={18} className="text-white" />
      </div>
      <h3 className="font-semibold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">{title}</h3>
      <p className="text-xs text-gray-400">{desc}</p>
    </button>
  );
}
