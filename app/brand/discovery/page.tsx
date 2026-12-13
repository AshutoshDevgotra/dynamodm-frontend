'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, Star, Users, Activity, ChevronRight, Bookmark, BookmarkCheck, ShieldCheck, MessageCircle, Send, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SendOfferModal, RealTimeChatDrawer, HiringCreatorTarget } from '../components/BrandHiringModals';

interface Creator {
  _id: string;
  name: string;
  username?: string;
  igUsername?: string;
  followersCount: number;
  profile: {
    avatar?: string;
    bio?: string;
    niche?: string;
    geography?: string;
    audienceDemographics?: {
      topAgeRanges: { age: string; percentage: number }[];
      topGenders: { gender: string; percentage: number }[];
    };
  };
}

interface OrangeListEntry {
  _id?: string;
  creatorId: string;
  oraCreatorId?: string;
  name: string;
  username: string;
  avatar?: string;
  niche?: string;
  city?: string;
  followersCount: number;
  engagementRate?: number;
  aadhaarVerified: boolean;
  pricing?: {
    confirmed_reel_price_inr?: number;
    recommended_reel_price_inr?: number;
    story_price_inr?: number;
    onsite_price_inr?: number;
  };
}

export default function DiscoveryPage() {
  const router = useRouter();
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [niche, setNiche] = useState('');
  const [minFollowers, setMinFollowers] = useState('');
  
  // Advanced filters state
  const [searchMode, setSearchMode] = useState<'standard' | 'ai'>('ai');
  const [aiQuery, setAiQuery] = useState('');
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [targetAge, setTargetAge] = useState('');
  const [targetGender, setTargetGender] = useState('');

  // Orange List & Hiring state
  const [orangeList, setOrangeList] = useState<OrangeListEntry[]>([]);
  const [showOrangeList, setShowOrangeList] = useState(false);
  const [profileCreator, setProfileCreator] = useState<Creator | null>(null);
  const [offerTarget, setOfferTarget] = useState<HiringCreatorTarget | null>(null);
  const [chatTarget, setChatTarget] = useState<HiringCreatorTarget | null>(null);

  const fetchOrangeList = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/discovery/orange-list', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setOrangeList(data.data.items || []);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    fetchOrangeList();
  }, [fetchOrangeList]);

  const isInOrangeList = (creatorId: string) =>
    orangeList.some((item) => item.creatorId === creatorId);

  const toggleOrangeList = async (creator: Creator) => {
    const token = localStorage.getItem('token');
    const handle = creator.username || creator.igUsername || creator.name.toLowerCase().replace(/\s+/g, '');
    if (isInOrangeList(creator._id)) {
      setOrangeList((prev) => prev.filter((item) => item.creatorId !== creator._id));
      await fetch(`/api/discovery/orange-list/${encodeURIComponent(creator._id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } else {
      const res = await fetch('/api/discovery/orange-list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          creatorId: creator._id,
          name: creator.name,
          username: handle,
          avatar: creator.profile?.avatar,
          niche: creator.profile?.niche,
          city: creator.profile?.geography || 'Mumbai',
          followersCount: creator.followersCount || 0,
        }),
      });
      const data = await res.json();
      if (data.success && data.data?.item) {
        setOrangeList((prev) => [data.data.item, ...prev.filter((i) => i.creatorId !== creator._id)]);
      }
    }
  };

  const fetchCreators = async () => {
    setLoading(true);
    setAiRecommendation(null);
    try {
      const token = localStorage.getItem('token');
      
      if (searchMode === 'ai' && aiQuery) {
        const res = await fetch('/api/discovery/ai-match', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ query: aiQuery })
        });
        const data = await res.json();
        if (data.success) {
          setCreators(data.data.creators);
          setAiRecommendation(data.data.recommendation);
        }
      } else {
        const params = new URLSearchParams();
        if (query) params.append('query', query);
        if (niche) params.append('niche', niche);
        if (minFollowers) params.append('minFollowers', minFollowers);
        if (targetAge) { params.append('targetAge', targetAge); params.append('minAgePercentage', '30'); }
        if (targetGender) params.append('targetGender', targetGender);

        const res = await fetch(`/api/discovery/creators?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setCreators(data.data.creators);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchMode === 'standard') {
      const delay = setTimeout(() => fetchCreators(), 500);
      return () => clearTimeout(delay);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, niche, minFollowers, targetAge, targetGender, searchMode]);

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-3">
            Creator discovery
            <span className="bg-orange-50 text-[var(--brand-from)] text-xs px-2 py-1 rounded-md border border-orange-100">Gemini powered</span>
          </h1>
          <p className="text-zinc-500 mt-2">Find the perfect creators for your next campaign using AI or demographic filters.</p>
        </div>
        
        {/* Toggle Mode + Orange List Button */}
        <div className="flex flex-wrap items-center gap-3 self-start md:self-end">
          <button
            type="button"
            onClick={() => { fetchOrangeList(); setShowOrangeList(true); }}
            className="inline-flex items-center gap-2 rounded-xl border border-orange-500/30 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-[#FF5A1F] transition hover:bg-orange-100"
          >
            <BookmarkCheck size={16} />
            Orange List ({orangeList.length})
          </button>

          <div className="bg-white border border-black/6 p-1 rounded-xl flex">
            <button 
              onClick={() => setSearchMode('ai')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${searchMode === 'ai' ? 'bg-zinc-100 text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              <Star size={16} className={searchMode === 'ai' ? 'text-[var(--brand-from)]' : ''} /> AI Matchmaker
            </button>
            <button 
              onClick={() => setSearchMode('standard')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${searchMode === 'standard' ? 'bg-zinc-100 text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              <Filter size={16} /> Advanced Filters
            </button>
          </div>
        </div>
      </div>

      {searchMode === 'ai' ? (
        <div className="mb-8">
          <div className="bg-orange-50 border border-orange-100 rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-20">
              <Star size={120} className="text-orange-200" />
            </div>
            <div className="relative z-10 max-w-3xl">
              <h2 className="text-2xl font-semibold mb-2 flex items-center gap-2">
                Ask Gemini <Star size={20} className="text-[var(--brand-from)]" />
              </h2>
              <p className="text-zinc-600 mb-6">Describe your campaign, audience, and niche. We will match creators that fit.</p>
              
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="e.g., 'Looking for female fitness influencers with a Gen Z audience in Mumbai...'"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchCreators()}
                  className="flex-1 bg-white border border-black/10 rounded-xl py-4 px-5 focus:outline-none focus:border-[var(--brand-from)] transition-all placeholder:text-zinc-400"
                />
                <button 
                  onClick={fetchCreators}
                  disabled={loading || !aiQuery}
                  className="btn-primary !rounded-xl !px-8 disabled:opacity-50"
                >
                  {loading ? 'Searching...' : 'Match'}
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {aiRecommendation && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 bg-white border border-black/6 rounded-2xl p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center shrink-0 mt-1">
                    <Star size={20} className="text-[var(--brand-from)]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Gemini&apos;s recommendation</h3>
                    <p className="text-zinc-600 whitespace-pre-wrap leading-relaxed">{aiRecommendation}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div className="mb-8">
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
              <input
                type="text"
                placeholder="Search by name, username, or keywords in bio..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-white border border-black/8 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-[var(--brand-from)] transition-colors"
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`px-5 py-3 rounded-xl border flex items-center gap-2 transition-colors font-medium ${showFilters ? 'bg-[var(--brand-from)] border-[var(--brand-from)] text-white' : 'bg-white border-black/8 text-zinc-700 hover:text-zinc-900'}`}
            >
              <Filter size={18} />
              Filters
            </button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-8"
              >
                <div className="bg-white border border-black/6 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Niche / Category</label>
                    <select 
                      value={niche} onChange={(e) => setNiche(e.target.value)}
                      className="w-full bg-zinc-50 border border-black/8 rounded-lg p-2.5 focus:outline-none focus:border-[var(--brand-from)]"
                    >
                      <option value="">Any Niche</option>
                      <option value="Fashion">Fashion & Beauty</option>
                      <option value="Tech">Tech & Gadgets</option>
                      <option value="Fitness">Fitness & Health</option>
                      <option value="Finance">Finance & Crypto</option>
                      <option value="Lifestyle">Lifestyle</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Min. Followers</label>
                    <select 
                      value={minFollowers} onChange={(e) => setMinFollowers(e.target.value)}
                      className="w-full bg-zinc-50 border border-black/8 rounded-lg p-2.5 focus:outline-none focus:border-[var(--brand-from)]"
                    >
                      <option value="">Any Size</option>
                      <option value="10000">10k+ (Micro)</option>
                      <option value="50000">50k+ (Mid-tier)</option>
                      <option value="250000">250k+ (Macro)</option>
                      <option value="1000000">1M+ (Mega)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Target Audience Age</label>
                    <select 
                      value={targetAge} onChange={(e) => setTargetAge(e.target.value)}
                      className="w-full bg-zinc-50 border border-black/8 rounded-lg p-2.5 focus:outline-none focus:border-[var(--brand-from)]"
                    >
                      <option value="">Any Age</option>
                      <option value="18-24">18 - 24 (Gen Z)</option>
                      <option value="25-34">25 - 34 (Millennials)</option>
                      <option value="35-44">35 - 44</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Majority Audience Gender</label>
                    <select 
                      value={targetGender} onChange={(e) => setTargetGender(e.target.value)}
                      className="w-full bg-zinc-50 border border-black/8 rounded-lg p-2.5 focus:outline-none focus:border-[var(--brand-from)]"
                    >
                      <option value="">Any Gender</option>
                      <option value="Female">Female ({'>'}50%)</option>
                      <option value="Male">Male ({'>'}50%)</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-4 flex justify-end">
                    <button 
                      onClick={() => { setNiche(''); setMinFollowers(''); setTargetAge(''); setTargetGender(''); }}
                      className="text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
                    >
                      Clear all filters
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white border border-black/6 rounded-2xl h-[280px] animate-pulse"></div>
          ))}
        </div>
      ) : creators.length === 0 ? (
        <div className="text-center py-20 bg-white border border-black/6 rounded-2xl">
          <Search size={48} className="mx-auto text-zinc-300 mb-4" />
          <h3 className="text-xl font-semibold mb-2">No creators found</h3>
          <p className="text-zinc-500">Try adjusting your filters or search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {creators.map((creator) => (
            <div key={creator._id} className="bg-white border border-black/6 rounded-2xl overflow-hidden hover:border-black/12 transition-all group">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-orange-600 to-amber-300 p-1">
                      <div className="w-full h-full bg-white rounded-full flex items-center justify-center font-bold text-xl overflow-hidden">
                        {creator.profile?.avatar ? (
                          <img src={creator.profile.avatar} alt={creator.name} className="w-full h-full object-cover" />
                        ) : creator.name[0]?.toUpperCase()}
                      </div>
                    </div>
                      <div>
                        <h3 className="text-lg font-semibold truncate max-w-[140px]">{creator.name}</h3>
                        <p className="text-sm text-[var(--brand-from)]">@{creator.username || creator.igUsername || 'creator'}</p>
                        {creator.profile?.niche && (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-zinc-100 text-zinc-600 text-xs rounded-md">
                            {creator.profile.niche}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleOrangeList(creator)}
                      title={isInOrangeList(creator._id) ? 'Remove from Orange List' : 'Add to Orange List'}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        isInOrangeList(creator._id)
                          ? 'bg-[#FF5A1F] text-white shadow-sm'
                          : 'border border-orange-500/25 bg-orange-50 text-[#FF5A1F] hover:bg-orange-100'
                      }`}
                    >
                      {isInOrangeList(creator._id) ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                      {isInOrangeList(creator._id) ? 'In Orange List' : 'Add to Orange List'}
                    </button>
                  </div>

                  <p className="text-zinc-500 text-sm line-clamp-2 mb-6 h-10">
                    {creator.profile?.bio || 'No bio provided.'}
                  </p>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-zinc-50 rounded-xl p-3">
                      <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
                        <Users size={14} /> Followers
                      </div>
                      <div className="font-semibold">{creator.followersCount?.toLocaleString() || '0'}</div>
                    </div>
                    <div className="bg-zinc-50 rounded-xl p-3">
                      <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
                        <Activity size={14} /> Top audience
                      </div>
                      <div className="font-semibold text-sm truncate">
                        {creator.profile?.audienceDemographics?.topAgeRanges?.[0]?.age || '18-24'} 
                        {' '}·{' '} 
                        {creator.profile?.audienceDemographics?.topGenders?.[0]?.gender || 'Female'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setProfileCreator(creator)}
                    className="w-full py-2.5 bg-[var(--brand-from)] text-white font-semibold rounded-xl hover:bg-[var(--brand-to)] transition-colors flex items-center justify-center gap-2"
                  >
                    View Profile <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      {/* Creator Profile Modal */}
      {profileCreator && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={() => setProfileCreator(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-orange-100 text-xl font-bold text-[#FF5A1F]">
                  {profileCreator.profile?.avatar ? (
                    <img src={profileCreator.profile.avatar} alt={profileCreator.name} className="h-full w-full object-cover" />
                  ) : profileCreator.name[0]?.toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold">{profileCreator.name}</h3>
                  <p className="text-sm text-[#FF5A1F]">@{profileCreator.username || profileCreator.igUsername || 'creator'}</p>
                </div>
              </div>
              <button onClick={() => setProfileCreator(null)} className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100"><X size={18} /></button>
            </div>
            <p className="mt-4 text-sm text-neutral-600">{profileCreator.profile?.bio || 'No bio provided.'}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-neutral-50 p-3"><span className="text-xs text-neutral-400 block">Followers</span><strong>{profileCreator.followersCount?.toLocaleString() || '0'}</strong></div>
              <div className="rounded-xl bg-neutral-50 p-3"><span className="text-xs text-neutral-400 block">City / Niche</span><strong>{profileCreator.profile?.geography || 'India'} · {profileCreator.profile?.niche || 'Creator'}</strong></div>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => toggleOrangeList(profileCreator)}
                className="btn-secondary"
              >
                {isInOrangeList(profileCreator._id) ? 'Remove from Orange List' : 'Add to Orange List'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const handle = profileCreator.username || profileCreator.igUsername || 'creator';
                  setOfferTarget({ creatorId: profileCreator._id, name: profileCreator.name, username: handle, avatar: profileCreator.profile?.avatar, aadhaarVerified: true });
                  setProfileCreator(null);
                }}
                className="btn-primary"
              >
                <Send size={15} /> Send Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Orange List Workspace Drawer */}
      {showOrangeList && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/40 backdrop-blur-xs" onClick={() => setShowOrangeList(false)}>
          <div onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
              <div>
                <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
                  <Sparkles size={18} className="text-[#FF5A1F]" /> Orange List ({orangeList.length})
                </h2>
                <p className="text-xs text-neutral-500">Shortlisted creators with live Ora commercial rates &amp; Aadhaar e-KYC status.</p>
              </div>
              <button onClick={() => setShowOrangeList(false)} className="rounded-full p-2 text-neutral-400 hover:bg-neutral-100"><X size={18} /></button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto bg-[#FBF8F4] p-6">
              {orangeList.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
                  No creators in your Orange List yet. Tap <strong>Add to Orange List</strong> on any creator card to shortlist them and view live commercial rates.
                </div>
              ) : (
                orangeList.map((item) => (
                  <div key={item.creatorId} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-orange-100 font-bold text-[#FF5A1F]">
                          {item.avatar ? <img src={item.avatar} alt={item.name} className="h-full w-full object-cover" /> : item.name[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-neutral-900">{item.name}</h3>
                            {item.aadhaarVerified && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                                <ShieldCheck size={12} /> Aadhaar e-KYC Verified
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-500">
                            @{item.username} · {item.followersCount.toLocaleString()} followers · {item.engagementRate || 4.2}% ER · {item.city || 'Mumbai'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const token = localStorage.getItem('token');
                          setOrangeList((prev) => prev.filter((x) => x.creatorId !== item.creatorId));
                          await fetch(`/api/discovery/orange-list/${encodeURIComponent(item.creatorId)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                        }}
                        className="text-xs font-semibold text-neutral-400 hover:text-red-600"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="rounded-xl bg-orange-50/70 border border-orange-200/60 p-2.5">
                        <div className="text-[10px] font-semibold text-neutral-500">Confirmed Reel</div>
                        <div className="text-sm font-bold text-[#FF5A1F]">₹{(item.pricing?.confirmed_reel_price_inr || 0).toLocaleString('en-IN')}</div>
                      </div>
                      <div className="rounded-xl bg-neutral-50 border border-neutral-200/70 p-2.5">
                        <div className="text-[10px] font-semibold text-neutral-500">Recommended Reel</div>
                        <div className="text-sm font-bold text-neutral-800">₹{(item.pricing?.recommended_reel_price_inr || 0).toLocaleString('en-IN')}</div>
                      </div>
                      <div className="rounded-xl bg-neutral-50 border border-neutral-200/70 p-2.5">
                        <div className="text-[10px] font-semibold text-neutral-500">Story Rate</div>
                        <div className="text-sm font-bold text-neutral-800">₹{(item.pricing?.story_price_inr || 0).toLocaleString('en-IN')}</div>
                      </div>
                      <div className="rounded-xl bg-neutral-50 border border-neutral-200/70 p-2.5">
                        <div className="text-[10px] font-semibold text-neutral-500">On-Site Visit</div>
                        <div className="text-sm font-bold text-neutral-800">₹{(item.pricing?.onsite_price_inr || 0).toLocaleString('en-IN')}</div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setOfferTarget({
                          creatorId: item.creatorId,
                          oraCreatorId: item.oraCreatorId,
                          name: item.name,
                          username: item.username,
                          avatar: item.avatar,
                          aadhaarVerified: item.aadhaarVerified,
                          suggestedPayoutInr: item.pricing?.confirmed_reel_price_inr || item.pricing?.recommended_reel_price_inr,
                        })}
                        className="btn-primary !py-2 !px-4 text-xs"
                      >
                        <Send size={13} /> Send Offer
                      </button>
                      <button
                        type="button"
                        onClick={() => setChatTarget({
                          creatorId: item.creatorId,
                          oraCreatorId: item.oraCreatorId,
                          name: item.name,
                          username: item.username,
                          avatar: item.avatar,
                          aadhaarVerified: item.aadhaarVerified,
                        })}
                        className="btn-secondary !py-2 !px-4 text-xs"
                      >
                        <MessageCircle size={13} /> Chat in Real Time
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-neutral-200 bg-white px-6 py-4">
              <div className="text-xs text-neutral-500">
                {orangeList.length >= 2 ? 'Ready to launch a multi-creator campaign!' : 'Shortlist 2+ creators to compare rates.'}
              </div>
              <button
                type="button"
                onClick={() => { setShowOrangeList(false); router.push('/brand/campaigns'); }}
                className="btn-primary text-xs"
              >
                Create Campaign with Shortlist
              </button>
            </div>
          </div>
        </div>
      )}

      <SendOfferModal
        target={offerTarget}
        onClose={() => setOfferTarget(null)}
        onSuccess={() => alert('Offer sent directly to the creator on Ora!')}
      />
      <RealTimeChatDrawer
        target={chatTarget}
        onClose={() => setChatTarget(null)}
      />
    </div>
  );
}
