import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Inbox,
  UserCog,
  HardDrive,
  ArrowLeft,
  RefreshCw,
  Search,
  MailOpen,
  Mail,
  Trash2,
  ExternalLink,
  Sun,
  Moon,
  Menu,
  X,
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useProfile } from '../../context/ProfileContext';
import {
  clearAllDemoMessages,
  deleteDemoMessage,
  loadDemoMessages,
  loadSampleDemoMessages,
  STORAGE_KEYS,
  updateDemoMessageRead,
} from '../../lib/storage';
import type { ContactMessage } from '../../types/portfolio';
import { ProfileManager } from './ProfileManager';

interface AdminDashboardProps {
  onBackToPortfolio: () => void;
}

type DashboardTab = 'overview' | 'inbox' | 'profile' | 'storage';
type MessageFilter = 'all' | 'unread' | 'read';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToPortfolio }) => {
  const { theme, toggleTheme } = useTheme();
  const { profile, isCustomized, resetProfile } = useProfile();

  const [tab, setTab] = useState<DashboardTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [messages, setMessages] = useState<ContactMessage[]>(() => loadDemoMessages());
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<MessageFilter>('all');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  }, []);

  const refreshMessages = useCallback(() => {
    setMessages(loadDemoMessages());
    showToast('success', 'Inbox refreshed from browser localStorage.');
  }, [showToast]);

  // Keep open tabs in sync if another tab submits a demo contact message
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.messages) {
        setMessages(loadDemoMessages());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!deleteTarget && !confirmClearAll) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDeleteTarget(null);
        setConfirmClearAll(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteTarget, confirmClearAll]);

  const safeMailtoHref = (email: string, subject?: string) => {
    const cleanEmail = email.trim().replace(/[\r\n\s?&=#]/g, '');
    const mailSubject = subject ? `Re: ${subject}` : 'Re: Your message on SURYA.DEV';
    return `mailto:${cleanEmail}?subject=${encodeURIComponent(mailSubject)}`;
  };

  const totalCount = messages.length;
  const unreadCount = useMemo(() => messages.filter((m) => !m.is_read).length, [messages]);
  const readCount = totalCount - unreadCount;

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((msg) => {
      if (filter === 'unread' && msg.is_read) return false;
      if (filter === 'read' && !msg.is_read) return false;
      if (!q) return true;
      return (
        msg.name.toLowerCase().includes(q) ||
        msg.email.toLowerCase().includes(q) ||
        (msg.subject || '').toLowerCase().includes(q) ||
        msg.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, searchQuery]);

  const handleToggleRead = (msg: ContactMessage, nextRead: boolean) => {
    const res = updateDemoMessageRead(msg.id, nextRead);
    if (!res.ok) {
      showToast('error', res.error || 'Could not update message status.');
      return;
    }
    setMessages(res.messages);
    setSelectedMessage((prev) =>
      prev && prev.id === msg.id ? { ...prev, is_read: nextRead } : prev
    );
    showToast('success', nextRead ? 'Marked as read.' : 'Marked as unread.');
  };

  const handleOpenMessage = (msg: ContactMessage) => {
    setSelectedMessage(msg);
    setTab('inbox');
    if (window.innerWidth < 1280) {
      window.setTimeout(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
    if (!msg.is_read) {
      handleToggleRead(msg, true);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const res = deleteDemoMessage(deleteTarget.id);
    if (!res.ok) {
      showToast('error', res.error || 'Could not delete message.');
      return;
    }
    setMessages(res.messages);
    setSelectedMessage((prev) => (prev?.id === deleteTarget.id ? null : prev));
    setDeleteTarget(null);
    showToast('success', 'Demo message deleted from localStorage.');
  };

  const handleLoadSamples = () => {
    const res = loadSampleDemoMessages();
    if (!res.ok) {
      showToast('error', res.error || 'Could not load sample messages.');
      return;
    }
    setMessages(res.messages);
    showToast('success', 'Loaded sample demo messages.');
  };

  const handleClearAllMessages = () => {
    const res = clearAllDemoMessages();
    if (!res.ok) {
      showToast('error', res.error || 'Could not clear messages.');
      return;
    }
    setMessages([]);
    setSelectedMessage(null);
    setConfirmClearAll(false);
    showToast('success', 'Cleared all demo messages.');
  };

  const navItems: { id: DashboardTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'inbox',
      label: 'Demo Inbox',
      icon: <Inbox className="w-4 h-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: 'profile', label: 'Profile Manager', icon: <UserCog className="w-4 h-4" /> },
    { id: 'storage', label: 'Local Storage', icon: <HardDrive className="w-4 h-4" /> },
  ];

  const formatTimestamp = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-[#07030E] text-[#15152F] dark:text-white flex transition-colors duration-300">
      {/* Mobile Sidebar Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-white dark:bg-[#0E071C] border-r border-purple-200 dark:border-zinc-800 flex flex-col justify-between p-5 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-vice-pink text-black font-bangers text-xl flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_#00F0FF]">
                SP
              </div>
              <div>
                <div className="font-bangers text-xl tracking-wider leading-none">
                  SURYA<span className="text-vice-cyan">.DEV</span>
                </div>
                <span className="font-mono text-[10px] text-amber-600 dark:text-vice-yellow font-bold uppercase tracking-widest">
                  DEMO ADMIN
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-purple-100 dark:hover:bg-zinc-800"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mb-5 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-400/60 font-mono text-[10px] text-amber-900 dark:text-vice-yellow leading-snug">
            <strong>LOCAL DEMO ONLY</strong> — Data is stored in browser{' '}
            <code>localStorage</code>. No authentication or backend server.
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-vice-pink/15 via-vice-purple/15 to-vice-cyan/15 text-vice-pink dark:text-vice-cyan border border-vice-pink/50 dark:border-vice-cyan/40'
                      : 'text-purple-900 dark:text-zinc-400 hover:bg-purple-100 dark:hover:bg-white/5 hover:text-[#15152F] dark:hover:text-white border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 text-[11px] font-mono font-bold rounded-full bg-vice-pink text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-purple-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold text-purple-900 dark:text-zinc-300 hover:bg-purple-100 dark:hover:bg-white/5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-vice-cyan" />
            Back to Portfolio
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B0516]/85 backdrop-blur-md border-b border-purple-200 dark:border-zinc-800 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-purple-200 dark:border-zinc-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-bangers text-2xl sm:text-3xl tracking-wider uppercase truncate">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-400/70 font-mono text-[10px] font-bold text-amber-900 dark:text-vice-yellow">
              LOCALSTORAGE DEMO
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={refreshMessages}
              title="Refresh messages"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-100 dark:bg-[#170C2E] border border-purple-200 dark:border-zinc-700 text-xs font-mono font-bold hover:border-vice-cyan transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg bg-purple-100 dark:bg-[#170C2E] border border-purple-200 dark:border-zinc-700 hover:border-vice-pink transition-colors"
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-vice-yellow" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
            </button>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                  label="Total Demo Messages"
                  value={totalCount}
                  accent="border-vice-cyan"
                  textAccent="text-sky-600 dark:text-vice-cyan"
                  icon={<Inbox className="w-5 h-5" />}
                />
                <StatCard
                  label="Unread Messages"
                  value={unreadCount}
                  accent="border-vice-pink"
                  textAccent="text-vice-pink"
                  icon={<Mail className="w-5 h-5" />}
                />
                <StatCard
                  label="Read Messages"
                  value={readCount}
                  accent="border-emerald-500"
                  textAccent="text-emerald-600 dark:text-emerald-400"
                  icon={<MailOpen className="w-5 h-5" />}
                />
                <StatCard
                  label="Profile Entries"
                  value={
                    profile.education.length +
                    profile.experience.length +
                    profile.certifications.length
                  }
                  accent="border-vice-yellow"
                  textAccent="text-amber-600 dark:text-vice-yellow"
                  icon={<UserCog className="w-5 h-5" />}
                />
              </div>

              <div className="bg-white dark:bg-[#110920] rounded-2xl border border-purple-200 dark:border-zinc-800 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="font-bangers text-2xl tracking-wider uppercase">
                    Recent Local Submissions
                  </h2>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleLoadSamples}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-bold px-3 py-1.5 rounded-lg bg-purple-100 dark:bg-[#1B0E35] border border-purple-300 dark:border-zinc-700 hover:border-vice-cyan"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-vice-pink" />
                      Load Samples
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('inbox')}
                      className="font-mono text-xs font-bold text-sky-700 dark:text-vice-cyan hover:text-vice-pink"
                    >
                      Open Inbox →
                    </button>
                  </div>
                </div>

                {messages.length === 0 ? (
                  <div className="py-10 text-center space-y-3 font-mono text-xs text-purple-700 dark:text-zinc-400">
                    <p>
                      No local demo messages yet. Submit the Contact form on the portfolio or click{' '}
                      <strong>Load Samples</strong> to preview the inbox UI.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-purple-100 dark:divide-zinc-800">
                    {messages.slice(0, 5).map((msg) => (
                      <button
                        key={msg.id}
                        type="button"
                        onClick={() => handleOpenMessage(msg)}
                        className="w-full py-3.5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-purple-50 dark:hover:bg-white/[0.03] rounded-lg transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {!msg.is_read && (
                              <span className="w-2 h-2 rounded-full bg-vice-pink shrink-0" />
                            )}
                            <span className="font-semibold text-sm truncate">{msg.name}</span>
                            <span className="font-mono text-[11px] text-purple-700 dark:text-zinc-400 truncate">
                              {msg.email}
                            </span>
                          </div>
                          <p className="text-xs text-purple-900/80 dark:text-zinc-400 truncate mt-0.5">
                            {msg.subject ? `${msg.subject} — ` : ''}
                            {msg.message}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-purple-700 dark:text-zinc-500 shrink-0">
                          {formatTimestamp(msg.created_at)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* INBOX TAB */}
          {tab === 'inbox' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              {/* List Column */}
              <div className="xl:col-span-5 bg-white dark:bg-[#110920] rounded-2xl border border-purple-200 dark:border-zinc-800 flex flex-col overflow-hidden max-h-[75vh]">
                <div className="p-4 border-b border-purple-200 dark:border-zinc-800 space-y-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-purple-500 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, email, or message..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-purple-50 dark:bg-[#090414] border border-purple-200 dark:border-zinc-800 focus:border-vice-cyan focus:outline-none text-xs font-sans"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {(['all', 'unread', 'read'] as MessageFilter[]).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFilter(f)}
                          className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold uppercase border transition-colors ${
                            filter === f
                              ? 'bg-vice-pink text-white border-vice-pink'
                              : 'bg-purple-50 dark:bg-[#170C2E] text-purple-900 dark:text-zinc-400 border-purple-200 dark:border-zinc-700 hover:border-vice-cyan'
                          }`}
                        >
                          {f} (
                          {f === 'all'
                            ? totalCount
                            : f === 'unread'
                            ? unreadCount
                            : readCount}
                          )
                        </button>
                      ))}
                    </div>

                    {totalCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(true)}
                        className="font-mono text-[10px] font-bold text-red-600 dark:text-red-400 hover:underline"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-purple-100 dark:divide-zinc-800">
                  {filteredMessages.length === 0 ? (
                    <div className="p-8 text-center space-y-3 font-mono text-xs text-purple-700 dark:text-zinc-400">
                      <p>
                        {totalCount === 0
                          ? 'Your local demo inbox is empty.'
                          : 'No matching messages found.'}
                      </p>
                      {totalCount === 0 && (
                        <button
                          type="button"
                          onClick={handleLoadSamples}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-vice-pink text-white font-bold hover:opacity-90"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Load Sample Messages
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredMessages.map((msg) => {
                      const active = selectedMessage?.id === msg.id;
                      return (
                        <button
                          key={msg.id}
                          type="button"
                          onClick={() => handleOpenMessage(msg)}
                          className={`w-full p-4 text-left transition-colors ${
                            active
                              ? 'bg-vice-cyan/10 border-l-4 border-l-vice-cyan'
                              : 'hover:bg-purple-50 dark:hover:bg-white/[0.03] border-l-4 border-l-transparent'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {!msg.is_read && (
                                <span
                                  className="w-2 h-2 rounded-full bg-vice-pink shrink-0"
                                  title="Unread"
                                />
                              )}
                              <span
                                className={`text-sm truncate ${
                                  !msg.is_read ? 'font-bold' : 'font-medium'
                                }`}
                              >
                                {msg.name}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-purple-700 dark:text-zinc-500 shrink-0">
                              {new Date(msg.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-sky-700 dark:text-vice-cyan truncate mt-0.5">
                            {msg.email}
                          </div>
                          <p className="text-xs text-purple-900/75 dark:text-zinc-400 line-clamp-2 mt-1">
                            {msg.subject ? `${msg.subject}: ` : ''}
                            {msg.message}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Detail Reader Column */}
              <div
                ref={detailRef}
                className="xl:col-span-7 scroll-mt-20 bg-white dark:bg-[#110920] rounded-2xl border border-purple-200 dark:border-zinc-800 p-5 sm:p-7 flex flex-col min-h-[420px]"
              >
                {!selectedMessage ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-purple-700 dark:text-zinc-500">
                    <Inbox className="w-10 h-10 mb-3 opacity-50" />
                    <p className="font-mono text-xs">
                      Select a demo message from the inbox to read its full content.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col h-full justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-purple-200 dark:border-zinc-800">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span
                              className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                selectedMessage.is_read
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-vice-pink/15 text-vice-pink'
                              }`}
                            >
                              {selectedMessage.is_read ? 'READ' : 'UNREAD'}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-purple-700 dark:text-zinc-400">
                              <Clock className="w-3.5 h-3.5" />
                              {formatTimestamp(selectedMessage.created_at)}
                            </span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-bold break-words">
                            {selectedMessage.name}
                          </h2>
                          <a
                            href={safeMailtoHref(selectedMessage.email, selectedMessage.subject)}
                            className="font-mono text-xs text-sky-700 dark:text-vice-cyan hover:underline break-all"
                          >
                            {selectedMessage.email}
                          </a>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleRead(selectedMessage, !selectedMessage.is_read)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-zinc-700 bg-purple-50 dark:bg-[#180D30] text-xs font-mono font-bold hover:border-vice-cyan"
                          >
                            {selectedMessage.is_read ? (
                              <>
                                <Mail className="w-3.5 h-3.5" /> Mark Unread
                              </>
                            ) : (
                              <>
                                <MailOpen className="w-3.5 h-3.5" /> Mark Read
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(selectedMessage)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-mono font-bold hover:bg-red-500 hover:text-white transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>

                      {selectedMessage.subject && (
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider text-purple-700 dark:text-zinc-500 mb-1">
                            Subject
                          </div>
                          <div className="text-sm font-semibold">{selectedMessage.subject}</div>
                        </div>
                      )}

                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-purple-700 dark:text-zinc-500 mb-2">
                          Message
                        </div>
                        <div className="p-4 rounded-xl bg-purple-50 dark:bg-[#090414] border border-purple-200 dark:border-zinc-800 text-sm leading-relaxed whitespace-pre-wrap break-words">
                          {selectedMessage.message}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-purple-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={safeMailtoHref(selectedMessage.email, selectedMessage.subject)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-vice-cyan text-black font-bangers text-lg tracking-wider border-2 border-black shadow-[3px_3px_0px_#FF007F] hover:bg-vice-yellow transition-colors"
                      >
                        <Mail className="w-4 h-4" />
                        Reply via Email
                      </a>
                      <span className="font-mono text-[10px] text-purple-700 dark:text-zinc-500">
                        LOCAL ID: {selectedMessage.id.slice(0, 8)}…
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PROFILE MANAGER TAB */}
          {tab === 'profile' && <ProfileManager />}

          {/* LOCAL STORAGE INFO TAB */}
          {tab === 'storage' && (
            <div className="max-w-2xl bg-white dark:bg-[#110920] rounded-2xl border border-purple-200 dark:border-zinc-800 p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-vice-purple/15 text-vice-pink dark:text-vice-cyan">
                  <HardDrive className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bangers text-2xl tracking-wider uppercase">
                    Browser Storage &amp; Demo Notice
                  </h2>
                  <p className="font-mono text-xs text-purple-700 dark:text-zinc-400">
                    Frontend-only mode — no backend, database, or real authentication
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs font-mono bg-purple-50 dark:bg-[#090414] border border-purple-200 dark:border-zinc-800 rounded-xl p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-purple-700 dark:text-zinc-500">Profile Storage Key:</span>
                  <span className="font-bold">{STORAGE_KEYS.profile}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-purple-700 dark:text-zinc-500">Profile Status:</span>
                  <span>
                    {isCustomized ? 'Customized in localStorage' : 'Using default constants.ts'}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-purple-700 dark:text-zinc-500">Messages Storage Key:</span>
                  <span className="font-bold">{STORAGE_KEYS.messages}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-purple-700 dark:text-zinc-500">Stored Demo Messages:</span>
                  <span>{totalCount}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-purple-700 dark:text-zinc-500">Theme Storage Key:</span>
                  <span className="font-bold">{STORAGE_KEYS.theme} ({theme})</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onBackToPortfolio}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-100 dark:bg-[#1A0D32] border border-purple-300 dark:border-zinc-700 font-mono text-xs font-bold hover:border-vice-cyan"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Portfolio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetProfile();
                    showToast('success', 'All profile sections reset to defaults.');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-vice-yellow font-mono text-xs font-bold"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Profile Defaults
                </button>
                <button
                  type="button"
                  disabled={totalCount === 0}
                  onClick={() => setConfirmClearAll(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-bold transition-colors disabled:opacity-40"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear Demo Messages
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Delete Single Message Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-modal-title"
              className="w-full max-w-md bg-white dark:bg-[#120822] rounded-2xl border-2 border-red-500 p-6 shadow-2xl space-y-4"
            >
              <h3
                id="delete-modal-title"
                className="font-bangers text-2xl tracking-wider text-red-600 dark:text-red-400"
              >
                DELETE DEMO MESSAGE?
              </h3>
              <p className="text-sm text-[#2D2D44] dark:text-zinc-300">
                Remove the local message from <strong>{deleteTarget.name}</strong> (
                {deleteTarget.email})?
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-purple-300 dark:border-zinc-700 text-xs font-mono font-bold hover:bg-purple-100 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-bold"
                >
                  Yes, Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clear All Demo Messages Modal */}
      <AnimatePresence>
        {confirmClearAll && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md bg-white dark:bg-[#120822] rounded-2xl border-2 border-red-500 p-6 shadow-2xl space-y-4"
            >
              <h3 className="font-bangers text-2xl tracking-wider text-red-600 dark:text-red-400">
                CLEAR ALL DEMO MESSAGES?
              </h3>
              <p className="text-sm text-[#2D2D44] dark:text-zinc-300">
                This deletes all <strong>{totalCount}</strong> locally stored demo messages from
                your browser&apos;s <code>localStorage</code>.
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-4 py-2 rounded-xl border border-purple-300 dark:border-zinc-700 text-xs font-mono font-bold hover:bg-purple-100 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleClearAllMessages}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-bold"
                >
                  Clear All
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-5 right-5 z-[110] px-4 py-3 rounded-xl border-2 text-xs font-mono font-bold shadow-xl flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                : 'bg-red-50 dark:bg-red-950 border-red-500 text-red-900 dark:text-red-200'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-500" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: number;
  accent: string;
  textAccent: string;
  icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, accent, textAccent, icon }) => (
  <div
    className={`bg-white dark:bg-[#110920] rounded-2xl border border-purple-200 dark:border-zinc-800 border-t-4 ${accent} p-5 flex items-center justify-between gap-3`}
  >
    <div>
      <div className="font-mono text-[11px] uppercase tracking-wider text-purple-700 dark:text-zinc-400">
        {label}
      </div>
      <div className="font-bangers text-4xl tracking-wider mt-1">{value}</div>
    </div>
    <div className={`p-3 rounded-xl bg-purple-100 dark:bg-white/5 ${textAccent}`}>{icon}</div>
  </div>
);
