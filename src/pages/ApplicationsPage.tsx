import { useEffect, useState } from 'react';
import { ListChecks, Loader2, CheckCircle2, Clock, XCircle, ExternalLink, MapPin, IndianRupee } from 'lucide-react';
import { supabase, Application } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

type Page = 'dashboard' | 'internships' | 'recommendations' | 'profile' | 'applications';
type Props = { onNavigate: (page: Page) => void };

const STATUS_CONFIG = {
  applied: { label: 'Applied', icon: Clock, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  shortlisted: { label: 'Shortlisted', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  rejected: { label: 'Rejected', icon: XCircle, color: 'text-red-500 bg-red-50 border-red-200' },
};

export default function ApplicationsPage({ onNavigate }: Props) {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('applications')
        .select('*, internships(*)')
        .eq('user_id', user!.id)
        .order('applied_at', { ascending: false });
      setApplications((data as Application[]) || []);
      setLoading(false);
    }
    load();
  }, [user]);

  const counts = {
    applied: applications.filter((a) => a.status === 'applied').length,
    shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-sm">
          <ListChecks size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-500 text-sm">{applications.length} total applications</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {(Object.entries(counts) as [keyof typeof counts, number][]).map(([status, count]) => {
          const { label, icon: Icon, color } = STATUS_CONFIG[status];
          return (
            <div key={status} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 text-center">
              <div className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border mb-2 ${color}`}>
                <Icon size={12} /> {label}
              </div>
              <div className="text-2xl font-bold text-gray-900">{count}</div>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 gap-2">
          <Loader2 size={20} className="animate-spin" /> Loading applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <ListChecks size={22} className="text-gray-300" />
          </div>
          <h3 className="font-semibold text-gray-700 mb-1">No Applications Yet</h3>
          <p className="text-sm text-gray-400 mb-4">Browse internships and apply to get started.</p>
          <button
            onClick={() => onNavigate('internships')}
            className="text-blue-600 text-sm font-semibold hover:underline"
          >
            Browse Internships →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const intern = app.internships;
            if (!intern) return null;
            const { label, icon: Icon, color } = STATUS_CONFIG[app.status];
            return (
              <div key={app.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-semibold text-gray-900 truncate">{intern.title}</h3>
                    </div>
                    <p className="text-blue-600 font-medium text-sm mb-2">{intern.company}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <MapPin size={11} /> {intern.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <IndianRupee size={11} /> {intern.stipend}
                      </span>
                      <span className="text-gray-300">
                        Applied {new Date(app.applied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border flex-shrink-0 ${color}`}>
                      <Icon size={11} /> {label}
                    </span>
                    <a
                      href={intern.apply_url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <ExternalLink size={11} /> View Listing
                    </a>
                  </div>
                </div>
                {/* Skills */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {intern.required_skills.slice(0, 5).map((skill) => (
                    <span key={skill} className="text-xs bg-gray-50 text-gray-500 border border-gray-200 px-2 py-0.5 rounded-full">
                      {skill}
                    </span>
                  ))}
                  {intern.required_skills.length > 5 && (
                    <span className="text-xs text-gray-400">+{intern.required_skills.length - 5} more</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
