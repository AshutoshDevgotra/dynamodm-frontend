'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Camera,
  LayoutDashboard,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Shield,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

interface AdminUser {
  _id?: string;
  name?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
  isHouseOfOrange?: boolean;
  createdAt?: string;
}

interface InstagramInfo {
  igUserId?: string;
  igUsername?: string;
  followersCount?: number;
  isConnected?: boolean;
}

interface LatestPayment {
  _id?: string;
  amount?: number;
  currency?: string;
  status?: string;
  method?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  invoiceUrl?: string;
  createdAt?: string;
}

interface RazorpayDetails {
  source?: 'subscription' | 'payment';
  id?: string;
  status?: string;
  planId?: string;
  customerId?: string;
  paidCount?: number;
  remainingCount?: number;
  totalCount?: number;
  chargeAt?: string | null;
  currentStart?: string | null;
  currentEnd?: string | null;
  endedAt?: string | null;
  shortUrl?: string | null;
  paymentMethod?: string | null;
  method?: string | null;
  amountPaise?: number;
  currency?: string;
  email?: string | null;
  contact?: string | null;
  vpa?: string | null;
  bank?: string | null;
  wallet?: string | null;
  card?: { last4?: string; network?: string; type?: string; issuer?: string } | null;
  feePaise?: number | null;
  taxPaise?: number | null;
  captured?: boolean;
  createdAt?: string | null;
  error?: string;
}

interface EnrichedSubscription {
  _id: string;
  userId?: AdminUser;
  plan: string;
  status: string;
  provider?: string;
  providerOrderId?: string;
  providerPaymentId?: string;
  razorpaySubscriptionId?: string;
  razorpayCustomerId?: string;
  razorpayPlanId?: string;
  startedAt?: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  campaignId?: string;
  introductoryPriceInr?: number;
  regularPriceInr?: number;
  introductoryCycles?: number;
  completedCycles?: number;
  createdAt?: string;
  updatedAt?: string;
  instagram?: InstagramInfo | null;
  paymentSummary?: {
    totalPaidPaise: number;
    capturedCount: number;
    totalTransactions: number;
    latestPayment: LatestPayment | null;
  };
  razorpay?: RazorpayDetails | null;
}

interface Summary {
  activePaidCount: number;
  totalPaidSubscriptions: number;
  totalCapturedRevenuePaise: number;
  capturedPaymentsCount: number;
  razorpayConfigured: boolean;
}

const adminNav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/creators', label: 'Creators', icon: Zap },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { href: '/admin/revenue', label: 'Revenue', icon: TrendingUp },
];

