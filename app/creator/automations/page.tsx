'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Zap, ToggleLeft, ToggleRight, Edit, Trash2, MessageCircle, Target, Clock, Link2, Users, Sparkles, Bot, Search } from 'lucide-react';
import { toast } from '../../components/ui/Toaster';
import FeatureBanner from '../../components/creator/FeatureBanner';
import KnowledgeBasePanel from './components/KnowledgeBasePanel';

interface Automation {
  _id: string;
  name: string;
  keywords: string[];
  triggerType: string;
  targetPosts: string[];
  responseMessage: string;
  isActive: boolean;
  delaySeconds: number;
  stats: { triggered: number; dmsSent: number; failed: number };
  createdAt: string;
  requireFollow?: boolean;
  publicReplyMessages?: string[];
  instagramAccount?: {
    _id: string;
    igUsername: string;
    profilePictureUrl?: string;
  };
}

interface InstagramAccount {
  _id: string;
  igUsername: string;
  profilePictureUrl?: string;
  isConnected: boolean;
}

export default function AutomationsPage() {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState<InstagramAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'rules' | 'knowledge_base'>('rules');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const fetchAccounts = async () => {
    const res = await fetch('/api/instagram/accounts', { headers });
    const data = await res.json();
    if (data.success) {
      const accountsList = data.data.accounts || [];
      setAccounts(accountsList);
      
      // Use the active account from localStorage
      const activeAccountId = localStorage.getItem('activeInstagramAccountId');
      if (activeAccountId && accountsList.some((acc: InstagramAccount) => acc._id === activeAccountId)) {
        setSelectedAccountId(activeAccountId);
        // Auto-fetch automations for the active account
        fetchAutomations(activeAccountId);
      } else {
        setSelectedAccountId('all');
        fetchAutomations('all');
      }
    }
  };

  const fetchAutomations = async (accountId: string = 'all') => {
    setLoading(true);
    const url = accountId === 'all' ? '/api/automations' : `/api/automations?instagramAccountId=${accountId}`;
    const res = await fetch(url, { headers });
    const data = await res.json();
    if (data.success) setAutomations(data.data.automations);
    setLoading(false);
  };

  useEffect(() => { 
    fetchAccounts(); // This will now also fetch automations for the active account
  }, // eslint-disable-next-line react-hooks/exhaustive-deps
  []);

  // Refetch accounts when window regains focus (after reconnecting Instagram)
  useEffect(() => {
    const handleFocus = () => {
      fetchAccounts();
      fetchAutomations(selectedAccountId);
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [selectedAccountId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAccountChange = (accountId: string) => {
    setSelectedAccountId(accountId);
    fetchAutomations(accountId);
  };

  const handleToggle = async (id: string) => {
    await fetch(`/api/automations/${id}/toggle`, { method: 'PATCH', headers });
    setAutomations((prev) => prev.map((a) => a._id === id ? { ...a, isActive: !a.isActive } : a));
    toast('Automation updated', 'success');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this automation? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/automations/${id}`, { method: 'DELETE', headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || 'Unable to delete automation.');
      setAutomations((prev) => prev.filter((a) => a._id !== id));
      toast('Automation deleted', 'success');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Unable to delete automation.', 'error');
    }
  };

  const visibleAutomations = automations.filter((a) => {
    if (statusFilter === 'active' && !a.isActive) return false;
    if (statusFilter === 'paused' && a.isActive) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return a.name.toLowerCase().includes(q) || (a.keywords || []).some((k) => k.toLowerCase().includes(q));
  });

  const triggerLabels: Record<string, string> = { comment: 'Post or Reel Comment', keyword: 'Post or Reel Comment', story_reply: 'Story Reply', live_comment: 'Live Comment', dm: 'Direct Message' };

  return (
    <div className="automation-index">
      <div className="creator-page-header--actions">
        <div>
          <h1 className="creator-page-title">Automations</h1>
          <p className="creator-page-description">Build and manage your Instagram DM automation rules.</p>
        </div>
        <Link href="/creator/automations/new">
          <button className="btn-primary">
            <Plus size={16} /> New Automation
          </button>
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('rules')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'rules'
              ? 'bg-[#FF5A1F] text-white shadow-sm'
              : 'border border-[rgba(20,18,16,0.12)] bg-white text-[#6B6864] hover:text-[#141210]'
          }`}
        >
          <Zap size={15} /> Keyword Rules
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('knowledge_base')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'knowledge_base'
              ? 'bg-[#FF5A1F] text-white shadow-sm'
              : 'border border-[rgba(20,18,16,0.12)] bg-white text-[#6B6864] hover:text-[#141210]'
          }`}
        >
          <Bot size={15} /> AI Knowledge Base
        </button>
      </div>

      {activeTab === 'knowledge_base' ? (
        <KnowledgeBasePanel token={token || ''} />
      ) : (
      <>
      <FeatureBanner
        eyebrow="Follow-first automation"
        title="Turn DMs into"
        accent="followers"
        description="Ask for a follow before delivering your guide, link, or next step."
        ctaLabel="Build follow-first"
        href="/creator/automations/new"
        visualSrc="/banners/follow-first.png"
        theme="blue"
      />

      <div className="creator-card creator-card--padded" style={{ marginBottom: 24, background: 'linear-gradient(120deg, rgba(34,197,94,0.12), rgba(139,92,246,0.10))' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', gap: 6, color: '#4ade80', paddingTop: 2 }}><Users size={20} /><Sparkles size={15} /></div>
          <div><h2 style={{ fontSize: 16, fontWeight: 750, marginBottom: 5 }}>Turn engagement into follower growth</h2><p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, maxWidth: 720 }}>Follow-to-unlock asks non-followers to follow before they receive your guide, PDF, or link. Three rotating public replies keep the comment experience warm and varied, helping more conversations become followers without repeating one bot-like line.</p></div>
        </div>
      </div>

      {/* Instagram Account Selector */}
      {accounts.length > 1 && (
        <div className="creator-card creator-card--padded" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              Filter by Account:
            </label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                onClick={() => handleAccountChange('all')}
                className={selectedAccountId === 'all' ? 'btn-primary' : 'btn-secondary'}
                style={{ fontSize: 13, padding: '6px 14px' }}
              >
                All Accounts
              </button>
              {accounts.map((account) => (
                <button
                  key={account._id}
                  onClick={() => handleAccountChange(account._id)}
                  className={selectedAccountId === account._id ? 'btn-primary' : 'btn-secondary'}
                  style={{ 
                    fontSize: 13, 
                    padding: '6px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  {account.profilePictureUrl && (
                    <img 
                      src={account.profilePictureUrl} 
                      alt={account.igUsername}
                      style={{ width: 20, height: 20, borderRadius: '50%' }}
                    />
                  )}
                  @{account.igUsername}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {!loading && automations.length > 0 && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 220px', maxWidth: 360, padding: '9px 12px', borderRadius: 999, border: '1px solid var(--border-default)', background: 'var(--bg-card)' }}>
            <Search size={15} color="var(--text-muted)" aria-hidden="true" />
            <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by name or keyword…" aria-label="Search automations" style={{ border: 0, outline: 0, background: 'transparent', fontSize: 13, width: '100%', color: 'var(--text-primary)' }} />
          </label>
          {(['all', 'active', 'paused'] as const).map((s) => (
            <button key={s} type="button" onClick={() => setStatusFilter(s)} aria-pressed={statusFilter === s}
              className={statusFilter === s ? 'btn-primary' : 'btn-secondary'} style={{ fontSize: 13, padding: '7px 16px', textTransform: 'capitalize' }}>
              {s === 'all' ? `All (${automations.length})` : s === 'active' ? `Active (${automations.filter((a) => a.isActive).length})` : `Paused (${automations.filter((a) => !a.isActive).length})`}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[var(--brand-border)] border-t-[var(--brand-from)]" /></div>
      ) : automations.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="creator-card creator-empty-state">
            <div className="creator-icon-tile mx-auto mb-5 h-16 w-16 rounded-[var(--radius-lg)]"><Zap size={28} /></div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>No automations yet</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>Create your first automation rule and start converting comments into leads.</p>
            <Link href="/creator/automations/new">
              <button className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Plus size={16} /> Create First Automation</button>
            </Link>
          </div>
        </motion.div>
      ) : visibleAutomations.length === 0 ? (
        <div className="creator-card creator-empty-state">
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No automations match</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>Try a different search, or clear the status filter.</p>
          <button type="button" className="btn-secondary" onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}>Clear search &amp; filters</button>
        </div>
      ) : (
        <div className="creator-list">
          {visibleAutomations.map((auto, i) => (
            <motion.div key={auto._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="creator-card creator-card--padded automation-card">
                <div className="creator-list__row">
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: auto.isActive ? 'var(--brand-subtle)' : 'var(--bg-card)', border: `1px solid ${auto.isActive ? 'var(--brand-border)' : 'var(--border-subtle)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Zap size={18} color={auto.isActive ? 'var(--brand-from)' : 'var(--text-muted)'} />
                  </div>

                  <div className="creator-list__content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <h3 style={{ fontSize: 15, fontWeight: 700 }}>{auto.name}</h3>
                      <span className={`badge ${auto.isActive ? 'badge-success' : ''}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, ...(!auto.isActive ? { background: 'var(--bg-subtle)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)' } : {}) }}>
                        <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: '50%', background: auto.isActive ? 'var(--success)' : 'var(--text-muted)' }} />
                        {auto.isActive ? 'Active — sending DMs' : 'Paused — not sending'}
                      </span>
                    </div>

                    <div className="creator-list__meta mb-3">
                      {/* Show Instagram account when viewing all accounts */}
                      {selectedAccountId === 'all' && auto.instagramAccount && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--brand-from)', fontWeight: 600 }}>
                          {auto.instagramAccount.profilePictureUrl && (
                            <img 
                              src={auto.instagramAccount.profilePictureUrl} 
                              alt={auto.instagramAccount.igUsername}
                              style={{ width: 16, height: 16, borderRadius: '50%' }}
                            />
                          )}
                          @{auto.instagramAccount.igUsername}
                        </span>
                      )}
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-secondary)' }}>
                        <Target size={12} /> Keywords: <strong style={{ color: 'var(--brand-from)' }}>&quot;{auto.keywords?.join(', ')}&quot;</strong>
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)' }}>
                        <MessageCircle size={12} /> {triggerLabels[auto.triggerType] || auto.triggerType}
                      </span>
                      {auto.requireFollow && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#4ade80' }}><Users size={12} /> Follow-to-unlock</span>}
                      {auto.targetPosts && auto.targetPosts.length > 0 && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)' }}>
                          <Link2 size={12} /> Specific Post
                        </span>
                      )}
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)' }}>
                        <Clock size={12} /> {new Date(auto.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div style={{ fontSize: 13, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 500 }}>
                      &ldquo;{auto.responseMessage}&rdquo;
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="creator-list__stats">
                    {[
                      { label: 'Triggered', value: auto.stats?.triggered ?? 0 },
                      { label: 'DMs Sent', value: auto.stats?.dmsSent ?? 0 },
                      { label: 'Failed', value: auto.stats?.failed ?? 0 }
                    ].map((s) => (
                      <div key={s.label} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 20, fontWeight: 800 }}>{s.value}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="creator-list__actions">
                    <button onClick={() => handleToggle(auto._id)} title={auto.isActive ? 'Pause' : 'Activate'} className={`creator-list__action ${auto.isActive ? 'creator-list__action--active' : ''}`}>
                      {auto.isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                    </button>
                    <Link href={`/creator/automations/${auto._id}/edit`}>
                      <button title="Edit" className="creator-list__action"><Edit size={16} /></button>
                    </Link>
                    <button onClick={() => handleDelete(auto._id)} title="Delete" className="creator-list__action creator-list__action--danger"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      </>
      )}
    </div>
  );
}
