import React from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Briefcase,
  Award,
  MapPin,
  Calendar,
  ExternalLink,
  CheckCircle2,
  Edit3,
  BadgeCheck,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { getSafeUrl } from '../lib/validation';

export const CredentialsSection: React.FC = () => {
  const { profile } = useProfile();
  const { education, experience, certifications } = profile;

  return (
    <section
      id="credentials"
      className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10 space-y-20"
    >
      {/* ── WORK EXPERIENCE TIMELINE ── */}
      <div id="experience" className="scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 bg-white/95 dark:bg-[#120722]/85 p-5 rounded-lg border-2 border-vice-cyan shadow-[6px_6px_0px_#9D00FF] transition-colors duration-300">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-vice-purple text-white font-bangers text-lg px-2.5 py-0.5 border-2 border-black">
                RECORD #01
              </span>
              <span className="text-sky-600 dark:text-vice-cyan font-mono text-sm uppercase tracking-widest font-bold">
                // TRACK RECORD & IMPACT
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bangers tracking-wider text-[#15152F] dark:text-white mt-1">
              WORK <span className="text-vice-pink">EXPERIENCE</span>
            </h2>
          </div>
          <div className="font-mono text-xs text-purple-900 dark:text-zinc-300 flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-vice-pink" />
            <span>LIVE ADMIN-MANAGED TIMELINE</span>
          </div>
        </div>

        <div className="relative pl-6 sm:pl-10 border-l-4 border-vice-pink/80 space-y-6">
          {experience.length === 0 ? (
            <div className="bg-white/90 dark:bg-[#120822] border-2 border-dashed border-purple-400 dark:border-vice-purple/60 rounded-xl p-6 text-sm font-mono text-purple-900 dark:text-zinc-400">
              No experience entries added yet. Add verified roles via Admin Dashboard → Profile Manager.
            </div>
          ) : (
            experience.map((item, idx) => (
              <motion.article
                key={item.id || idx}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -3 }}
                className={`relative rounded-xl border-3 border-black p-6 transition-all duration-300 ${
                  item.isPlaceholder
                    ? 'bg-purple-50/90 dark:bg-[#130B24]/85 border-dashed shadow-[5px_5px_0px_#6B21A8]'
                    : 'bg-white dark:bg-[#140A26] shadow-[6px_6px_0px_#00F0FF]'
                }`}
              >
                {/* Timeline node */}
                <span
                  className={`absolute -left-[37px] sm:-left-[53px] top-7 w-5 h-5 rounded-full border-3 border-black ${
                    item.isPlaceholder
                      ? 'bg-purple-300 dark:bg-zinc-600'
                      : 'bg-vice-cyan shadow-[0_0_12px_#00F0FF]'
                  }`}
                />

                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border border-black ${
                          item.isPlaceholder
                            ? 'bg-amber-200 text-black'
                            : 'bg-vice-pink text-black'
                        }`}
                      >
                        {item.isPlaceholder ? 'EDITABLE PLACEHOLDER' : item.type || 'EXPERIENCE'}
                      </span>
                      {item.period && (
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-purple-800 dark:text-vice-yellow">
                          <Calendar className="w-3.5 h-3.5" />
                          {item.period}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bangers text-2xl sm:text-3xl tracking-wide text-[#15152F] dark:text-white">
                      {item.role}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-0.5 text-sm font-semibold text-sky-700 dark:text-vice-cyan">
                      <span>{item.organization}</span>
                      {item.location && (
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-purple-700 dark:text-zinc-400">
                          <MapPin className="w-3.5 h-3.5" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  </div>
                  {item.isPlaceholder && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-purple-800 dark:text-zinc-400">
                      <Edit3 className="w-3.5 h-3.5" />
                      Update in Admin
                    </span>
                  )}
                </div>

                {item.description && (
                  <p className="text-sm text-[#2D2D44] dark:text-zinc-200 leading-relaxed mb-4">
                    {item.description}
                  </p>
                )}

                {item.highlights && item.highlights.length > 0 && (
                  <ul className="space-y-1.5 mb-4">
                    {item.highlights.map((hl, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs sm:text-sm text-purple-950 dark:text-zinc-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {item.tech && item.tech.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.tech.map((t, i) => (
                      <span
                        key={i}
                        className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-purple-100 dark:bg-[#1B0D33] text-purple-900 dark:text-zinc-200 border border-purple-200 dark:border-vice-purple/40"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </motion.article>
            ))
          )}
        </div>
      </div>

      {/* ── EDUCATION TIMELINE ── */}
      <div id="education" className="scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 bg-white/95 dark:bg-[#120722]/85 p-5 rounded-lg border-2 border-vice-yellow shadow-[6px_6px_0px_#FF007F] transition-colors duration-300">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-vice-yellow text-black font-bangers text-lg px-2.5 py-0.5 border-2 border-black">
                RECORD #02
              </span>
              <span className="text-amber-600 dark:text-vice-yellow font-mono text-sm uppercase tracking-widest font-bold">
                // ACADEMIC FOUNDATION
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bangers tracking-wider text-[#15152F] dark:text-white mt-1">
              EDUCATION <span className="text-sky-600 dark:text-vice-cyan">PATH</span>
            </h2>
          </div>
          <div className="font-mono text-xs text-purple-900 dark:text-zinc-300 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-amber-600 dark:text-vice-yellow" />
            <span>VERIFIED ACADEMIC RECORD</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {education.length === 0 ? (
            <div className="lg:col-span-2 bg-white/90 dark:bg-[#120822] border-2 border-dashed border-purple-400 dark:border-vice-purple/60 rounded-xl p-6 text-sm font-mono text-purple-900 dark:text-zinc-400">
              No education entries added yet. Add details via Admin Dashboard → Profile Manager.
            </div>
          ) : (
            education.map((edu, idx) => (
              <motion.article
                key={edu.id || idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className={`rounded-xl border-3 border-black p-6 relative overflow-hidden transition-all duration-300 ${
                  edu.isPlaceholder
                    ? 'bg-purple-50/90 dark:bg-[#130B24]/85 border-dashed shadow-[5px_5px_0px_#6B21A8]'
                    : 'bg-white dark:bg-[#140A26] shadow-[6px_6px_0px_#FFDE59]'
                } ${education.length === 1 ? 'lg:col-span-2' : ''}`}
              >
                <div className="absolute inset-0 halftone-overlay opacity-20 pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-vice-yellow text-black border-2 border-black rounded-lg shrink-0">
                        <GraduationCap className="w-6 h-6" />
                      </div>
                      <div>
                        {edu.isPlaceholder && (
                          <span className="inline-block mb-1 font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-200 text-black border border-black">
                            EDITABLE PLACEHOLDER
                          </span>
                        )}
                        <h3 className="font-bangers text-2xl sm:text-3xl text-[#15152F] dark:text-white tracking-wide">
                          {edu.institution}
                        </h3>
                        <p className="font-mono text-xs sm:text-sm text-sky-700 dark:text-vice-cyan font-semibold">
                          {edu.degree}
                          {edu.field ? ` in ${edu.field}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-start sm:items-end gap-1">
                      {edu.period && (
                        <span className="inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1 rounded bg-purple-100 dark:bg-[#090314] text-purple-900 dark:text-vice-yellow border border-purple-300 dark:border-vice-yellow/40">
                          <Calendar className="w-3.5 h-3.5" />
                          {edu.period}
                        </span>
                      )}
                      {edu.location && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-purple-700 dark:text-zinc-400">
                          <MapPin className="w-3 h-3" />
                          {edu.location}
                        </span>
                      )}
                    </div>
                  </div>

                  {edu.grade && (
                    <div className="mb-3 inline-block font-mono text-xs font-bold px-2.5 py-1 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-400/50">
                      GRADE / GPA: {edu.grade}
                    </div>
                  )}

                  {edu.description && (
                    <p className="text-sm text-[#2D2D44] dark:text-zinc-200 leading-relaxed mb-4">
                      {edu.description}
                    </p>
                  )}

                  {edu.highlights && edu.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {edu.highlights.map((h, i) => (
                        <span
                          key={i}
                          className="font-mono text-[11px] px-2.5 py-1 rounded bg-purple-50 dark:bg-[#0B0517] text-purple-950 dark:text-zinc-300 border border-purple-200 dark:border-vice-pink/40"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.article>
            ))
          )}
        </div>
      </div>

      {/* ── CERTIFICATIONS SHOWCASE ── */}
      <div id="certifications" className="scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 bg-white/95 dark:bg-[#120722]/85 p-5 rounded-lg border-2 border-vice-pink shadow-[6px_6px_0px_#00F0FF] transition-colors duration-300">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-vice-cyan text-black font-bangers text-lg px-2.5 py-0.5 border-2 border-black">
                RECORD #03
              </span>
              <span className="text-vice-pink font-mono text-sm uppercase tracking-widest font-bold">
                // LICENSES & BADGES
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bangers tracking-wider text-[#15152F] dark:text-white mt-1">
              CERTIFICATIONS <span className="text-amber-500 dark:text-vice-yellow">& CREDENTIALS</span>
            </h2>
          </div>
          <div className="font-mono text-xs text-purple-900 dark:text-zinc-300 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-sky-600 dark:text-vice-cyan" />
            <span>NO FAKE CREDENTIALS</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certifications.length === 0 ? (
            <div className="md:col-span-2 lg:col-span-3 bg-white/90 dark:bg-[#120822] border-2 border-dashed border-purple-400 dark:border-vice-purple/60 rounded-xl p-6 text-sm font-mono text-purple-900 dark:text-zinc-400">
              No certifications added yet. Add verified certificates via Admin Dashboard → Profile Manager.
            </div>
          ) : (
            certifications.map((cert, idx) => {
              const safeVerifyUrl = getSafeUrl(cert.credentialUrl);
              return (
                <motion.article
                  key={cert.id || idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  whileHover={{ y: -5 }}
                  className={`flex flex-col justify-between rounded-xl border-3 border-black p-5 relative overflow-hidden transition-all duration-300 ${
                    cert.isPlaceholder
                      ? 'bg-purple-50/90 dark:bg-[#130B24]/85 border-dashed shadow-[5px_5px_0px_#6B21A8]'
                      : 'bg-white dark:bg-[#140A26] shadow-[6px_6px_0px_#FF007F]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div
                        className={`p-2.5 rounded-lg border-2 border-black ${
                          cert.isPlaceholder ? 'bg-purple-200 text-purple-950' : 'bg-vice-cyan text-black'
                        }`}
                      >
                        <BadgeCheck className="w-5 h-5" />
                      </div>
                      <span
                        className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-black ${
                          cert.isPlaceholder
                            ? 'bg-amber-200 text-black'
                            : 'bg-purple-100 dark:bg-[#090314] text-purple-900 dark:text-vice-yellow'
                        }`}
                      >
                        {cert.isPlaceholder ? 'PLACEHOLDER' : cert.issueDate}
                      </span>
                    </div>

                    <h3 className="font-bangers text-2xl text-[#15152F] dark:text-white tracking-wide leading-tight">
                      {cert.title}
                    </h3>
                    <p className="font-mono text-xs text-vice-pink font-semibold mt-1">
                      {cert.issuer}
                    </p>
                    {cert.credentialId && (
                      <p className="font-mono text-[11px] text-purple-700 dark:text-zinc-400 mt-1">
                        ID: {cert.credentialId}
                      </p>
                    )}

                    {cert.description && (
                      <p className="text-xs sm:text-sm text-[#2D2D44] dark:text-zinc-300 mt-3 leading-relaxed">
                        {cert.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-purple-200 dark:border-zinc-800 space-y-3">
                    {cert.skills && cert.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {cert.skills.map((s, i) => (
                          <span
                            key={i}
                            className="font-mono text-[10px] px-2 py-0.5 rounded bg-purple-100 dark:bg-[#1C0D36] text-purple-900 dark:text-zinc-300 border border-purple-200 dark:border-zinc-700"
                          >
                            #{s}
                          </span>
                        ))}
                      </div>
                    )}

                    {safeVerifyUrl && (
                      <a
                        href={safeVerifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-sky-700 dark:text-vice-cyan hover:text-vice-pink transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Verify Credential
                      </a>
                    )}
                  </div>
                </motion.article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

