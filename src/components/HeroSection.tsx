import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DeveloperCharacter } from './DeveloperCharacter';
import { Terminal, Flame, ArrowDown, Download, CheckCircle2, Info, Loader2 } from 'lucide-react';
import { GithubIcon, LinkedinIcon, GmailIcon } from './SocialIcons';
import { useProfile } from '../context/ProfileContext';
import { SOCIAL_LINKS } from '../lib/constants';
import { getSafeUrl } from '../lib/validation';

interface HeroSectionProps {
  onExploreMissions: () => void;
  onContactClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreMissions,
  onContactClick
}) => {
  const { profile } = useProfile();
  const [speech, setSpeech] = useState<string>('COMPILING DREAMS AT 144 FPS! ⚡');
  const [resumeState, setResumeState] = useState<'idle' | 'checking' | 'downloaded' | 'missing'>('idle');

  const speechLines = [
    'COMPILING DREAMS AT 144 FPS! ⚡',
    'CLEAN CODE. ZERO GLITCHES. 🚀',
    'CS @ NEWTON SCHOOL OF TECH 🎓',
    '10+ PRs MERGED IN TEAM VYPR! 🔥',
    'STATE CRICKET REFLEXES IN EVERY FUNCTION! 🏏'
  ];

  const cycleSpeech = () => {
    const currentIndex = speechLines.indexOf(speech);
    const nextIndex = (currentIndex + 1) % speechLines.length;
    setSpeech(speechLines[nextIndex]);
  };

  const handleResumeDownload = async () => {
    const safeUrl = getSafeUrl(profile.resume.url);
    const fileName = profile.resume.fileName || 'Surya-Paladugu-Resume.pdf';

    if (!safeUrl) {
      setResumeState('missing');
      return;
    }

    setResumeState('checking');
    try {
      const isExternal = /^https?:\/\//i.test(safeUrl);
      if (isExternal) {
        window.open(safeUrl, '_blank', 'noopener,noreferrer');
        setResumeState('downloaded');
        setTimeout(() => setResumeState('idle'), 3000);
        return;
      }

      // Verify local PDF actually exists and is a PDF (avoid downloading Vite SPA fallback HTML)
      const res = await fetch(safeUrl, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || contentType.includes('text/html')) {
        setResumeState('missing');
        return;
      }

      const link = document.createElement('a');
      link.href = safeUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setResumeState('downloaded');
      setTimeout(() => setResumeState('idle'), 3000);
    } catch {
      setResumeState('missing');
    }
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        
        {/* Left Column: Bold Comic Headlines & Content */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="lg:col-span-7 flex flex-col justify-center z-10"
        >
          {/* Top Mission Tag Badge */}
          <div className="inline-flex flex-wrap items-center gap-2 mb-4 self-start">
            <span className="font-bangers tracking-wider text-sm sm:text-base px-3 py-1 bg-vice-pink text-black border-2 border-black shadow-[3px_3px_0px_#00F0FF] uppercase">
              ★ ISSUE #01: THE ARCHITECT
            </span>
            <span className="flex items-center gap-1 font-mono text-xs text-purple-900 dark:text-vice-yellow bg-white/90 dark:bg-[#120822]/90 border border-purple-300 dark:border-vice-yellow/40 px-3 py-1 rounded-full shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping"></span>
              {profile.about.statusText || 'STATUS: READY TO DEPLOY'}
            </span>
          </div>

          {/* Main Title: GTA VI Vice City Comic Styled */}
          <h1 className="text-5xl sm:text-7xl xl:text-8xl font-bangers italic tracking-wider leading-none select-none filter drop-shadow-[0_0_24px_rgba(168,85,247,0.5)]">
            <span className="text-[#15152F] dark:text-[#FFFFFF] drop-shadow-[0_4px_12px_rgba(168,85,247,0.5)] transition-colors duration-300">
              SURYA
            </span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#2563EB] drop-shadow-[0_0_20px_rgba(168,85,247,0.65)] comic-stroke">
              PALADUGU
            </span>
          </h1>

          {/* Subtitle Punchline */}
          <p className="mt-4 text-xl sm:text-2xl font-bangers tracking-wide text-sky-600 dark:text-vice-cyan uppercase transition-colors duration-300">
            {profile.about.tagline}
          </p>

          {/* Descriptive Bio in comic frame */}
          <div className="mt-4 p-4 rounded-lg bg-white/95 dark:bg-[#0F081E]/85 border-2 border-black shadow-[5px_5px_0px_#9D00FF] backdrop-blur-sm max-w-xl transition-colors duration-300">
            <p className="text-[#2D2D44] dark:text-zinc-200 text-sm sm:text-base leading-relaxed font-sans transition-colors duration-300">
              {profile.about.heroBio}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
            <button
              onClick={onExploreMissions}
              className="font-bangers text-xl sm:text-2xl tracking-widest px-6 py-3 bg-gradient-to-r from-vice-pink via-vice-magenta to-vice-orange hover:from-vice-yellow hover:to-vice-pink text-black border-3 border-black shadow-[5px_5px_0px_#00F0FF] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-2 group uppercase"
            >
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-200 group-hover:scale-125 transition-transform" />
              EXPLORE MISSIONS
            </button>

            <button
              onClick={handleResumeDownload}
              disabled={resumeState === 'checking'}
              className="font-bangers text-xl sm:text-2xl tracking-widest px-6 py-3 bg-vice-yellow hover:bg-vice-cyan text-black border-3 border-black shadow-[5px_5px_0px_#9D00FF] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-2 group uppercase disabled:opacity-70"
            >
              {resumeState === 'checking' ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : resumeState === 'downloaded' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-800" />
              ) : (
                <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
              )}
              {resumeState === 'downloaded' ? 'RESUME READY!' : 'DOWNLOAD RESUME'}
            </button>

            <button
              onClick={onContactClick}
              className="font-bangers text-xl sm:text-2xl tracking-widest px-5 py-3 bg-white dark:bg-[#170930] hover:bg-vice-cyan hover:text-black text-purple-950 dark:text-vice-cyan border-3 border-black shadow-[5px_5px_0px_#FF007F] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-2 uppercase"
            >
              <Terminal className="w-5 h-5" />
              CONTACT
            </button>
          </div>

          {/* Honest Resume Placeholder Notice */}
          <AnimatePresence>
            {resumeState === 'missing' && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                role="status"
                className="mt-4 max-w-xl p-3 rounded-lg bg-amber-50 dark:bg-[#1D122C] border-2 border-amber-500 dark:border-vice-yellow text-xs font-mono text-amber-950 dark:text-vice-yellow flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Resume PDF is not uploaded yet. Place your real PDF at{' '}
                    <code className="px-1 py-0.5 rounded bg-black/10 dark:bg-black/40 font-bold">
                      public/resume/Surya-Paladugu-Resume.pdf
                    </code>{' '}
                    or set a hosted HTTPS PDF URL in Demo Admin → Profile Manager → Resume PDF.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setResumeState('idle')}
                  className="text-xs font-bold underline shrink-0"
                >
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Real Social Badges */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={SOCIAL_LINKS.github.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-3 py-2 rounded-md bg-white dark:bg-[#120725] border-2 border-black shadow-[3px_3px_0px_#00F0FF] hover:bg-vice-pink hover:text-black text-[#15152F] dark:text-white transition-all hover:-translate-y-0.5"
              title="GitHub — suryapaladugu25-creator"
              aria-label="Open Surya Paladugu's GitHub profile in a new tab"
            >
              <GithubIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-mono text-xs font-bold hidden sm:inline">GitHub</span>
            </a>

            <a
              href={SOCIAL_LINKS.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-3 py-2 rounded-md bg-white dark:bg-[#120725] border-2 border-black shadow-[3px_3px_0px_#FF007F] hover:bg-vice-cyan hover:text-black text-[#15152F] dark:text-white transition-all hover:-translate-y-0.5"
              title="LinkedIn — Surya Paladugu"
              aria-label="Open Surya Paladugu's LinkedIn profile in a new tab"
            >
              <LinkedinIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-mono text-xs font-bold hidden sm:inline">LinkedIn</span>
            </a>

            <a
              href={SOCIAL_LINKS.gmail.url}
              className="group inline-flex items-center gap-2 px-3 py-2 rounded-md bg-white dark:bg-[#120725] border-2 border-black shadow-[3px_3px_0px_#FFDE59] hover:bg-vice-yellow hover:text-black text-[#15152F] dark:text-white transition-all hover:-translate-y-0.5"
              title={`Email ${SOCIAL_LINKS.gmail.email}`}
              aria-label={`Send email to ${SOCIAL_LINKS.gmail.email}`}
            >
              <GmailIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-mono text-xs font-bold hidden sm:inline">{SOCIAL_LINKS.gmail.email}</span>
            </a>

            <div className="hidden xl:flex items-center gap-2 font-mono text-xs text-purple-900 dark:text-zinc-400 ml-1">
              <span className="w-2 h-2 rounded-full bg-vice-cyan"></span>
              CLICK CHARACTER TO CYCLE SPEECH
            </div>
          </div>
        </motion.div>

        {/* Right Column: Animated Vector Developer Character */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
          className="lg:col-span-5 flex justify-center items-center z-10 cursor-pointer"
          onClick={cycleSpeech}
          title="Click to interact with Surya!"
        >
          <div className="relative group">
            {/* Ambient neon aura behind character */}
            <div className="absolute inset-0 bg-gradient-to-tr from-vice-pink/30 to-vice-cyan/30 rounded-3xl blur-2xl -z-10 group-hover:scale-110 transition-transform duration-500" />
            
            <DeveloperCharacter actionSpeech={speech} />
          </div>
        </motion.div>
      </div>

      {/* Down Scroll Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
        <button
          onClick={onExploreMissions}
          className="text-purple-900 dark:text-zinc-400 hover:text-vice-pink dark:hover:text-vice-yellow transition-colors flex flex-col items-center gap-1 font-bangers tracking-widest text-sm"
        >
          <span>SCROLL DOWN TO ADVANCE COMIC</span>
          <ArrowDown className="w-5 h-5 animate-bounce text-vice-pink" />
        </button>
      </div>
    </section>
  );
};
