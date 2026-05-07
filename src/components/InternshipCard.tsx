import { MapPin, Clock, IndianRupee, CheckCircle, ExternalLink, Send } from 'lucide-react';
import { Internship, RecommendedInternship } from '../lib/supabase';

type Props = {
  internship: Internship | RecommendedInternship;
  onApply?: (internship: Internship) => void;
  applied?: boolean;
  highlightSkills?: string[];
};

function isRecommended(i: Internship | RecommendedInternship): i is RecommendedInternship {
  return 'match_score' in i;
}

export default function InternshipCard({ internship, onApply, applied, highlightSkills }: Props) {
  const recommended = isRecommended(internship);
  const score = recommended ? internship.match_score : null;
  const matching = recommended ? internship.matching_skills : (highlightSkills ?? []);
  const missing = recommended ? internship.missing_skills : [];

  const scoreColor =
    score === null ? '' :
    score >= 75 ? 'text-emerald-600 bg-emerald-50 border-emerald-200' :
    score >= 50 ? 'text-blue-600 bg-blue-50 border-blue-200' :
    'text-amber-600 bg-amber-50 border-amber-200';

  const barColor =
    score === null ? 'bg-gray-300' :
    score >= 75 ? 'bg-emerald-500' :
    score >= 50 ? 'bg-blue-500' :
    'bg-amber-500';

  return (
    <div className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group ${recommended && score && score >= 75 ? 'border-emerald-200' : 'border-gray-100'}`}>
      {/* Top bar for match */}
      {recommended && score !== null && (
        <div className="px-5 pt-4 pb-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-400 font-medium">Match Score</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${scoreColor}`}>{score}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-3">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${barColor}`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      )}

      <div className="px-5 py-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="font-semibold text-gray-900 text-base leading-tight">{internship.title}</h3>
              {internship.is_verified && (
                <CheckCircle size={14} className="text-blue-500 flex-shrink-0" />
              )}
            </div>
            <p className="text-blue-600 font-medium text-sm">{internship.company}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
            <span className="text-blue-600 font-bold text-sm">{internship.company[0]}</span>
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mb-3">
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin size={12} /> {internship.location}
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <IndianRupee size={12} /> {internship.stipend}
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <Clock size={12} /> {internship.duration}
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">
          {internship.description}
        </p>

        {/* Skills */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-1.5">
            {internship.required_skills.map((skill) => {
              const isMatch = matching.some((m) => m.toLowerCase() === skill.toLowerCase());
              const isMissing = missing.some((m) => m.toLowerCase() === skill.toLowerCase());
              return (
                <span
                  key={skill}
                  className={`text-xs px-2 py-0.5 rounded-full font-medium border transition-colors ${
                    isMatch
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : isMissing
                      ? 'bg-red-50 text-red-600 border-red-200'
                      : 'bg-gray-50 text-gray-600 border-gray-200'
                  }`}
                >
                  {skill}
                </span>
              );
            })}
          </div>
          {matching.length > 0 && (
            <p className="text-xs text-emerald-600 mt-1.5">
              {matching.length} skill{matching.length > 1 ? 's' : ''} matched
              {missing.length > 0 && <span className="text-gray-400"> · {missing.length} to learn</span>}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {applied ? (
            <span className="flex-1 flex items-center justify-center gap-1.5 text-sm font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl py-2">
              <CheckCircle size={15} /> Applied
            </span>
          ) : (
            <button
              onClick={() => onApply?.(internship)}
              className="flex-1 flex items-center justify-center gap-1.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl py-2 transition-colors shadow-sm"
            >
              <Send size={14} /> Apply Now
            </button>
          )}
          <a
            href={internship.apply_url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 text-sm text-gray-500 hover:text-blue-600 border border-gray-200 hover:border-blue-200 rounded-xl px-3 py-2 transition-colors"
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
