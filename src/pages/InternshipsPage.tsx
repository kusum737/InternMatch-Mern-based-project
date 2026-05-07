import { useEffect, useState } from 'react';
import { Search, MapPin, SlidersHorizontal, Loader2 } from 'lucide-react';
import { supabase, Internship } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import InternshipCard from '../components/InternshipCard';

export default function InternshipsPage() {
  const { user, profile } = useAuth();
  const [internships, setInternships] = useState<Internship[]>([]);
  const [applications, setApplications] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [stipendFilter, setStipendFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    async function load() {
      const [{ data: iData }, { data: aData }] = await Promise.all([
        supabase.from('internships').select('*').order('posted_at', { ascending: false }),
        supabase.from('applications').select('internship_id').eq('user_id', user!.id),
      ]);
      setInternships((iData as Internship[]) || []);
      setApplications(new Set((aData || []).map((a: { internship_id: string }) => a.internship_id)));
      setLoading(false);
    }
    load();
  }, [user]);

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

  const locations = [...new Set(internships.map((i) => i.location))];

  const filtered = internships.filter((i) => {
    const q = search.toLowerCase();
    const matchSearch = !q || i.title.toLowerCase().includes(q) || i.company.toLowerCase().includes(q) || i.required_skills.some((s) => s.toLowerCase().includes(q));
    const matchLocation = !locationFilter || i.location === locationFilter;
    const matchStipend = !stipendFilter || (stipendFilter === 'paid' ? i.stipend !== 'Unpaid' : i.stipend === 'Unpaid');
    const matchSkill = !skillFilter || i.required_skills.some((s) => s.toLowerCase().includes(skillFilter.toLowerCase()));
    return matchSearch && matchLocation && matchStipend && matchSkill;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Internships</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} listings found</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <SlidersHorizontal size={14} className="text-gray-400" />
          <span className="text-xs font-semibold text-gray-500">FILTERS</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, company, skills..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
            />
          </div>
          <div className="relative">
            <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-white appearance-none"
            >
              <option value="">All Locations</option>
              {locations.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <select
            value={stipendFilter}
            onChange={(e) => setStipendFilter(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-white"
          >
            <option value="">All Stipends</option>
            <option value="paid">Paid Only</option>
            <option value="unpaid">Unpaid</option>
          </select>
          <input
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="Filter by skill..."
            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
          />
        </div>
        {(search || locationFilter || stipendFilter || skillFilter) && (
          <button
            onClick={() => { setSearch(''); setLocationFilter(''); setStipendFilter(''); setSkillFilter(''); }}
            className="mt-2 text-xs text-blue-600 hover:underline font-medium"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 gap-2">
          <Loader2 size={20} className="animate-spin" /> Loading internships...
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg font-medium">No internships match your filters</p>
          <p className="text-sm mt-1">Try adjusting the search or filters</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((internship) => (
            <div key={internship.id} className={`${applyingId === internship.id ? 'opacity-70 pointer-events-none' : ''}`}>
              <InternshipCard
                internship={internship}
                applied={applications.has(internship.id)}
                highlightSkills={profile?.skills || []}
                onApply={handleApply}
              />
            </div>
          ))}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-xl z-50 animate-bounce-in">
          {toast}
        </div>
      )}
    </div>
  );
}
