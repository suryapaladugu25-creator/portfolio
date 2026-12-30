import React from 'react';
import { motion } from 'framer-motion';
import {
  SlidersHorizontal,
  ArrowLeft,
  AlertTriangle,
  Sun,
  Moon,
  ArrowRight,
  HardDrive,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface AdminLoginProps {
  onBack: () => void;
  onEnterDemo: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onBack, onEnterDemo }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-[#07030E] text-[#15152F] dark:text-white flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden transition-colors duration-300">
      {/* Subtle neon ambient glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-vice-pink/15 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-vice-cyan/15 blur-3xl" />
        <div className="absolute inset-0 halftone-overlay opacity-25" />
      </div>

      {/* Top utility bar */}
      <div className="w-full max-w-lg flex items-center justify-between mb-6 relative z-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-mono text-xs font-bold px-3.5 py-2 rounded-lg bg-white dark:bg-[#120822] border-2 border-purple-200 dark:border-zinc-800 hover:border-vice-cyan text-purple-950 dark:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Portfolio
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-lg bg-white dark:bg-[#120822] border-2 border-purple-200 dark:border-zinc-800 hover:border-vice-pink transition-colors"
        >
          {theme === 'dark' ? (
            <Moon className="w-4 h-4 text-vice-yellow" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
        </button>
      </div>

      {/* Honest Demo Workspace Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-lg bg-white/95 dark:bg-[#100820]/95 backdrop-blur-xl rounded-2xl border-2 border-purple-300 dark:border-vice-purple/60 shadow-[0_20px_60px_rgba(157,0,255,0.2)] p-7 sm:p-8 space-y-6"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-vice-pink via-vice-purple to-vice-cyan p-[2px] mb-4 shadow-neon-pink">
            <div className="w-full h-full rounded-[14px] bg-white dark:bg-[#0B0516] flex items-center justify-center">
              <SlidersHorizontal className="w-7 h-7 text-vice-pink dark:text-vice-cyan" />
            </div>
          </div>

          <span className="mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-400/70 font-mono text-[11px] font-bold uppercase text-amber-900 dark:text-vice-yellow">
            <HardDrive className="w-3.5 h-3.5" />
            Demo Mode · Browser localStorage
          </span>

          <h1 className="font-bangers text-4xl tracking-wider text-[#15152F] dark:text-white">
            SURYA<span className="text-vice-cyan">.DEV</span>{' '}
            <span className="text-vice-pink">DEMO ADMIN</span>
          </h1>
          <p className="font-sans text-sm text-purple-900 dark:text-zinc-300 mt-2 max-w-md">
            Preview the portfolio Admin Dashboard UI, manage local demo inbox messages, and test
            editing your profile sections right in the browser.
          </p>
        </div>

        {/* Clear Security Disclaimer */}
        <div
          role="note"
          className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400/70 text-amber-950 dark:text-amber-100 text-xs font-mono leading-relaxed flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-vice-yellow shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider">
              Not Real Authentication or Secure Storage
            </p>
            <p>
              This portfolio intentionally has <strong>no backend server</strong>. All demo inbox
              messages and Profile Manager edits are stored only in your browser&apos;s{' '}
              <code>localStorage</code> and are visible to anyone using this browser profile.
              Real visitor inquiries use the <code>mailto:</code> email fallback.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEnterDemo}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-vice-pink via-vice-purple to-vice-cyan hover:opacity-95 text-white font-bangers text-2xl tracking-widest uppercase border-2 border-black shadow-[4px_4px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2"
        >
          <span>Enter Demo Workspace</span>
          <ArrowRight className="w-5 h-5" />
        </button>

        <p className="text-center font-mono text-[11px] text-purple-700 dark:text-zinc-500">
          To publish permanent profile changes for all visitors, edit{' '}
          <code>src/lib/constants.ts</code>.
        </p>
      </motion.div>
    </div>
  );
};
