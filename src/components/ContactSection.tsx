import React, { useState, useEffect } from 'react';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  MapPin,
  MessageSquare,
  Loader2,
  Mail,
  Info,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DeveloperCharacter } from './DeveloperCharacter';
import { GithubIcon, LinkedinIcon, GmailIcon } from './SocialIcons';
import { SOCIAL_LINKS } from '../lib/constants';
import { addDemoMessage } from '../lib/storage';
import {
  getRemainingCooldownSeconds,
  markContactSubmitted,
  validateContactForm,
} from '../lib/validation';

function buildMailtoUrl(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const subject = input.subject.trim()
    ? input.subject.trim()
    : `Portfolio Inquiry from ${input.name.trim() || 'Visitor'}`;
  const bodyLines = [
    input.message.trim(),
    '',
    '---',
    `From: ${input.name.trim() || 'N/A'}`,
    `Reply-to: ${input.email.trim() || 'N/A'}`,
  ];
  return `${SOCIAL_LINKS.gmail.url}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    // Hidden honeypot field to deter simple automated form bots
    website: '',
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [lastMailtoUrl, setLastMailtoUrl] = useState<string>('');
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

  useEffect(() => {
    const initial = getRemainingCooldownSeconds();
    if (initial > 0) setCooldownSeconds(initial);
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds(getRemainingCooldownSeconds());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    if (formData.website.trim() !== '') {
      setStatus('error');
      setErrorMessage('Submission rejected by spam protection.');
      return;
    }

    const remaining = getRemainingCooldownSeconds();
    if (remaining > 0) {
      setCooldownSeconds(remaining);
      setStatus('error');
      setErrorMessage(`Please wait ${remaining}s before sending another message.`);
      return;
    }

    const { valid, error, sanitized } = validateContactForm({
      name: formData.name,
      email: formData.email,
      subject: formData.subject,
      message: formData.message,
    });

    if (!valid) {
      setStatus('error');
      setErrorMessage(error || 'Please check your input fields.');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    const mailtoUrl = buildMailtoUrl(sanitized);

    window.setTimeout(() => {
      const saved = addDemoMessage({
        name: sanitized.name,
        email: sanitized.email,
        subject: sanitized.subject,
        message: sanitized.message,
      });

      if (!saved.ok) {
        setStatus('error');
        setErrorMessage(
          saved.error ||
            'Could not save locally. Use the Email App (mailto) button below to reach Surya directly.'
        );
        setLastMailtoUrl(mailtoUrl);
        return;
      }

      markContactSubmitted();
      setCooldownSeconds(getRemainingCooldownSeconds());
      setLastMailtoUrl(mailtoUrl);
      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '', website: '' });

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF007F', '#00F0FF', '#FFDE59', '#9D00FF'],
      });
    }, 350);
  };

  const directMailtoUrl = buildMailtoUrl({
    name: formData.name,
    email: formData.email,
    subject: formData.subject,
    message: formData.message,
  });

  return (
    <section id="contact" className="relative py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10">
      {/* Chapter Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-12 bg-white/95 dark:bg-[#120722]/85 p-5 rounded-lg border-2 border-vice-pink shadow-[6px_6px_0px_#FFDE59] transition-colors duration-300">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-vice-pink text-black font-bangers text-lg px-2.5 py-0.5 border-2 border-black">
              ISSUE #06
            </span>
            <span className="text-sky-600 dark:text-vice-cyan font-mono text-sm uppercase tracking-widest font-bold">
              // DIRECT COMMUNICATION CHANNEL
            </span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-bangers tracking-wider text-[#15152F] dark:text-white mt-1 transition-colors duration-300">
            RADIO SURYA: <span className="text-amber-500 dark:text-vice-yellow">DISPATCH HQ</span>
          </h2>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-emerald-800 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-500/40 px-3 py-1.5 rounded-full transition-colors duration-300">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></span>
          OPEN FOR OPPORTUNITIES
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Left Column: Developer Character waving in cinematic sunset */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="w-full flex justify-center">
            <DeveloperCharacter
              isWaving={true}
              showHiBubble={false}
              actionSpeech="LET'S BUILD SOMETHING LEGENDARY! 🚀"
            />
          </div>

          {/* Quick Direct Channels Card with REAL links */}
          <div className="mt-8 w-full bg-white dark:bg-[#140A28] rounded-xl border-3 border-black p-5 shadow-[5px_5px_0px_#00F0FF] space-y-3 font-mono text-xs transition-colors duration-300">
            <a
              href={SOCIAL_LINKS.gmail.url}
              className="flex items-center gap-3 text-[#2D2D44] dark:text-zinc-200 hover:text-vice-pink dark:hover:text-vice-pink transition-colors group"
            >
              <GmailIcon className="w-4 h-4 text-vice-pink shrink-0 group-hover:scale-110 transition-transform" />
              <span className="truncate">
                GMAIL:{' '}
                <strong className="text-[#15152F] dark:text-white group-hover:underline">
                  {SOCIAL_LINKS.gmail.email}
                </strong>
              </span>
            </a>

            <div className="flex items-center gap-3 text-[#2D2D44] dark:text-zinc-200">
              <MapPin className="w-4 h-4 text-sky-600 dark:text-vice-cyan shrink-0" />
              <span>
                HQ BASE:{' '}
                <strong className="text-[#15152F] dark:text-white">
                  Newton School of Technology
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-3 text-[#2D2D44] dark:text-zinc-200">
              <MessageSquare className="w-4 h-4 text-amber-600 dark:text-vice-yellow shrink-0" />
              <span>
                BEST WAY:{' '}
                <strong className="text-amber-600 dark:text-vice-yellow">
                  Email via Gmail / LinkedIn
                </strong>
              </span>
            </div>

            <div className="pt-2 grid grid-cols-3 gap-2">
              <a
                href={SOCIAL_LINKS.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2 bg-purple-100 dark:bg-[#20103C] hover:bg-vice-pink hover:text-black font-bangers tracking-wider text-sm border-2 border-black rounded transition-all hover:-translate-y-0.5 text-purple-950 dark:text-white"
              >
                <GithubIcon className="w-4 h-4" />
                GITHUB
              </a>
              <a
                href={SOCIAL_LINKS.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2 bg-purple-100 dark:bg-[#20103C] hover:bg-vice-cyan hover:text-black font-bangers tracking-wider text-sm border-2 border-black rounded transition-all hover:-translate-y-0.5 text-purple-950 dark:text-white"
              >
                <LinkedinIcon className="w-4 h-4" />
                LINKEDIN
              </a>
              <a
                href={SOCIAL_LINKS.gmail.url}
                className="flex items-center justify-center gap-1.5 py-2 bg-purple-100 dark:bg-[#20103C] hover:bg-vice-yellow hover:text-black font-bangers tracking-wider text-sm border-2 border-black rounded transition-all hover:-translate-y-0.5 text-purple-950 dark:text-white"
              >
                <GmailIcon className="w-4 h-4" />
                GMAIL
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Validated Frontend Form + Mailto Fallback */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white dark:bg-[#130724] rounded-2xl border-4 border-black p-6 sm:p-8 shadow-[8px_8px_0px_#FF007F] relative overflow-hidden transition-colors duration-300"
          >
            <div className="absolute inset-0 halftone-overlay opacity-25 pointer-events-none" />

            <div className="relative z-10 mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-bangers text-3xl text-[#15152F] dark:text-white tracking-wide transition-colors duration-300">
                  SEND A MESSAGE
                </h3>
                <p className="text-[#2D2D44] dark:text-zinc-300 text-xs sm:text-sm font-sans mt-1 transition-colors duration-300">
                  Validate and queue your message here, then send it directly with your email app.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/50 border border-amber-400/70 text-amber-900 dark:text-vice-yellow">
                <Info className="w-3.5 h-3.5" />
                MAILTO + LOCAL DEMO
              </span>
            </div>

            {/* Honest Backendless Notice */}
            <div className="relative z-10 mb-5 p-3 rounded-lg bg-purple-50 dark:bg-[#190C34]/80 border border-purple-200 dark:border-vice-purple/40 text-[11px] font-mono text-purple-900 dark:text-zinc-300 leading-relaxed">
              This portfolio runs with no external backend. Submitting saves a{' '}
              <strong>local demo copy</strong> in your browser&apos;s{' '}
              <code>localStorage</code> (visible in <strong>Demo Admin</strong>) and gives you a
              one-click <strong>mailto</strong> link to actually email{' '}
              <a href={SOCIAL_LINKS.gmail.url} className="underline font-bold">
                {SOCIAL_LINKS.gmail.email}
              </a>
              .
            </div>

            {/* Error Alert */}
            {status === 'error' && (
              <div
                role="alert"
                className="relative z-10 mb-5 p-3.5 rounded-lg bg-red-100 dark:bg-red-950/80 border-2 border-red-500 text-red-900 dark:text-red-200 text-xs font-mono space-y-2"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
                {lastMailtoUrl && (
                  <a
                    href={lastMailtoUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-600 text-white font-bold hover:bg-red-700"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Send Directly via Email App
                  </a>
                )}
              </div>
            )}

            {/* Success Alert with Functional Mailto Action */}
            {status === 'success' && (
              <div
                role="status"
                className="relative z-10 mb-5 p-4 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 border-2 border-emerald-500 dark:border-emerald-400 text-emerald-900 dark:text-emerald-200 text-xs font-mono space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-sm text-emerald-800 dark:text-emerald-300 font-bangers tracking-wider">
                      SAVED TO LOCAL DEMO INBOX!
                    </div>
                    <div>
                      Click below to open your email app with your message pre-filled so it reaches
                      Surya directly.
                    </div>
                  </div>
                </div>
                {lastMailtoUrl && (
                  <a
                    href={lastMailtoUrl}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    Open in Email App to Send ({SOCIAL_LINKS.gmail.email})
                  </a>
                )}
              </div>
            )}

            <div className="space-y-4 relative z-10">
              {/* Honeypot field — hidden from humans & screen readers */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-bangers text-purple-900 dark:text-vice-yellow text-sm tracking-wider uppercase mb-1"
                  >
                    FULL NAME *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Alex Rivera"
                    className="w-full px-4 py-2.5 rounded-lg bg-purple-50 dark:bg-[#090314] text-[#15152F] dark:text-white border-2 border-black focus:border-vice-cyan focus:outline-none focus:ring-2 focus:ring-vice-cyan/30 font-sans text-sm shadow-inner transition-colors duration-300"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-bangers text-sky-600 dark:text-vice-cyan text-sm tracking-wider uppercase mb-1"
                  >
                    EMAIL ADDRESS *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@company.com"
                    className="w-full px-4 py-2.5 rounded-lg bg-purple-50 dark:bg-[#090314] text-[#15152F] dark:text-white border-2 border-black focus:border-vice-pink focus:outline-none focus:ring-2 focus:ring-vice-pink/30 font-sans text-sm shadow-inner transition-colors duration-300"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-bangers text-vice-pink text-sm tracking-wider uppercase mb-1"
                >
                  SUBJECT (OPTIONAL)
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  maxLength={200}
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Software Engineering Role / Collaboration"
                  className="w-full px-4 py-2.5 rounded-lg bg-purple-50 dark:bg-[#090314] text-[#15152F] dark:text-white border-2 border-black focus:border-vice-yellow focus:outline-none focus:ring-2 focus:ring-vice-yellow/30 font-sans text-sm shadow-inner transition-colors duration-300"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="contact-message"
                    className="block font-bangers text-[#15152F] dark:text-white text-sm tracking-wider uppercase"
                  >
                    MESSAGE *
                  </label>
                  <span className="font-mono text-[10px] text-purple-700 dark:text-zinc-400">
                    {formData.message.length}/4000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  maxLength={4000}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell me about the role, project, or idea you'd like to discuss..."
                  className="w-full px-4 py-2.5 rounded-lg bg-purple-50 dark:bg-[#090314] text-[#15152F] dark:text-white border-2 border-black focus:border-vice-cyan focus:outline-none focus:ring-2 focus:ring-vice-cyan/30 font-sans text-sm shadow-inner resize-none transition-colors duration-300"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={status === 'submitting' || cooldownSeconds > 0}
                  className="flex-1 py-3.5 bg-gradient-to-r from-vice-pink via-vice-magenta to-vice-yellow hover:from-vice-yellow hover:to-vice-pink text-black font-bangers text-xl sm:text-2xl tracking-widest border-3 border-black shadow-[5px_5px_0px_#00F0FF] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 uppercase disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-black" />
                      <span>SAVING...</span>
                    </>
                  ) : cooldownSeconds > 0 ? (
                    <span>WAIT {cooldownSeconds}S</span>
                  ) : (
                    <>
                      <Send className="w-5 h-5 text-black" />
                      <span>SAVE &amp; PREPARE EMAIL</span>
                    </>
                  )}
                </button>

                <a
                  href={directMailtoUrl}
                  className="py-3.5 px-5 bg-white dark:bg-[#1A0D32] hover:bg-vice-cyan hover:text-black text-purple-950 dark:text-vice-cyan font-bangers text-xl tracking-wider border-3 border-black shadow-[5px_5px_0px_#FF007F] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 uppercase whitespace-nowrap"
                  title={`Open email app to ${SOCIAL_LINKS.gmail.email}`}
                >
                  <Mail className="w-5 h-5" />
                  <span>EMAIL DIRECT</span>
                </a>
              </div>
            </div>
          </form>
        </div>

      </div>
    </section>
  );
};
