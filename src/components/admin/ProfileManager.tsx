import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  User,
  GraduationCap,
  Briefcase,
  Award,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { useProfile } from '../../context/ProfileContext';
import { getSafeUrl } from '../../lib/validation';
import type {
  AboutProfile,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProfileSectionKey,
  ResumeConfig,
} from '../../types/portfolio';

const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const splitLines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const splitComma = (text: string) =>
  text
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

/**
 * Keeps raw comma-separated text in local state so typing "," or trailing spaces
 * never gets stripped mid-keystroke while still syncing clean arrays upward.
 */
const CommaListInput: React.FC<{
  id: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  className: string;
}> = ({ id, values, onChange, placeholder, className }) => {
  const [raw, setRaw] = useState(() => values.join(', '));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setRaw(values.join(', '));
    }
  }, [values, focused]);

  return (
    <input
      id={id}
      type="text"
      value={raw}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        const cleaned = splitComma(raw);
        setRaw(cleaned.join(', '));
        onChange(cleaned);
      }}
      onChange={(e) => {
        setRaw(e.target.value);
        onChange(splitComma(e.target.value));
      }}
      className={className}
    />
  );
};

/**
 * Keeps raw multi-line text in local state so pressing Enter never gets swallowed
 * before the user types the next bullet line.
 */
const LinesTextarea: React.FC<{
  id: string;
  values: string[];
  onChange: (next: string[]) => void;
  rows?: number;
  placeholder?: string;
  className: string;
}> = ({ id, values, onChange, rows = 3, placeholder, className }) => {
  const [raw, setRaw] = useState(() => values.join('\n'));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setRaw(values.join('\n'));
    }
  }, [values, focused]);

  return (
    <textarea
      id={id}
      rows={rows}
      value={raw}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        const cleaned = splitLines(raw);
        setRaw(cleaned.join('\n'));
        onChange(cleaned);
      }}
      onChange={(e) => {
        setRaw(e.target.value);
        onChange(splitLines(e.target.value));
      }}
      className={className}
    />
  );
};

