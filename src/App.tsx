import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { IntroSequence } from './components/IntroSequence';
import { Navbar } from './components/Navbar';
import { CustomCursor } from './components/CustomCursor';
import { ParallaxCityBackground } from './components/ParallaxCityBackground';
import { HeroSection } from './components/HeroSection';
import { AboutComicSection } from './components/AboutComicSection';
import { CredentialsSection } from './components/CredentialsSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { HacktoberfestSection } from './components/HacktoberfestSection';
import { BeyondSection } from './components/BeyondSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';

type AppRoute = 'portfolio' | 'admin-intro' | 'admin-dashboard';

function detectRoute(): AppRoute {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  if (hash === '#/admin' || hash.startsWith('#/admin/dashboard') || path === '/admin') {
    return 'admin-dashboard';
  }
  if (hash.startsWith('#/admin/login') || hash.startsWith('#/admin/demo') || path === '/admin/login') {
    return 'admin-intro';
  }
  return 'portfolio';
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>(() => detectRoute());
  const [showIntro, setShowIntro] = useState<boolean>(() => detectRoute() === 'portfolio');
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const synthNodesRef = useRef<Array<AudioNode | OscillatorNode>>([]);

  // Keep route synced with browser hash/back/forward
  useEffect(() => {
    const sync = () => {
      const next = detectRoute();
      setRoute(next);
      if (next !== 'portfolio') {
        setShowIntro(false);
      }
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  // Clean up audio nodes on unmount
  useEffect(() => {
    return () => {
      synthNodesRef.current.forEach((n) => {
        try {
          if ('stop' in n && typeof n.stop === 'function') n.stop();
          n.disconnect();
        } catch {
          // ignore cleanup errors
        }
      });
      audioContextRef.current?.close().catch(() => {});
    };
  }, []);

  const navigateTo = useCallback((next: AppRoute) => {
    setRoute(next);
    if (next === 'portfolio') {
      if (window.location.pathname.startsWith('/admin') || window.location.hash) {
        window.history.pushState({}, '', '/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (next === 'admin-intro') {
      setShowIntro(false);
      window.location.hash = '#/admin/demo';
    } else {
      setShowIntro(false);
      window.location.hash = '#/admin';
    }
  }, []);

  // Track active section via IntersectionObserver (portfolio route only)
  useEffect(() => {
    if (route !== 'portfolio') return;
    const sections = [
      'hero',
      'about',
      'credentials',
      'skills',
      'projects',
      'hacktoberfest',
      'beyond',
      'contact',
    ];
    const observers: IntersectionObserver[] = [];

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, [showIntro, route]);

  // Smooth scroll handler
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(id);
    }
  };

  // Ambient Synthwave Web Audio sound generator (pure client-side, zero 404 assets)
  const toggleSound = () => {
    if (soundEnabled) {
      synthNodesRef.current.forEach((n) => {
        try {
          if ('stop' in n && typeof n.stop === 'function') n.stop();
          n.disconnect();
        } catch {
          // ignore stop errors
        }
      });
      synthNodesRef.current = [];
      audioContextRef.current?.close().catch(() => {});
      audioContextRef.current = null;
      setSoundEnabled(false);
    } else {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;

        const freqs = [146.83, 220.0, 349.23, 523.25];
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.08, ctx.currentTime);
        masterGain.connect(ctx.destination);

        const nodes: Array<AudioNode | OscillatorNode> = [masterGain];

        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(500 + idx * 100, ctx.currentTime);

          gain.gain.setValueAtTime(0.25, ctx.currentTime);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(masterGain);

          osc.start();
          nodes.push(osc, filter, gain);
        });

        synthNodesRef.current = nodes;
        setSoundEnabled(true);
      } catch (err) {
        console.warn('Audio context initialization blocked or unsupported:', err);
      }
    }
  };

  // Frontend-Only Demo Admin Routes (NOT secure authentication)
  if (route === 'admin-intro') {
    return (
      <AdminLogin
        onBack={() => navigateTo('portfolio')}
        onEnterDemo={() => navigateTo('admin-dashboard')}
      />
    );
  }

  if (route === 'admin-dashboard') {
    return <AdminDashboard onBackToPortfolio={() => navigateTo('portfolio')} />;
  }

  return (
    <div className="relative min-h-screen bg-[#F5F3FF] dark:bg-[#07030E] text-[#15152F] dark:text-white selection:bg-vice-pink selection:text-white font-sans antialiased overflow-x-hidden transition-colors duration-300">
      {/* GTA VI Animated Intro Sequence */}
      <AnimatePresence>
        {showIntro && <IntroSequence onComplete={() => setShowIntro(false)} />}
      </AnimatePresence>

      {/* Interactive Comic Crosshair Cursor */}
      <CustomCursor />

      {/* Living 7-Layer Parallax Vice City Sunset & Skyline Background */}
      <ParallaxCityBackground />

      {/* Floating Neon Navbar */}
      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        soundEnabled={soundEnabled}
        toggleSound={toggleSound}
      />

      {/* Comic Page Scanlines & Halftone Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none comic-scanlines z-[1] opacity-40 dark:opacity-60 transition-opacity duration-300" />

      {/* Main Comic Sections Container */}
      <main className="relative z-10 flex flex-col gap-12 sm:gap-16 pt-4">
        {/* HQ / Hero */}
        <HeroSection
          onExploreMissions={() => scrollToSection('projects')}
          onContactClick={() => scrollToSection('contact')}
        />

        {/* Issue #01: Origin Story (About) */}
        <AboutComicSection />

        {/* Career Records: Work Experience, Education & Certifications (LocalStorage Editable) */}
        <CredentialsSection />

        {/* Issue #02: Arsenal (Skills) */}
        <SkillsSection />

        {/* Issue #03: Missions Archive (Projects) */}
        <ProjectsSection />

        {/* Issue #04: Team VYPR Open Source Special Ops (Hacktoberfest) */}
        <HacktoberfestSection />

        {/* Issue #05: Beyond the Terminal (Sports & Passions) */}
        <BeyondSection />

        {/* Issue #06: Dispatch HQ (Contact + Mailto Fallback + Local Demo Save) */}
        <ContactSection />
      </main>

      {/* Comic Footer with Real Social Links & Demo Admin Trigger */}
      <Footer
        onBackToTop={() => scrollToSection('hero')}
        onAdminClick={() => navigateTo('admin-intro')}
      />
    </div>
  );
};
export default App;
