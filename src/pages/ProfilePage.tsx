import { useState, useEffect } from 'react';
import { Plus, X, Save, Loader2, Github, Linkedin, MapPin, GraduationCap, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

const SUGGESTED_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Python',
  'Java', 'C++', 'SQL', 'HTML', 'CSS', 'Tailwind CSS', 'Next.js', 'Vue.js',
  'Angular', 'PHP', 'Laravel', 'Django', 'Flask', 'AWS', 'Docker', 'Kubernetes',
  'Git', 'Linux', 'Machine Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy',
  'React Native', 'Swift', 'Kotlin', 'Android', 'iOS', 'Figma', 'Adobe XD',
  'Cybersecurity', 'Blockchain', 'Solidity', 'Web3.js', 'GraphQL', 'REST APIs',
  'Selenium', 'JIRA', 'Agile', 'Scrum', 'Statistics', 'Tableau', 'Excel',
];

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [location, setLocation] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setCollege(profile.college || '');
      setLocation(profile.location || '');
      setGithub(profile.github_url || '');
      setLinkedin(profile.linkedin_url || '');
      setBio(profile.bio || '');
      setSkills(profile.skills || []);
    }
  }, [profile]);

  function addSkill(skill: string) {
    const trimmed = skill.trim();
    if (!trimmed || skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
    setSkills([...skills, trimmed]);
    setSkillInput('');
  }

  function removeSkill(skill: string) {
    setSkills(skills.filter((s) => s !== skill));
  }

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    setError('');
    const { error } = await supabase.from('profiles').update({
      full_name: fullName,
      college,
      location,
      github_url: github,
      linkedin_url: linkedin,
      bio,
      skills,
    }).eq('id', profile.id);

    if (error) setError(error.message);
    else { setSaved(true); await refreshProfile(); setTimeout(() => setSaved(false), 2500); }
    setSaving(false);
  }

  const suggestions = SUGGESTED_SKILLS.filter(
    (s) => !skills.some((sk) => sk.toLowerCase() === s.toLowerCase()) &&
    (skillInput === '' || s.toLowerCase().includes(skillInput.toLowerCase()))
  ).slice(0, 12);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Keep your profile updated for better AI recommendations</p>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <Section title="Basic Information" icon={<User size={16} />}>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full Name">
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Rahul Sharma" className={inputCls} />
            </Field>
            <Field label="College / University">
              <div className="relative">
                <GraduationCap size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={college} onChange={(e) => setCollege(e.target.value)} placeholder="IIT Bombay" className={`${inputCls} pl-8`} />
              </div>
            </Field>
            <Field label="Location">
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Mumbai, Maharashtra" className={`${inputCls} pl-8`} />
              </div>
            </Field>
          </div>
          <Field label="Bio" className="mt-4">
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="A few words about yourself..." className={`${inputCls} resize-none`} />
          </Field>
        </Section>

        {/* Social Links */}
        <Section title="Social Links" icon={<Github size={16} />}>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="GitHub URL">
              <div className="relative">
                <Github size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={github} onChange={(e) => setGithub(e.target.value)} placeholder="https://github.com/username" className={`${inputCls} pl-8`} />
              </div>
            </Field>
            <Field label="LinkedIn URL">
              <div className="relative">
                <Linkedin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/username" className={`${inputCls} pl-8`} />
              </div>
            </Field>
          </div>
        </Section>

        {/* Skills */}
        <Section title="Skills" icon={<span className="text-xs">⚡</span>}>
          <div className="flex gap-2 mb-3">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput); } }}
              placeholder="Type a skill and press Enter"
              className={`${inputCls} flex-1`}
            />
            <button
              onClick={() => addSkill(skillInput)}
              disabled={!skillInput.trim()}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-40 flex items-center gap-1.5"
            >
              <Plus size={14} /> Add
            </button>
          </div>

          {/* Added skills */}
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {skills.map((skill) => (
                <span key={skill} className="flex items-center gap-1.5 text-sm bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full font-medium">
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="hover:text-red-500 transition-colors">
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 font-medium mb-2">Quick add:</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => addSkill(s)}
                    className="text-xs text-gray-600 bg-gray-100 hover:bg-blue-50 hover:text-blue-600 border border-gray-200 hover:border-blue-200 px-2.5 py-1 rounded-full transition-all"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Section>

        {/* Save */}
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</div>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all shadow-sm ${
            saved ? 'bg-emerald-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={15} />}
          {saved ? 'Profile Saved!' : saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </div>
  );
}

const inputCls = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition';

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-blue-600">{icon}</span>
        <h2 className="font-semibold text-gray-800 text-sm">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
