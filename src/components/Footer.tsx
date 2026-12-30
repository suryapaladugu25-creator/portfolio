import React from 'react';
import { ArrowUp, SlidersHorizontal } from 'lucide-react';
import { GithubIcon, LinkedinIcon, GmailIcon } from './SocialIcons';
import { SOCIAL_LINKS } from '../lib/constants';

interface FooterProps {
  onBackToTop: () => void;
  onAdminClick: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onBackToTop, onAdminClick }) => {
  return (
    <footer className="relative bg-[#EDE9FE] dark:bg-[#07030E] border-t-4 border-black py-12 px-4 sm:px-6 lg:px-8 z-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Left Branding */}
        <div className="text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="font-bangers italic text-2xl text-[#15152F] dark:text-[#FFFFFF] tracking-wider drop-shadow-[0_0_12px_rgba(168,85,247,0.5)] transition-colors duration-300">
              SURYA<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#2563EB]">.DEV</span>
            </span>
            <span className="font-mono text-[10px] px-2 py-0.5 bg-vice-cyan text-black font-bold border border-black">
              GTA VI EDITION
            </span>
          </div>
          <p className="font-mono text-xs text-purple-900 dark:text-zinc-400 mt-1 transition-colors duration-300">
            Engineered with React 19, TypeScript, Tailwind CSS &amp; Framer Motion.
          </p>
          <p className="font-mono text-[11px] text-purple-700 dark:text-zinc-500 mt-0.5 transition-colors duration-300">
            Inspired by Vice City neon aesthetics, Team VYPR open source spirit, and athletic reflexes.
          </p>
        </div>

        {/* Center Real Social Links */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2.5">
            <a
              href={SOCIAL_LINKS.github.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              title="GitHub"
              className="p-2.5 rounded-md bg-white dark:bg-[#120722] border-2 border-black shadow-[3px_3px_0px_#00F0FF] hover:bg-vice-pink hover:text-black text-[#15152F] dark:text-white transition-all hover:-translate-y-0.5"
            >
              <GithubIcon className="w-4 h-4" />
            </a>
            <a
              href={SOCIAL_LINKS.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              title="LinkedIn"
              className="p-2.5 rounded-md bg-white dark:bg-[#120722] border-2 border-black shadow-[3px_3px_0px_#FF007F] hover:bg-vice-cyan hover:text-black text-[#15152F] dark:text-white transition-all hover:-translate-y-0.5"
            >
              <LinkedinIcon className="w-4 h-4" />
            </a>
            <a
              href={SOCIAL_LINKS.gmail.url}
              aria-label={`Email ${SOCIAL_LINKS.gmail.email}`}
              title={SOCIAL_LINKS.gmail.email}
              className="p-2.5 rounded-md bg-white dark:bg-[#120722] border-2 border-black shadow-[3px_3px_0px_#FFDE59] hover:bg-vice-yellow hover:text-black text-[#15152F] dark:text-white transition-all hover:-translate-y-0.5"
            >
              <GmailIcon className="w-4 h-4" />
            </a>
          </div>
          <a
            href={SOCIAL_LINKS.gmail.url}
            className="font-mono text-[11px] text-purple-900 dark:text-zinc-400 hover:text-vice-pink dark:hover:text-vice-cyan transition-colors"
          >
            {SOCIAL_LINKS.gmail.email}
          </a>
        </div>

        {/* Right: Back to Top Button */}
        <div>
          <button
            onClick={onBackToTop}
            className="font-bangers text-lg tracking-wider px-5 py-2 bg-vice-yellow hover:bg-vice-pink text-black border-2 border-black shadow-[4px_4px_0px_#00F0FF] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center gap-1.5 uppercase"
          >
            <ArrowUp className="w-4 h-4" />
            BACK TO HQ TOP
          </button>
        </div>

      </div>

      {/* Bottom Copyright + Honest Demo Admin Button */}
      <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-purple-300 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-purple-800 dark:text-zinc-400 transition-colors duration-300">
        <span>© {new Date().getFullYear()} Surya Paladugu. All Rights Reserved.</span>

        <button
          type="button"
          onClick={onAdminClick}
          className="inline-flex items-center gap-1.5 text-[11px] text-purple-700/80 dark:text-zinc-500 hover:text-vice-pink dark:hover:text-vice-cyan transition-colors px-2.5 py-1 rounded border border-transparent hover:border-purple-300 dark:hover:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-vice-cyan/40"
          aria-label="Open Demo Admin Workspace"
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>Demo Admin (Local)</span>
        </button>
      </div>
    </footer>
  );
};
