import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Phone,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  INQUIRY_CONSTRAINTS,
  InquiryRecord,
  InquiryStatus,
} from '../lib/inquiries';
import { IMAGES } from '../data/glinkData';

interface AdminPortalProps {
  onBackToSite: () => void;
}

function formatWhatsAppUrl(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) {
    return `https://wa.me/${digits.slice(1)}`;
  }
  if (digits.startsWith('0') && digits.length >= 9) {
    return `https://wa.me/254${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}`;
}

function formatTimestamp(iso: string): string {
  if (!iso) return 'Just now';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Just now';
  }
}

function StatusBadge({ status }: { status: InquiryStatus }) {
  if (status === 'resolved') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Resolved
      </span>
    );
  }
  if (status === 'in_progress') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#368FE7]/40 bg-[#368FE7]/15 px-2.5 py-1 text-xs font-semibold text-[#65B5FF]">
      <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
      New
    </span>
  );
}

export default function AdminPortal({ onBackToSite }: AdminPortalProps) {
  // Token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [apiError, setApiError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState('');

  // Check whether first-run local password setup is required
  useEffect(() => {
    let active = true;
    async function checkStatus() {
      try {
        const res = await fetch('/api/admin/status');
        const data = (await res.json()) as { needsSetup?: boolean };
        if (active) {
          setNeedsSetup(Boolean(data.needsSetup));
        }
      } catch {
        if (active) {
          setAuthError('Unable to reach server. Please refresh.');
        }
      } finally {
        if (active) {
          setCheckingStatus(false);
        }
      }
    }
    void checkStatus();
    return () => {
      active = false;
    };
  }, []);

  const fetchInquiries = useCallback(
    async (authToken: string, silent = false) => {
      if (!silent) setLoadingInquiries(true);
      setApiError('');
      try {
        const res = await fetch('/api/admin/inquiries', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          setToken(null);
          setAuthError('Session expired. Please enter your password again.');
          return;
        }
        const data = (await res.json()) as {
          inquiries?: InquiryRecord[];
          error?: string;
        };
        if (!res.ok) {
          setApiError(data.error || 'Failed to load customer inquiries.');
          return;
        }
        setInquiries(data.inquiries ?? []);
      } catch {
        setApiError('Network error loading inquiries.');
      } finally {
        if (!silent) setLoadingInquiries(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!token) {
      setInquiries([]);
      return;
    }
    void fetchInquiries(token);
    const interval = window.setInterval(() => {
      void fetchInquiries(token, true);
    }, 15000);
    return () => window.clearInterval(interval);
  }, [token, fetchInquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.adminNotes.toLowerCase().includes(q)
      );
    });
  }, [inquiries, searchQuery, statusFilter, topicFilter]);

  const selectedInquiry = useMemo(() => {
    if (!filteredInquiries.length) return null;
    return (
      filteredInquiries.find((item) => item.id === selectedId) ??
      filteredInquiries[0]
    );
  }, [filteredInquiries, selectedId]);

  useEffect(() => {
    if (selectedInquiry) {
      setNotesDraft(selectedInquiry.adminNotes ?? '');
      setConfirmDeleteId(null);
    }
  }, [selectedInquiry?.id]);

  const stats = useMemo(() => {
    let newCount = 0;
    let inProgressCount = 0;
    let resolvedCount = 0;
    for (const item of inquiries) {
      if (item.status === 'resolved') resolvedCount += 1;
      else if (item.status === 'in_progress') inProgressCount += 1;
      else newCount += 1;
    }
    return {
      total: inquiries.length,
      newCount,
      inProgressCount,
      resolvedCount,
    };
  }, [inquiries]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not set admin password.');
        return;
      }
      setNeedsSetup(false);
      setPassword('');
      setConfirmPassword('');
      setToken(data.token);
    } catch {
      setAuthError('Network error while setting up password.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Please enter your admin password.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        token?: string;
        error?: string;
        needsSetup?: boolean;
      };
      if (data.needsSetup) {
        setNeedsSetup(true);
        setAuthError('');
        return;
      }
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Incorrect password.');
        return;
      }
      setPassword('');
      setToken(data.token);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLockPortal = () => {
    setToken(null);
    setPassword('');
    setActionBanner('');
  };

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    if (!token) return;
    setSavingId(id);
    setActionBanner('');
    setApiError('');
    try {
      const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as {
        inquiry?: InquiryRecord;
        error?: string;
      };
      if (!res.ok || !data.inquiry) {
        setApiError(data.error || 'Unable to update status.');
        return;
      }
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? data.inquiry! : item)),
      );
      setActionBanner(`Status updated to ${nextStatus.replace('_', ' ')}.`);
    } catch {
      setApiError('Network error updating status.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    if (!token) return;
    const trimmedNotes = notesDraft
      .trim()
      .slice(0, INQUIRY_CONSTRAINTS.NOTES_MAX);
    setSavingId(id);
    setActionBanner('');
    setApiError('');
    try {
      const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ adminNotes: trimmedNotes }),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as {
        inquiry?: InquiryRecord;
        error?: string;
      };
      if (!res.ok || !data.inquiry) {
        setApiError(data.error || 'Unable to save notes.');
        return;
      }
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? data.inquiry! : item)),
      );
      setActionBanner('Admin notes saved.');
    } catch {
      setApiError('Network error saving notes.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!token) return;
    setSavingId(id);
    setActionBanner('');
    setApiError('');
    try {
      const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setApiError(data.error || 'Unable to delete inquiry.');
        return;
      }
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setActionBanner('Inquiry removed.');
    } catch {
      setApiError('Network error deleting inquiry.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B12] pb-24 text-slate-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070B12]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#0D1422] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#368FE7] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Site
            </button>
            <div className="flex items-center gap-2.5">
              <img
                src={IMAGES.logo}
                alt="G-LINK"
                referrerPolicy="no-referrer"
                className="hidden h-9 w-auto object-contain sm:block"
              />
              <div>
                <h1 className="font-display text-sm font-bold text-white sm:text-base">
                  Admin Portal
                </h1>
                <p className="hidden text-xs text-slate-400 sm:block">
                  Customer Messages &amp; Inquiries
                </p>
              </div>
            </div>
          </div>

          {token && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void fetchInquiries(token)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#368FE7] hover:text-white cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleLockPortal}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Lock Portal
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {checkingStatus ? (
          <div className="mx-auto max-w-md rounded-2xl border border-white/15 bg-[#0B111C] p-10 text-center">
            <p className="text-sm text-slate-300">Checking portal status...</p>
          </div>
        ) : !token && needsSetup ? (
          <div className="mx-auto max-w-md rounded-2xl border border-white/15 bg-[#0B111C] p-8 shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#368FE7]/15 text-[#368FE7]">
              <KeyRound className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-center font-display text-2xl font-bold text-white">
              Set Up Admin Password
            </h2>
            <p className="mt-2 text-center text-sm leading-relaxed text-slate-300">
              Create your local admin password to lock and protect the G-LINK Admin
              Portal. Once claimed, this setup screen locks automatically.
            </p>

            <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="setup-password"
                  className="block text-sm font-medium text-slate-200"
                >
                  New Admin Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="setup-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    maxLength={128}
                    placeholder="Minimum 8 characters"
                    required
                    className="w-full rounded-lg border border-white/15 bg-[#070B12] py-2.5 pl-3.5 pr-10 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium text-slate-200"
                >
                  Confirm Password
                </label>
                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  maxLength={128}
                  placeholder="Re-enter password"
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submittingAuth}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#368FE7] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1BA7F3] disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {submittingAuth ? 'Securing Portal...' : 'Set Password & Enter Portal'}
              </button>
            </form>
          </div>
        ) : !token ? (
          <div className="mx-auto max-w-md rounded-2xl border border-white/15 bg-[#0B111C] p-8 shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#368FE7]/15 text-[#368FE7]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-center font-display text-2xl font-bold text-white">
              Admin Portal Access
            </h2>
            <p className="mt-2 text-center text-sm leading-relaxed text-slate-300">
              Enter your local admin password to view and manage customer messages
              and inquiries.
            </p>

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-slate-200"
                >
                  Admin Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter local admin password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-lg border border-white/15 bg-[#070B12] py-2.5 pl-3.5 pr-10 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submittingAuth}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#368FE7] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1BA7F3] disabled:opacity-60 cursor-pointer"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {submittingAuth ? 'Unlocking...' : 'Unlock Admin Portal'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-[#0B111C] p-5">
                <p className="text-xs font-medium text-slate-400">Total Inquiries</p>
                <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-xl border border-[#368FE7]/30 bg-[#0B111C] p-5">
                <p className="text-xs font-medium text-[#65B5FF]">New</p>
                <p className="mt-2 font-mono text-2xl font-bold text-[#368FE7] tabular-nums">
                  {stats.newCount}
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-[#0B111C] p-5">
                <p className="text-xs font-medium text-amber-300">In Progress</p>
                <p className="mt-2 font-mono text-2xl font-bold text-amber-400 tabular-nums">
                  {stats.inProgressCount}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-500/25 bg-[#0B111C] p-5">
                <p className="text-xs font-medium text-emerald-300">Resolved</p>
                <p className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                  {stats.resolvedCount}
                </p>
              </div>
            </div>

            {/* Search & Filter Toolbar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0B111C] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by customer name, phone, or message..."
                  aria-label="Search inquiries"
                  className="w-full rounded-lg border border-white/15 bg-[#070B12] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | InquiryStatus)
                  }
                  className="rounded-lg border border-white/15 bg-[#070B12] px-3 py-2.5 text-xs font-medium text-white focus:border-[#368FE7] focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>

                <select
                  aria-label="Filter by topic"
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#070B12] px-3 py-2.5 text-xs font-medium text-white focus:border-[#368FE7] focus:outline-none"
                >
                  <option value="all">All Topics</option>
                  {INQUIRY_CONSTRAINTS.TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {apiError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300"
              >
                {apiError}
              </div>
            )}

            {actionBanner && (
              <div
                role="status"
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300"
              >
                {actionBanner}
              </div>
            )}

            {/* Master-Detail Inquiry Workspace */}
            {loadingInquiries ? (
              <div className="rounded-2xl border border-white/10 bg-[#0B111C] p-12 text-center text-sm text-slate-400">
                Loading customer inquiries...
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0B111C] p-12 text-center">
                <Inbox
                  className="mx-auto h-10 w-10 text-slate-500"
                  aria-hidden="true"
                />
                <h2 className="mt-4 font-display text-lg font-bold text-white">
                  No inquiries match your view
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {inquiries.length === 0
                    ? 'Customer messages submitted from the support form will appear here.'
                    : 'Try clearing your search or changing the active filters.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left List */}
                <div className="space-y-3 lg:col-span-5">
                  {filteredInquiries.map((item) => {
                    const isSelected = selectedInquiry?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#368FE7] bg-[#0F182A]'
                            : 'border-white/10 bg-[#0B111C] hover:border-white/25 hover:bg-[#0D1422]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold text-white">
                              {item.name}
                            </p>
                            <p className="mt-0.5 font-mono text-xs text-[#65B5FF]">
                              {item.phone}
                            </p>
                          </div>
                          <StatusBadge status={item.status} />
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                          {item.message}
                        </p>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                          <span className="font-medium text-slate-300">
                            {item.topic}
                          </span>
                          <span className="font-mono">
                            {formatTimestamp(item.createdAt)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Detail Panel */}
                {selectedInquiry && (
                  <div className="lg:col-span-7">
                    <div className="rounded-2xl border border-white/15 bg-[#0B111C] p-6 sm:p-8">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                        <div>
                          <div className="flex items-center gap-3">
                            <h2 className="font-display text-xl font-bold text-white">
                              {selectedInquiry.name}
                            </h2>
                            <StatusBadge status={selectedInquiry.status} />
                          </div>
                          <p className="mt-1 text-xs text-slate-400">
                            Topic:{' '}
                            <span className="font-semibold text-[#65B5FF]">
                              {selectedInquiry.topic}
                            </span>{' '}
                            &middot; Submitted{' '}
                            <span className="font-mono">
                              {formatTimestamp(selectedInquiry.createdAt)}
                            </span>
                          </p>
                        </div>

                        {/* Quick Contact Buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={`tel:${selectedInquiry.phone}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#070B12] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#368FE7] hover:text-[#65B5FF]"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            {selectedInquiry.phone}
                          </a>
                          <a
                            href={formatWhatsAppUrl(selectedInquiry.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
                          >
                            <MessageSquare
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Reply on WhatsApp
                          </a>
                        </div>
                      </div>

                      {/* Customer Message */}
                      <div className="mt-6">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Customer Message
                        </h3>
                        <div className="mt-2 rounded-xl border border-white/10 bg-[#070B12] p-4 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">
                          {selectedInquiry.message}
                        </div>
                      </div>

                      {/* Status Controls */}
                      <div className="mt-6">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Update Status
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(
                            [
                              { value: 'new', label: 'New' },
                              { value: 'in_progress', label: 'In Progress' },
                              { value: 'resolved', label: 'Resolved' },
                            ] as const
                          ).map((opt) => {
                            const active = selectedInquiry.status === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                disabled={savingId === selectedInquiry.id || active}
                                onClick={() =>
                                  handleStatusChange(selectedInquiry.id, opt.value)
                                }
                                className={`min-h-9 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                                  active
                                    ? 'border-[#368FE7] bg-[#368FE7] text-white'
                                    : 'border-white/15 bg-[#070B12] text-slate-300 hover:border-white/30 hover:text-white'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Internal Notes */}
                      <div className="mt-6">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="admin-notes-input"
                            className="text-xs font-semibold uppercase tracking-wider text-slate-400"
                          >
                            Internal Follow-up Notes
                          </label>
                          <span className="font-mono text-[11px] text-slate-500">
                            {notesDraft.length}/{INQUIRY_CONSTRAINTS.NOTES_MAX}
                          </span>
                        </div>
                        <textarea
                          id="admin-notes-input"
                          rows={3}
                          maxLength={INQUIRY_CONSTRAINTS.NOTES_MAX}
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Record technician dispatch, voucher issue, or follow-up outcome..."
                          className="mt-2 w-full rounded-xl border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                        />
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            disabled={savingId === selectedInquiry.id}
                            onClick={() => handleSaveNotes(selectedInquiry.id)}
                            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#368FE7] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1BA7F3] disabled:opacity-60 cursor-pointer"
                          >
                            <Save className="h-3.5 w-3.5" aria-hidden="true" />
                            Save Notes
                          </button>

                          {confirmDeleteId === selectedInquiry.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={savingId === selectedInquiry.id}
                                onClick={() =>
                                  handleDeleteInquiry(selectedInquiry.id)
                                }
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-500 cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="inline-flex min-h-9 items-center rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteId(selectedInquiry.id)
                              }
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-400 transition-colors hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete Inquiry
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