export const ProfileManager: React.FC = () => {
  const { profile, saveSection, resetSection, lastUpdated } = useProfile();
  const [activeTab, setActiveTab] = useState<ProfileSectionKey>('about');

  const [aboutDraft, setAboutDraft] = useState<AboutProfile>(profile.about);
  const [educationDraft, setEducationDraft] = useState<EducationItem[]>(profile.education);
  const [experienceDraft, setExperienceDraft] = useState<ExperienceItem[]>(profile.experience);
  const [certDraft, setCertDraft] = useState<CertificationItem[]>(profile.certifications);
  const [resumeDraft, setResumeDraft] = useState<ResumeConfig>(profile.resume);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    setAboutDraft(profile.about);
    setEducationDraft(profile.education);
    setExperienceDraft(profile.experience);
    setCertDraft(profile.certifications);
    setResumeDraft(profile.resume);
  }, [profile]);

  const validateCurrentTab = (): string | null => {
    if (activeTab === 'education') {
      for (let i = 0; i < educationDraft.length; i++) {
        const edu = educationDraft[i];
        if (!edu.institution.trim() || !edu.degree.trim()) {
          return `Education #${i + 1} requires both an Institution and a Degree.`;
        }
      }
    }

    if (activeTab === 'experience') {
      for (let i = 0; i < experienceDraft.length; i++) {
        const exp = experienceDraft[i];
        if (!exp.role.trim() || !exp.organization.trim()) {
          return `Experience #${i + 1} requires both a Role/Title and an Organization.`;
        }
      }
    }

    if (activeTab === 'certifications') {
      for (let i = 0; i < certDraft.length; i++) {
        const cert = certDraft[i];
        if (!cert.title.trim() || !cert.issuer.trim()) {
          return `Certification #${i + 1} requires both a Title and an Issuing Organization.`;
        }
        if (cert.credentialUrl?.trim() && !getSafeUrl(cert.credentialUrl)) {
          return `Certification #${i + 1} has an invalid Verification URL. Use an https:// link.`;
        }
      }
    }

    if (activeTab === 'resume') {
      if (!resumeDraft.url.trim() || !getSafeUrl(resumeDraft.url)) {
        return 'Resume URL must be a valid relative path (starting with /) or an https:// URL.';
      }
      if (!resumeDraft.fileName.trim()) {
        return 'Please provide a download filename (e.g., Surya-Paladugu-Resume.pdf).';
      }
    }

    return null;
  };

  const handleSave = () => {
    const validationError = validateCurrentTab();
    if (validationError) {
      setFeedback({ type: 'error', text: validationError });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      let res: { ok: boolean; error?: string };
      if (activeTab === 'about') {
        res = saveSection('about', aboutDraft);
      } else if (activeTab === 'education') {
        res = saveSection('education', educationDraft);
      } else if (activeTab === 'experience') {
        res = saveSection('experience', experienceDraft);
      } else if (activeTab === 'certifications') {
        res = saveSection('certifications', certDraft);
      } else {
        res = saveSection('resume', resumeDraft);
      }

      if (res.ok) {
        setFeedback({
          type: 'success',
          text: `Saved "${activeTab}" to browser localStorage. Changes appear live on your portfolio in this browser (edit src/lib/constants.ts for permanent site-wide changes).`,
        });
      } else {
        setFeedback({
          type: 'error',
          text: res.error || 'Could not save changes to browser storage.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetTab = () => {
    const res = resetSection(activeTab);
    if (res.ok) {
      setFeedback({
        type: 'success',
        text: `Reset "${activeTab}" section back to defaults.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Could not reset section.',
      });
    }
  };

  const tabs: { id: ProfileSectionKey; label: string; icon: React.ReactNode }[] = [
    { id: 'about', label: 'About Me', icon: <User className="w-4 h-4" /> },
    { id: 'education', label: 'Education', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'experience', label: 'Experience', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'certifications', label: 'Certifications', icon: <Award className="w-4 h-4" /> },
    { id: 'resume', label: 'Resume PDF', icon: <FileText className="w-4 h-4" /> },
  ];

  const inputCls =
    'w-full px-3.5 py-2 rounded-lg bg-purple-50 dark:bg-[#090414] border border-purple-200 dark:border-zinc-800 focus:border-vice-cyan focus:outline-none text-sm transition-colors';
  const labelCls =
    'block font-mono text-[11px] font-bold uppercase tracking-wider text-purple-800 dark:text-zinc-400 mb-1';

  return (
    <div className="space-y-6">
      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs font-bold border transition-all ${
                active
                  ? 'bg-gradient-to-r from-vice-pink to-vice-purple text-white border-transparent shadow-md'
                  : 'bg-white dark:bg-[#120A24] border-purple-200 dark:border-zinc-800 text-purple-950 dark:text-zinc-300 hover:border-vice-cyan'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`p-3.5 rounded-xl border text-xs font-mono flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-900 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/50 border-red-400 text-red-900 dark:text-red-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Editor Surface */}
      <div className="bg-white dark:bg-[#110920] rounded-2xl border border-purple-200 dark:border-zinc-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-purple-200 dark:border-zinc-800">
          <div>
            <h3 className="font-bangers text-2xl tracking-wider uppercase text-[#15152F] dark:text-white">
              Edit {tabs.find((t) => t.id === activeTab)?.label}
            </h3>
            {lastUpdated[activeTab] && (
              <p className="font-mono text-[11px] text-purple-700 dark:text-zinc-500">
                Last saved: {new Date(lastUpdated[activeTab]).toLocaleString()}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleResetTab}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-100 dark:bg-[#1B0E35] border border-purple-300 dark:border-zinc-700 font-mono text-xs font-bold hover:border-vice-pink transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Section
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-vice-cyan hover:bg-vice-yellow text-black font-bangers text-lg tracking-wider border-2 border-black shadow-[3px_3px_0px_#FF007F] transition-all disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'SAVING...' : 'SAVE TO LOCALSTORAGE'}
            </button>
          </div>
        </div>

        {/* ABOUT */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="about-hero-bio" className={labelCls}>
                Hero Introduction Bio
              </label>
              <textarea
                id="about-hero-bio"
                rows={3}
                value={aboutDraft.heroBio}
                onChange={(e) => setAboutDraft({ ...aboutDraft, heroBio: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="about-tagline" className={labelCls}>
                Hero Tagline
              </label>
              <input
                id="about-tagline"
                type="text"
                value={aboutDraft.tagline}
                onChange={(e) => setAboutDraft({ ...aboutDraft, tagline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="about-status" className={labelCls}>
                Availability Status Badge
              </label>
              <input
                id="about-status"
                type="text"
                value={aboutDraft.statusText}
                onChange={(e) => setAboutDraft({ ...aboutDraft, statusText: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="about-headline" className={labelCls}>
                Section Headline
              </label>
              <input
                id="about-headline"
                type="text"
                value={aboutDraft.headline}
                onChange={(e) => setAboutDraft({ ...aboutDraft, headline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="about-location" className={labelCls}>
                Location / Campus
              </label>
              <input
                id="about-location"
                type="text"
                value={aboutDraft.location}
                onChange={(e) => setAboutDraft({ ...aboutDraft, location: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="about-coordinates" className={labelCls}>
                Subtitle / Coordinates
              </label>
              <input
                id="about-coordinates"
                type="text"
                value={aboutDraft.coordinates}
                onChange={(e) => setAboutDraft({ ...aboutDraft, coordinates: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="about-core-focus" className={labelCls}>
                Core Focus Tags (comma separated)
              </label>
              <CommaListInput
                id="about-core-focus"
                values={aboutDraft.coreFocus}
                onChange={(next) => setAboutDraft({ ...aboutDraft, coreFocus: next })}
                placeholder="Distributed Systems, Full-Stack Web..."
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="about-summary" className={labelCls}>
                About Summary
              </label>
              <textarea
                id="about-summary"
                rows={3}
                value={aboutDraft.summary}
                onChange={(e) => setAboutDraft({ ...aboutDraft, summary: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="about-quote" className={labelCls}>
                Personal Quote
              </label>
              <input
                id="about-quote"
                type="text"
                value={aboutDraft.quote}
                onChange={(e) => setAboutDraft({ ...aboutDraft, quote: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {/* EDUCATION */}
        {activeTab === 'education' && (
          <div className="space-y-4">
            {educationDraft.map((edu, index) => (
              <div
                key={edu.id}
                className="p-4 rounded-xl bg-purple-50/70 dark:bg-[#0B0617] border border-purple-200 dark:border-zinc-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-vice-pink">
                    Education #{index + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-mono cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(edu.isPlaceholder)}
                        onChange={(e) => {
                          const next = [...educationDraft];
                          next[index] = { ...edu, isPlaceholder: e.target.checked };
                          setEducationDraft(next);
                        }}
                      />
                      Placeholder
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setEducationDraft(educationDraft.filter((item) => item.id !== edu.id))
                      }
                      className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
                      title="Remove entry"
                      aria-label={`Remove education entry ${index + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor={`edu-inst-${edu.id}`} className={labelCls}>
                      Institution *
                    </label>
                    <input
                      id={`edu-inst-${edu.id}`}
                      type="text"
                      value={edu.institution}
                      onChange={(e) => {
                        const next = [...educationDraft];
                        next[index] = { ...edu, institution: e.target.value };
                        setEducationDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edu-deg-${edu.id}`} className={labelCls}>
                      Degree *
                    </label>
                    <input
                      id={`edu-deg-${edu.id}`}
                      type="text"
                      value={edu.degree}
                      onChange={(e) => {
                        const next = [...educationDraft];
                        next[index] = { ...edu, degree: e.target.value };
                        setEducationDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edu-field-${edu.id}`} className={labelCls}>
                      Field of Study
                    </label>
                    <input
                      id={`edu-field-${edu.id}`}
                      type="text"
                      value={edu.field}
                      onChange={(e) => {
                        const next = [...educationDraft];
                        next[index] = { ...edu, field: e.target.value };
                        setEducationDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edu-period-${edu.id}`} className={labelCls}>
                      Period (e.g., 2024 – 2028)
                    </label>
                    <input
                      id={`edu-period-${edu.id}`}
                      type="text"
                      value={edu.period}
                      onChange={(e) => {
                        const next = [...educationDraft];
                        next[index] = { ...edu, period: e.target.value };
                        setEducationDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edu-loc-${edu.id}`} className={labelCls}>
                      Location
                    </label>
                    <input
                      id={`edu-loc-${edu.id}`}
                      type="text"
                      value={edu.location}
                      onChange={(e) => {
                        const next = [...educationDraft];
                        next[index] = { ...edu, location: e.target.value };
                        setEducationDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edu-grade-${edu.id}`} className={labelCls}>
                      Grade / CGPA (optional)
                    </label>
                    <input
                      id={`edu-grade-${edu.id}`}
                      type="text"
                      value={edu.grade || ''}
                      onChange={(e) => {
                        const next = [...educationDraft];
                        next[index] = { ...edu, grade: e.target.value };
                        setEducationDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor={`edu-desc-${edu.id}`} className={labelCls}>
                      Description
                    </label>
                    <textarea
                      id={`edu-desc-${edu.id}`}
                      rows={2}
                      value={edu.description}
                      onChange={(e) => {
                        const next = [...educationDraft];
                        next[index] = { ...edu, description: e.target.value };
                        setEducationDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor={`edu-hl-${edu.id}`} className={labelCls}>
                      Highlights / Coursework (comma separated)
                    </label>
                    <CommaListInput
                      id={`edu-hl-${edu.id}`}
                      values={edu.highlights}
                      onChange={(highlights) => {
                        const next = [...educationDraft];
                        next[index] = { ...edu, highlights };
                        setEducationDraft(next);
                      }}
                      placeholder="Data Structures, Algorithms, Operating Systems"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setEducationDraft([
                  ...educationDraft,
                  {
                    id: uid('edu'),
                    institution: '',
                    degree: '',
                    field: '',
                    period: '',
                    location: '',
                    grade: '',
                    description: '',
                    highlights: [],
                    isPlaceholder: false,
                  },
                ])
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-vice-cyan text-sky-700 dark:text-vice-cyan font-mono text-xs font-bold hover:bg-vice-cyan/10"
            >
              <Plus className="w-4 h-4" />
              Add Education Entry
            </button>
          </div>
        )}

        {/* EXPERIENCE */}
        {activeTab === 'experience' && (
          <div className="space-y-4">
            {experienceDraft.map((exp, index) => (
              <div
                key={exp.id}
                className="p-4 rounded-xl bg-purple-50/70 dark:bg-[#0B0617] border border-purple-200 dark:border-zinc-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-vice-pink">
                    Experience #{index + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-mono cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(exp.isPlaceholder)}
                        onChange={(e) => {
                          const next = [...experienceDraft];
                          next[index] = { ...exp, isPlaceholder: e.target.checked };
                          setExperienceDraft(next);
                        }}
                      />
                      Placeholder
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setExperienceDraft(experienceDraft.filter((item) => item.id !== exp.id))
                      }
                      className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
                      title="Remove entry"
                      aria-label={`Remove experience entry ${index + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor={`exp-role-${exp.id}`} className={labelCls}>
                      Role / Title *
                    </label>
                    <input
                      id={`exp-role-${exp.id}`}
                      type="text"
                      value={exp.role}
                      onChange={(e) => {
                        const next = [...experienceDraft];
                        next[index] = { ...exp, role: e.target.value };
                        setExperienceDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-org-${exp.id}`} className={labelCls}>
                      Organization *
                    </label>
                    <input
                      id={`exp-org-${exp.id}`}
                      type="text"
                      value={exp.organization}
                      onChange={(e) => {
                        const next = [...experienceDraft];
                        next[index] = { ...exp, organization: e.target.value };
                        setExperienceDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-type-${exp.id}`} className={labelCls}>
                      Type (Internship / Full-time / Open Source)
                    </label>
                    <input
                      id={`exp-type-${exp.id}`}
                      type="text"
                      value={exp.type}
                      onChange={(e) => {
                        const next = [...experienceDraft];
                        next[index] = { ...exp, type: e.target.value };
                        setExperienceDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-period-${exp.id}`} className={labelCls}>
                      Period
                    </label>
                    <input
                      id={`exp-period-${exp.id}`}
                      type="text"
                      value={exp.period}
                      onChange={(e) => {
                        const next = [...experienceDraft];
                        next[index] = { ...exp, period: e.target.value };
                        setExperienceDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-loc-${exp.id}`} className={labelCls}>
                      Location
                    </label>
                    <input
                      id={`exp-loc-${exp.id}`}
                      type="text"
                      value={exp.location}
                      onChange={(e) => {
                        const next = [...experienceDraft];
                        next[index] = { ...exp, location: e.target.value };
                        setExperienceDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-tech-${exp.id}`} className={labelCls}>
                      Tech Stack (comma separated)
                    </label>
                    <CommaListInput
                      id={`exp-tech-${exp.id}`}
                      values={exp.tech}
                      onChange={(tech) => {
                        const next = [...experienceDraft];
                        next[index] = { ...exp, tech };
                        setExperienceDraft(next);
                      }}
                      placeholder="React, TypeScript, Node.js"
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor={`exp-desc-${exp.id}`} className={labelCls}>
                      Summary
                    </label>
                    <textarea
                      id={`exp-desc-${exp.id}`}
                      rows={2}
                      value={exp.description}
                      onChange={(e) => {
                        const next = [...experienceDraft];
                        next[index] = { ...exp, description: e.target.value };
                        setExperienceDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor={`exp-hl-${exp.id}`} className={labelCls}>
                      Key Impact Bullets (one per line)
                    </label>
                    <LinesTextarea
                      id={`exp-hl-${exp.id}`}
                      rows={3}
                      values={exp.highlights}
                      onChange={(highlights) => {
                        const next = [...experienceDraft];
                        next[index] = { ...exp, highlights };
                        setExperienceDraft(next);
                      }}
                      placeholder={'Reduced API latency by 30%\nShipped accessible React components'}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setExperienceDraft([
                  ...experienceDraft,
                  {
                    id: uid('exp'),
                    role: '',
                    organization: '',
                    type: 'Internship',
                    period: '',
                    location: '',
                    description: '',
                    highlights: [],
                    tech: [],
                    isPlaceholder: false,
                  },
                ])
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-vice-cyan text-sky-700 dark:text-vice-cyan font-mono text-xs font-bold hover:bg-vice-cyan/10"
            >
              <Plus className="w-4 h-4" />
              Add Experience Entry
            </button>
          </div>
        )}

        {/* CERTIFICATIONS */}
        {activeTab === 'certifications' && (
          <div className="space-y-4">
            {certDraft.map((cert, index) => (
              <div
                key={cert.id}
                className="p-4 rounded-xl bg-purple-50/70 dark:bg-[#0B0617] border border-purple-200 dark:border-zinc-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-vice-pink">
                    Certification #{index + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-mono cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(cert.isPlaceholder)}
                        onChange={(e) => {
                          const next = [...certDraft];
                          next[index] = { ...cert, isPlaceholder: e.target.checked };
                          setCertDraft(next);
                        }}
                      />
                      Placeholder
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setCertDraft(certDraft.filter((item) => item.id !== cert.id))
                      }
                      className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
                      title="Remove certification"
                      aria-label={`Remove certification entry ${index + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor={`cert-title-${cert.id}`} className={labelCls}>
                      Certificate Title *
                    </label>
                    <input
                      id={`cert-title-${cert.id}`}
                      type="text"
                      value={cert.title}
                      onChange={(e) => {
                        const next = [...certDraft];
                        next[index] = { ...cert, title: e.target.value };
                        setCertDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`cert-issuer-${cert.id}`} className={labelCls}>
                      Issuing Organization *
                    </label>
                    <input
                      id={`cert-issuer-${cert.id}`}
                      type="text"
                      value={cert.issuer}
                      onChange={(e) => {
                        const next = [...certDraft];
                        next[index] = { ...cert, issuer: e.target.value };
                        setCertDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`cert-date-${cert.id}`} className={labelCls}>
                      Issue Date
                    </label>
                    <input
                      id={`cert-date-${cert.id}`}
                      type="text"
                      value={cert.issueDate}
                      onChange={(e) => {
                        const next = [...certDraft];
                        next[index] = { ...cert, issueDate: e.target.value };
                        setCertDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`cert-id-${cert.id}`} className={labelCls}>
                      Credential ID (optional)
                    </label>
                    <input
                      id={`cert-id-${cert.id}`}
                      type="text"
                      value={cert.credentialId || ''}
                      onChange={(e) => {
                        const next = [...certDraft];
                        next[index] = { ...cert, credentialId: e.target.value };
                        setCertDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor={`cert-url-${cert.id}`} className={labelCls}>
                      Verification URL (https://...)
                    </label>
                    <input
                      id={`cert-url-${cert.id}`}
                      type="url"
                      value={cert.credentialUrl || ''}
                      onChange={(e) => {
                        const next = [...certDraft];
                        next[index] = { ...cert, credentialUrl: e.target.value };
                        setCertDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor={`cert-desc-${cert.id}`} className={labelCls}>
                      Description
                    </label>
                    <textarea
                      id={`cert-desc-${cert.id}`}
                      rows={2}
                      value={cert.description}
                      onChange={(e) => {
                        const next = [...certDraft];
                        next[index] = { ...cert, description: e.target.value };
                        setCertDraft(next);
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor={`cert-skills-${cert.id}`} className={labelCls}>
                      Skills (comma separated)
                    </label>
                    <CommaListInput
                      id={`cert-skills-${cert.id}`}
                      values={cert.skills}
                      onChange={(skills) => {
                        const next = [...certDraft];
                        next[index] = { ...cert, skills };
                        setCertDraft(next);
                      }}
                      placeholder="Cloud, Security, TypeScript"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setCertDraft([
                  ...certDraft,
                  {
                    id: uid('cert'),
                    title: '',
                    issuer: '',
                    issueDate: '',
                    credentialId: '',
                    credentialUrl: '',
                    description: '',
                    skills: [],
                    isPlaceholder: false,
                  },
                ])
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-vice-cyan text-sky-700 dark:text-vice-cyan font-mono text-xs font-bold hover:bg-vice-cyan/10"
            >
              <Plus className="w-4 h-4" />
              Add Certification
            </button>
          </div>
        )}

        {/* RESUME */}
        {activeTab === 'resume' && (
          <div className="space-y-4 max-w-2xl">
            <div>
              <label htmlFor="resume-url" className={labelCls}>
                Resume PDF URL or Local Path *
              </label>
              <input
                id="resume-url"
                type="text"
                value={resumeDraft.url}
                onChange={(e) => setResumeDraft({ ...resumeDraft, url: e.target.value })}
                placeholder="/resume/Surya-Paladugu-Resume.pdf"
                className={inputCls}
              />
              <p className="font-mono text-[11px] text-purple-700 dark:text-zinc-500 mt-1">
                Place your PDF at <code>public/resume/Surya-Paladugu-Resume.pdf</code> in this repo, or paste any public HTTPS PDF link.
              </p>
            </div>
            <div>
              <label htmlFor="resume-filename" className={labelCls}>
                Download Filename *
              </label>
              <input
                id="resume-filename"
                type="text"
                value={resumeDraft.fileName}
                onChange={(e) => setResumeDraft({ ...resumeDraft, fileName: e.target.value })}
                placeholder="Surya-Paladugu-Resume.pdf"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="resume-note" className={labelCls}>
                Admin Note
              </label>
              <textarea
                id="resume-note"
                rows={2}
                value={resumeDraft.note}
                onChange={(e) => setResumeDraft({ ...resumeDraft, note: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