const formatInr = (paise?: number | null) => {
  if (typeof paise !== 'number' || Number.isNaN(paise)) return '—';
  return `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
};

const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const statusBadgeStyle = (status: string) => {
  switch (status) {
    case 'active':
    case 'captured':
      return { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' };
    case 'trialing':
    case 'authenticated':
      return { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' };
    case 'past_due':
    case 'pending':
    case 'halted':
      return { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' };
    default:
      return { bg: '#FEF2F2', color: '#B91C1C', border: '#FECACA' };
  }
};

export default function AdminSubscriptionsPage() {
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<EnrichedSubscription[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [includeFree, setIncludeFree] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSub, setSelectedSub] = useState<EnrichedSubscription | null>(null);

  const fetchSubscriptions = useCallback(async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}') as { role?: string; email?: string };
    if (!token || user.role?.toUpperCase() !== 'ADMIN' || user.email?.toLowerCase() !== 'ashutoshdevgotra@gmail.com') {
      router.push('/login');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        paidOnly: includeFree ? 'false' : 'true',
        status: statusFilter,
        plan: planFilter,
        includeRazorpay: 'true',
        limit: '100',
      });
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const res = await fetch(`/api/admin/subscriptions?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (res.status === 401 || res.status === 403) {
          router.push('/login');
          return;
        }
        throw new Error(data.message || 'Failed to load subscriptions.');
      }
      setSubscriptions(data.data.subscriptions || []);
      setSummary(data.data.summary || null);
    } catch (err: any) {
      setError(err?.message || 'Unable to load subscriptions.');
    } finally {
      setLoading(false);
    }
  }, [includeFree, planFilter, router, searchQuery, statusFilter]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <aside style={{ width: 220, background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, bottom: 0, left: 0 }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={16} color="white" />
          </div>
          <span style={{ fontSize: 16, fontWeight: 700 }}>Admin Panel</span>
        </div>
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {adminNav.map(({ href, label, icon: Icon }) => {
            const active = href === '/admin/subscriptions';
            return (
              <Link
                key={href}
                href={href}
                className="sidebar-link"
                style={active ? { background: 'var(--brand-subtle)', color: 'var(--brand-from)', fontWeight: 700 } : undefined}
              >
                <Icon size={16} /> {label}
              </Link>
            );
          })}
        </nav>
        <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border-subtle)' }}>
          <button
            onClick={() => { localStorage.clear(); router.push('/'); }}
            className="sidebar-link"
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, marginLeft: 220, padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
          <div>
            <Link href="/admin" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 6 }}>
              <ArrowLeft size={14} /> Back to Admin Dashboard
            </Link>
            <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}>Paid Subscriptions & Razorpay Sync</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              Active paid subscribers with live Razorpay payment/subscription details, billing cycles, and connected Instagram handles.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchSubscriptions}
            disabled={loading}
            className="btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Syncing...' : 'Refresh & Sync Razorpay'}
          </button>
        </div>

        {/* Summary KPIs */}
        {summary && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14, marginBottom: 22 }}>
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Active Paid Subscriptions</div>
              <div style={{ fontSize: 28, fontWeight: 900, marginTop: 6, color: '#FF5A1F' }}>{summary.activePaidCount.toLocaleString()}</div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Total Paid Records</div>
              <div style={{ fontSize: 28, fontWeight: 900, marginTop: 6 }}>{summary.totalPaidSubscriptions.toLocaleString()}</div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Captured Revenue</div>
              <div style={{ fontSize: 28, fontWeight: 900, marginTop: 6, color: '#047857' }}>{formatInr(summary.totalCapturedRevenuePaise)}</div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Razorpay Live Sync</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 700, marginTop: 10, color: summary.razorpayConfigured ? '#047857' : '#B45309' }}>
                <CheckCircle2 size={18} />
                {summary.razorpayConfigured ? 'Connected (Live API)' : 'Keys not configured'}
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {[
              { value: 'active', label: 'Active' },
              { value: 'all', label: 'All Statuses' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'expired', label: 'Expired' },
              { value: 'past_due', label: 'Past Due' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: statusFilter === item.value ? '1px solid #FF5A1F' : '1px solid var(--border-subtle)',
                  background: statusFilter === item.value ? 'var(--brand-subtle)' : 'white',
                  color: statusFilter === item.value ? '#FF5A1F' : 'var(--text-secondary)',
                }}
              >
                {item.label}
              </button>
            ))}

            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              style={{ padding: '7px 12px', borderRadius: 999, border: '1px solid var(--border-subtle)', fontSize: 12, fontWeight: 600, background: 'white' }}
            >
              <option value="all">All Paid Plans</option>
              <option value="starter">Starter</option>
              <option value="pro">Pro</option>
              <option value="premium">Premium</option>
              <option value="enterprise">Enterprise</option>
            </select>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginLeft: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={includeFree}
                onChange={(e) => setIncludeFree(e.target.checked)}
              />
              Include Free
            </label>
          </div>

          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 8 }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name or email..."
                style={{ padding: '7px 12px 7px 30px', borderRadius: 999, border: '1px solid var(--border-subtle)', fontSize: 12, minWidth: 220 }}
              />
            </div>
            <button type="submit" className="btn-secondary" style={{ padding: '7px 14px', fontSize: 12 }}>
              Search
            </button>
          </form>
        </div>

        {/* Table */}
        <div className="card" style={{ padding: 20, overflowX: 'auto' }}>
          {error ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#B91C1C', fontWeight: 600 }}>{error}</div>
          ) : loading ? (
            <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Loading paid subscriptions & Razorpay details...</div>
          ) : subscriptions.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>No subscriptions match your current filters.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 980 }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: 12, borderBottom: '1px solid var(--border-subtle)' }}>
                  <th style={{ padding: '10px 10px' }}>Customer & IG</th>
                  <th style={{ padding: '10px 10px' }}>Plan & Status</th>
                  <th style={{ padding: '10px 10px' }}>Total Paid</th>
                  <th style={{ padding: '10px 10px' }}>Billing Period</th>
                  <th style={{ padding: '10px 10px' }}>Razorpay Live Data</th>
                  <th style={{ padding: '10px 10px' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((sub) => {
                  const badge = statusBadgeStyle(sub.status);
                  const rz = sub.razorpay;
                  const rzBadge = rz?.status ? statusBadgeStyle(rz.status) : null;
                  return (
                    <tr key={sub._id} style={{ borderTop: '1px solid var(--border-subtle)', fontSize: 13, verticalAlign: 'top' }}>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontWeight: 700 }}>{sub.userId?.name || 'Unnamed user'}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                          <Mail size={12} /> {sub.userId?.email || 'No email'}
                        </div>
                        {sub.instagram?.igUsername && (
                          <div style={{ color: '#FF5A1F', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                            <Camera size={12} /> @{sub.instagram.igUsername}
                            {typeof sub.instagram.followersCount === 'number' && sub.instagram.followersCount > 0 && (
                              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                                ({sub.instagram.followersCount.toLocaleString()} followers)
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontWeight: 800, textTransform: 'uppercase', fontSize: 12, letterSpacing: '0.04em' }}>
                          {sub.plan}
                        </div>
                        <span
                          style={{
                            display: 'inline-block',
                            marginTop: 5,
                            padding: '3px 9px',
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 700,
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                          }}
                        >
                          {sub.status}
                        </span>
                        {sub.campaignId && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                            Campaign: {sub.campaignId}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontWeight: 800, fontSize: 14 }}>
                          {formatInr(sub.paymentSummary?.totalPaidPaise)}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                          {sub.paymentSummary?.capturedCount || 0} captured payment{sub.paymentSummary?.capturedCount === 1 ? '' : 's'}
                        </div>
                        {sub.paymentSummary?.latestPayment?.method && (
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                            Method: {sub.paymentSummary.latestPayment.method}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 10px', fontSize: 12, color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <CalendarDays size={12} /> Start: {formatDate(sub.currentPeriodStart || sub.startedAt || sub.createdAt)}
                        </div>
                        <div style={{ marginTop: 4 }}>
                          End: <strong>{formatDate(sub.currentPeriodEnd)}</strong>
                        </div>
                        {sub.cancelAtPeriodEnd && (
                          <div style={{ color: '#B45309', fontSize: 11, fontWeight: 700, marginTop: 3 }}>
                            Cancels at period end
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 10px', fontSize: 12 }}>
                        {!rz ? (
                          <span style={{ color: 'var(--text-muted)' }}>No Razorpay ID linked</span>
                        ) : rz.error ? (
                          <span style={{ color: '#B45309' }}>{rz.error}</span>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <code style={{ fontSize: 11, background: '#F3F4F6', padding: '2px 6px', borderRadius: 6 }}>{rz.id}</code>
                              {rzBadge && (
                                <span style={{ padding: '2px 7px', borderRadius: 999, fontSize: 10, fontWeight: 700, background: rzBadge.bg, color: rzBadge.color, border: `1px solid ${rzBadge.border}` }}>
                                  {rz.status}
                                </span>
                              )}
                            </div>
                            {rz.source === 'subscription' ? (
                              <>
                                <div style={{ color: 'var(--text-secondary)' }}>
                                  Cycles: <strong>{rz.paidCount ?? 0}</strong> paid / {rz.remainingCount ?? '—'} left
                                </div>
                                {rz.chargeAt && <div style={{ color: 'var(--text-muted)' }}>Next charge: {formatDate(rz.chargeAt)}</div>}
                                {rz.shortUrl && (
                                  <a href={rz.shortUrl} target="_blank" rel="noreferrer" style={{ color: '#FF5A1F', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                    Razorpay Link <ExternalLink size={11} />
                                  </a>
                                )}
                              </>
                            ) : (
                              <>
                                <div style={{ color: 'var(--text-secondary)' }}>
                                  {rz.method?.toUpperCase() || 'PAYMENT'}
                                  {rz.vpa ? ` (${rz.vpa})` : ''}
                                  {rz.card ? ` (${rz.card.network || ''} •••• ${rz.card.last4})` : ''}
                                  {rz.bank ? ` (${rz.bank})` : ''}
                                  {rz.wallet ? ` (${rz.wallet})` : ''}
                                </div>
                                {(rz.contact || rz.email) && (
                                  <div style={{ color: 'var(--text-muted)' }}>{rz.contact || rz.email}</div>
                                )}
                                {typeof rz.feePaise === 'number' && (
                                  <div style={{ color: 'var(--text-muted)' }}>
                                    Fee: {formatInr(rz.feePaise)} · Tax: {formatInr(rz.taxPaise || 0)}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 10px' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedSub(sub)}
                          className="btn-secondary"
                          style={{ padding: '6px 12px', fontSize: 12 }}
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Inspect Modal */}
        {selectedSub && (
          <div
            onClick={() => setSelectedSub(null)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 100 }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="card"
              style={{ width: '100%', maxWidth: 680, maxHeight: '85vh', overflowY: 'auto', padding: 24, background: 'white' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800 }}>{selectedSub.userId?.name || 'Subscriber Details'}</h2>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{selectedSub.userId?.email}</p>
                </div>
                <button type="button" onClick={() => setSelectedSub(null)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }}>
                  Close
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12, fontSize: 13 }}>
                <div style={{ padding: 12, borderRadius: 12, background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>SUBSCRIPTION</div>
                  <div>Plan: <strong>{selectedSub.plan.toUpperCase()}</strong></div>
                  <div>Status: <strong>{selectedSub.status}</strong></div>
                  <div>Provider: {selectedSub.provider || '—'}</div>
                  <div>RZ Sub ID: {selectedSub.razorpaySubscriptionId || '—'}</div>
                  <div>RZ Customer ID: {selectedSub.razorpayCustomerId || '—'}</div>
                </div>

                <div style={{ padding: 12, borderRadius: 12, background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>PAYMENTS & INSTAGRAM</div>
                  <div>Total Paid: <strong>{formatInr(selectedSub.paymentSummary?.totalPaidPaise)}</strong></div>
                  <div>Captured Count: {selectedSub.paymentSummary?.capturedCount ?? 0}</div>
                  <div>Latest Payment ID: {selectedSub.paymentSummary?.latestPayment?.razorpayPaymentId || '—'}</div>
                  <div>Instagram: {selectedSub.instagram?.igUsername ? `@${selectedSub.instagram.igUsername}` : 'Not connected'}</div>
                </div>
              </div>

              {selectedSub.razorpay && (
                <div style={{ marginTop: 14, padding: 14, borderRadius: 12, background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#C2410C', marginBottom: 8 }}>LIVE RAZORPAY PAYLOAD</div>
                  <pre style={{ margin: 0, fontSize: 12, overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
                    {JSON.stringify(selectedSub.razorpay, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
