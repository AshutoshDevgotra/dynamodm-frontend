'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ExternalLink,
  FileText,
  IndianRupee,
  Lock,
  Megaphone,
  MessageCircle,
  PlayCircle,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  X,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  HiringCreatorTarget,
  RealTimeChatDrawer,
  SendOfferModal,
} from '../components/BrandHiringModals';

interface ExecutionItem {
  _id?: string;
  creatorId: string;
  oraCreatorId?: string;
  creatorName: string;
  creatorUsername: string;
  creatorAvatar?: string;
  aadhaarVerified: boolean;
  offerId?: string;
  chatRoomId?: string;
  deliverableType: string;
  payoutInr: number;
  campaignBrief?: string;
  contentBrief?: string;
  legalAgreementText?: string;
  agreementSignedAt?: string;
  draftVideoUrl?: string;
  aiVideoQa?: {
    score: number;
    briefCompliant: boolean;
    hookVerified: boolean;
    deliverableVerified: boolean;
    summary: string;
  };
  liveUrl?: string;
  status: 'offer_sent' | 'brief_sent' | 'draft_uploaded' | 'approved_live' | 'rejected';
  approvedAt?: string;
  escrowReleasedAt?: string;
}

interface Campaign {
  _id: string;
  oraGigId?: string;
  title: string;
  brandName?: string;
  industryCategory?: string;
  collabType: 'paid' | 'barter' | 'barter_plus_paid' | 'onsite_store_visit' | 'product_shoot';
  description: string;
  budget: number;
  shootCity?: string;
  isRemote?: boolean;
  campaignImageUrl?: string;
  barterProductName?: string;
  barterRetailValueInr?: number;
  cashPayoutInr?: number;
  paidAdRightsEnabled?: boolean;
  paidAdRightsDays?: number;
  requireAadhaarKyc?: boolean;
  legalAgreementRequired?: boolean;
  deliverablesSummary?: string;
  status: string;
  escrow?: {
    isEnterprise: boolean;
    minBudgetInr: number;
    quotedTotalInr: number;
    platformFeeInr: number;
    gstInr: number;
    fundedInr: number;
    releasedInr: number;
    status: string;
  };
  proposals?: any[];
  executionItems?: ExecutionItem[];
}

interface Application {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorUsername: string;
  aadhaarVerified: boolean;
  pitchedCommercials: string;
  proposedRate?: number;
  message?: string;
  status: string;
}

interface Quote {
  creatorBudgetInr: number;
  creatorCutPct: number;
  platformFeePct: number;
  platformFeeInr: number;
  gstPct: number;
  gstInr: number;
  totalPayableInr: number;
}

const COLLAB_LABELS: Record<string, string> = {
  paid: 'Paid Collab',
  barter: 'Barter Collab',
  barter_plus_paid: 'Barter + Paid',
  onsite_store_visit: 'On-Site Store Visit',
  product_shoot: 'Product Shoot',
};

export default function BrandCampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  // Create form state
  const [title, setTitle] = useState('');
  const [brandName, setBrandName] = useState('');
  const [industryCategory, setIndustryCategory] = useState('Beauty & Skincare');
  const [collabType, setCollabType] = useState<Campaign['collabType']>('paid');
  const [description, setDescription] = useState('');
  const [deliverablesSummary, setDeliverablesSummary] = useState('1x Instagram Reel + 2 Stories');
  const [shootCity, setShootCity] = useState('Mumbai');
  const [isRemote, setIsRemote] = useState(true);
  const [campaignImageUrl, setCampaignImageUrl] = useState('');
  const [barterProductName, setBarterProductName] = useState('');
  const [barterRetailValueInr, setBarterRetailValueInr] = useState('');
  const [cashPayoutInr, setCashPayoutInr] = useState('15000');
  const [paidAdRightsEnabled, setPaidAdRightsEnabled] = useState(false);
  const [paidAdRightsDays, setPaidAdRightsDays] = useState<30 | 90 | 180 | 365>(90);
  const [requireAadhaarKyc, setRequireAadhaarKyc] = useState(true);
  const [legalAgreementRequired, setLegalAgreementRequired] = useState(true);
  const [isEnterprise, setIsEnterprise] = useState(false);
  const [enterpriseBudget, setEnterpriseBudget] = useState('500000');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Manage drawer state
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [manageTab, setManageTab] = useState<'applications' | 'execution' | 'escrow'>('applications');
  const [applications, setApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [offerTarget, setOfferTarget] = useState<HiringCreatorTarget | null>(null);
  const [chatTarget, setChatTarget] = useState<HiringCreatorTarget | null>(null);
  const [chatRoomId, setChatRoomId] = useState<string | null>(null);

  // Execution brief/draft inputs
  const [briefDrafts, setBriefDrafts] = useState<Record<string, { campaignBrief: string; contentBrief: string }>>({});
  const [videoDraftUrls, setVideoDraftUrls] = useState<Record<string, string>>({});

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/brand-campaigns', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        const list = data.data.campaigns || [];
        setCampaigns(list);
        if (selectedCampaign) {
          const updated = list.find((c: Campaign) => c._id === selectedCampaign._id);
          if (updated) setSelectedCampaign(updated);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [selectedCampaign?._id]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  useEffect(() => {
    if (!showCreate) return;
    const budgetVal = isEnterprise ? Number(enterpriseBudget) || 0 : Number(cashPayoutInr) || 0;
    if (budgetVal <= 0) {
      setQuote(null);
      return;
    }
    const timer = setTimeout(async () => {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/brand-campaigns/hiring/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ creatorBudgetInr: budgetVal, collabType }),
      });
      const data = await res.json();
      if (data.success) setQuote(data.data.quote);
    }, 300);
    return () => clearTimeout(timer);
  }, [cashPayoutInr, collabType, enterpriseBudget, isEnterprise, showCreate]);

  const openManage = async (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setManageTab('applications');
    setAppsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/brand-campaigns/${campaign._id}/applications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setApplications(data.data.applications || []);
    } finally {
      setAppsLoading(false);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    const effectiveBudget = isEnterprise
      ? Number(enterpriseBudget) || 0
      : Number(cashPayoutInr) || Number(barterRetailValueInr) || 0;

    if (isEnterprise && effectiveBudget < 500000) {
      setCreateError('Enterprise Advance Escrow campaigns require a minimum budget of ₹5,00,000 (₹5 Lakh).');
      return;
    }

    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/brand-campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title,
          brandName,
          industryCategory,
          collabType,
          description,
          deliverablesSummary,
          shootCity,
          isRemote,
          campaignImageUrl,
          barterProductName,
          barterRetailValueInr: Number(barterRetailValueInr) || 0,
          cashPayoutInr: Number(cashPayoutInr) || 0,
          paidAdRightsEnabled,
          paidAdRightsDays: paidAdRightsEnabled ? paidAdRightsDays : undefined,
          requireAadhaarKyc,
          legalAgreementRequired,
          isEnterprise,
          budget: effectiveBudget,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to publish campaign.');
      setShowCreate(false);
      setTitle('');
      setDescription('');
      await fetchCampaigns();
      if (data.data?.campaign) openManage(data.data.campaign);
    } catch (err: any) {
      setCreateError(err?.message || 'Unable to create campaign.');
    } finally {
      setCreating(false);
    }
  };

  const handleFundEscrow = async (campaign: Campaign) => {
    const token = localStorage.getItem('token');
    const budget = Math.max(500000, campaign.budget || 500000);
    const res = await fetch(`/api/brand-campaigns/${campaign._id}/escrow/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ creatorBudgetInr: budget }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      alert(data.message || 'Could not create escrow order.');
      return;
    }
    const { order } = data.data;
    if (order?.simulated || !(window as any).Razorpay || !data.data.razorpayKeyId) {
      // Complete verification in sandbox/simulated mode
      await fetch(`/api/brand-campaigns/${campaign._id}/escrow/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ razorpay_order_id: order.id, razorpay_payment_id: `pay_sim_${Date.now()}` }),
      });
      await fetchCampaigns();
      alert('Advance Escrow funded! Brands only pay for creator deliverables that pass review and go live.');
      return;
    }

    const rzp = new (window as any).Razorpay({
      key: data.data.razorpayKeyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.id,
      name: 'Orange Discovery Escrow',
      description: `Advance Escrow — ${campaign.title}`,
      handler: async (resp: any) => {
        await fetch(`/api/brand-campaigns/${campaign._id}/escrow/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(resp),
        });
        await fetchCampaigns();
      },
    });
    rzp.open();
  };

  const totalEscrowFunded = campaigns.reduce((sum, c) => sum + (c.escrow?.fundedInr || 0), 0);
  const totalLiveApproved = campaigns.reduce(
    (sum, c) => sum + (c.executionItems?.filter((i) => i.status === 'approved_live').length || 0),
    0
  );

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Campaigns &amp; Ora Collaborations</h1>
          <p className="text-zinc-500 mt-1">
            Publish paid, barter &amp; enterprise escrow campaigns directly to the Ora Creator mobile app.
          </p>
        </div>
        <button type="button" onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={18} />
          Create Campaign / Collab
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white border border-black/6 rounded-2xl p-6">
          <div className="flex items-center gap-3 text-zinc-500 mb-2">
            <Megaphone size={18} className="text-[var(--brand-from)]" />
            <h3 className="font-medium text-sm">Active Campaigns</h3>
          </div>
          <p className="text-3xl font-bold">{campaigns.filter((c) => c.status === 'ACTIVE').length}</p>
        </div>
        <div className="bg-white border border-black/6 rounded-2xl p-6">
          <div className="flex items-center gap-3 text-zinc-500 mb-2">
            <Users size={18} className="text-emerald-600" />
            <h3 className="font-medium text-sm">Creator Execution</h3>
          </div>
          <p className="text-3xl font-bold">
            {campaigns.reduce((s, c) => s + (c.executionItems?.length || 0), 0)}
          </p>
        </div>
        <div className="bg-white border border-black/6 rounded-2xl p-6">
          <div className="flex items-center gap-3 text-zinc-500 mb-2">
            <Lock size={18} className="text-[var(--brand-from)]" />
            <h3 className="font-medium text-sm">Escrow Protected</h3>
          </div>
          <p className="text-3xl font-bold">₹{totalEscrowFunded.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white border border-black/6 rounded-2xl p-6">
          <div className="flex items-center gap-3 text-zinc-500 mb-2">
            <Activity size={18} className="text-emerald-600" />
            <h3 className="font-medium text-sm">Approved &amp; Live</h3>
          </div>
          <p className="text-3xl font-bold">{totalLiveApproved}</p>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="bg-white border border-black/6 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-black/6 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Your Campaigns</h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-zinc-500">Loading campaigns...</div>
        ) : campaigns.length === 0 ? (
          <div className="p-12 text-center">
            <Megaphone size={36} className="mx-auto mb-3 text-zinc-300" />
            <h3 className="font-semibold text-zinc-800">No campaigns published yet</h3>
            <p className="mt-1 text-sm text-zinc-500">
              Launch a Paid, Barter, or ₹5,00,000+ Enterprise Escrow campaign to start receiving creator applications from Ora.
            </p>
            <button type="button" onClick={() => setShowCreate(true)} className="btn-primary mt-5">
              <Plus size={16} /> Create Your First Campaign
            </button>
          </div>
        ) : (
          <div className="divide-y divide-black/6">
            {campaigns.map((campaign) => (
              <motion.div
                key={campaign._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between hover:bg-zinc-50 transition-colors gap-4"
              >
                <div className="flex items-start gap-4">
                  {campaign.campaignImageUrl ? (
                    <img
                      src={campaign.campaignImageUrl}
                      alt={campaign.title}
                      className="h-16 w-16 rounded-xl object-cover border border-neutral-200 shrink-0"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FF5A1F]">
                      <Megaphone size={22} />
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{campaign.title}</h3>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#FF5A1F] border border-orange-200">
                        {COLLAB_LABELS[campaign.collabType] || campaign.collabType}
                      </span>
                      {campaign.escrow?.isEnterprise && (
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Enterprise Escrow
                        </span>
                      )}
                      {campaign.oraGigId && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                          Synced to Ora
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-zinc-500">
                      {campaign.deliverablesSummary || '1x Reel'} · {campaign.isRemote ? 'Remote' : campaign.shootCity || 'On-Site'}
                      {campaign.paidAdRightsEnabled ? ` · ${campaign.paidAdRightsDays || 90}d Ad Rights` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 items-center">
                  <div className="text-left md:text-right">
                    <p className="text-zinc-400 text-xs mb-0.5">Budget / Payout</p>
                    <p className="font-bold">₹{(campaign.budget || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-zinc-400 text-xs mb-0.5">Active Creators</p>
                    <p className="font-bold">{campaign.executionItems?.length || 0}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openManage(campaign)}
                    className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-2"
                  >
                    Manage <ExternalLink size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create Campaign / Collab Modal */}
      {showCreate && (
        <div
          onClick={() => setShowCreate(false)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-2xl"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-neutral-900">Create Campaign / Collaboration</h2>
                <p className="text-xs text-neutral-500 mt-1">
                  Publishes live to the <strong>Brand Campaigns</strong> tab of the Ora Creator mobile app.
                </p>
              </div>
              <button onClick={() => setShowCreate(false)} className="rounded-full p-2 text-neutral-400 hover:bg-neutral-100">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Campaign Title *</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Summer Glow Serum Launch"
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Brand Name</label>
                  <input
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Your brand name"
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Collaboration Type</label>
                  <select
                    value={collabType}
                    onChange={(e) => setCollabType(e.target.value as Campaign['collabType'])}
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
                  >
                    <option value="paid">Paid Collab</option>
                    <option value="barter">Barter Collab</option>
                    <option value="barter_plus_paid">Barter + Paid</option>
                    <option value="onsite_store_visit">On-Site Store Visit</option>
                    <option value="product_shoot">Product Shoot</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Industry Category</label>
                  <input
                    value={industryCategory}
                    onChange={(e) => setIndustryCategory(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Campaign Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the campaign goal, creator vibe, and key messaging..."
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Deliverables Summary</label>
                  <input
                    value={deliverablesSummary}
                    onChange={(e) => setDeliverablesSummary(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Shoot City</label>
                  <input
                    value={shootCity}
                    onChange={(e) => setShootCity(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Campaign Cover Image URL</label>
                  <input
                    value={campaignImageUrl}
                    onChange={(e) => setCampaignImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
                  />
                </div>
              </div>

              {(collabType === 'barter' || collabType === 'barter_plus_paid') && (
                <div className="grid sm:grid-cols-2 gap-4 rounded-2xl bg-orange-50/70 border border-orange-200/70 p-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Barter Product Name</label>
                    <input
                      value={barterProductName}
                      onChange={(e) => setBarterProductName(e.target.value)}
                      placeholder="e.g. Complete Skincare Gift Box"
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Retail Value (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={barterRetailValueInr}
                      onChange={(e) => setBarterRetailValueInr(e.target.value)}
                      placeholder="3500"
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Cash Payout per Creator (₹ INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={cashPayoutInr}
                    onChange={(e) => setCashPayoutInr(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="flex flex-col justify-end gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
                    <input type="checkbox" checked={isRemote} onChange={(e) => setIsRemote(e.target.checked)} />
                    Remote Collaboration (creators shoot from home)
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
                    <input type="checkbox" checked={paidAdRightsEnabled} onChange={(e) => setPaidAdRightsEnabled(e.target.checked)} />
                    Include Paid Ad / Whitelisting Rights
                  </label>
                  {paidAdRightsEnabled && (
                    <select
                      value={paidAdRightsDays}
                      onChange={(e) => setPaidAdRightsDays(Number(e.target.value) as 30 | 90 | 180 | 365)}
                      className="rounded-xl border border-neutral-200 px-3 py-1.5 text-xs"
                    >
                      <option value={30}>30 Days Whitelisting</option>
                      <option value={90}>90 Days Whitelisting</option>
                      <option value={180}>180 Days Whitelisting</option>
                      <option value={365}>365 Days Whitelisting</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Aadhaar + Legal enforcement */}
              <div className="flex flex-wrap gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs font-semibold text-emerald-800">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={requireAadhaarKyc} onChange={(e) => setRequireAadhaarKyc(e.target.checked)} />
                  Enforce Aadhaar e-KYC Verification
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={legalAgreementRequired} onChange={(e) => setLegalAgreementRequired(e.target.checked)} />
                  Require Binding Legal Campaign Agreement
                </label>
              </div>

              {/* Enterprise Escrow (₹5,00,000+) */}
              <div className="rounded-2xl border border-orange-500/25 bg-gradient-to-br from-orange-50/80 to-white p-4">
                <label className="flex items-center gap-2 text-sm font-bold text-neutral-900 cursor-pointer">
                  <input type="checkbox" checked={isEnterprise} onChange={(e) => setIsEnterprise(e.target.checked)} />
                  <Lock size={15} className="text-[#FF5A1F]" />
                  Managed / Enterprise Advance Escrow (₹5,00,000+ Minimum)
                </label>
                <p className="mt-1 text-xs text-neutral-600">
                  <strong>Pay Only for Live Content:</strong> Unspent or rejected deliverable funds stay protected in your campaign escrow wallet.
                </p>

                {isEnterprise && (
                  <div className="mt-3 grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-700">Campaign Escrow Budget (₹5,00,000+)</label>
                      <input
                        type="number"
                        min={500000}
                        value={enterpriseBudget}
                        onChange={(e) => setEnterpriseBudget(e.target.value)}
                        className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm font-bold"
                      />
                    </div>
                    {quote && (
                      <div className="rounded-xl border border-neutral-200 bg-white p-3 text-xs space-y-1">
                        <div className="flex justify-between"><span>Creator Budget (0% Cut):</span><strong>₹{quote.creatorBudgetInr.toLocaleString('en-IN')}</strong></div>
                        <div className="flex justify-between"><span>Platform Fee ({quote.platformFeePct}%):</span><span>₹{quote.platformFeeInr.toLocaleString('en-IN')}</span></div>
                        <div className="flex justify-between"><span>GST ({quote.gstPct}%):</span><span>₹{quote.gstInr.toLocaleString('en-IN')}</span></div>
                        <div className="flex justify-between border-t pt-1 font-bold text-[#FF5A1F]"><span>Total Escrow Quote:</span><span>₹{quote.totalPayableInr.toLocaleString('en-IN')}</span></div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {createError && <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{createError}</div>}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={creating} className="btn-primary">
                  {creating ? 'Publishing to Ora...' : 'Publish Campaign to Ora'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Campaign Workspace Drawer */}
      {selectedCampaign && (
        <div
          onClick={() => setSelectedCampaign(null)}
          className="fixed inset-0 z-40 flex justify-end bg-black/45 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-neutral-200 px-6 py-4">
              <div>
                <h2 className="text-xl font-bold text-neutral-900">{selectedCampaign.title}</h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {COLLAB_LABELS[selectedCampaign.collabType]} · Budget ₹{(selectedCampaign.budget || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <button onClick={() => setSelectedCampaign(null)} className="rounded-full p-2 text-neutral-400 hover:bg-neutral-100">
                <X size={18} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-neutral-200 bg-neutral-50 px-6 py-2.5">
              {[
                { id: 'applications', label: 'Applications' },
                { id: 'execution', label: `Execution & AI Video QA (${selectedCampaign.executionItems?.length || 0})` },
                { id: 'escrow', label: 'Advance Escrow Wallet' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setManageTab(t.id as any)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    manageTab === t.id
                      ? 'bg-[#FF5A1F] text-white shadow-xs'
                      : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto bg-[#FBF8F4] p-6 space-y-4">
              {/* Tab 1: Applications */}
              {manageTab === 'applications' && (
                <>
                  {appsLoading ? (
                    <div className="py-12 text-center text-sm text-neutral-500">Fetching applications from Ora...</div>
                  ) : applications.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
                      No creator applications yet. Creators on the Ora mobile app can see this campaign live and pitch their commercials.
                    </div>
                  ) : (
                    applications.map((app) => (
                      <div key={app.id} className="rounded-2xl border border-neutral-200 bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold">{app.creatorName}</h3>
                              {app.aadhaarVerified && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                  <ShieldCheck size={12} /> Aadhaar Verified
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-neutral-500">@{app.creatorUsername} · Pitched: <strong>{app.pitchedCommercials}</strong></p>
                            {app.message && <p className="mt-2 text-xs text-neutral-600">{app.message}</p>}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                const token = localStorage.getItem('token');
                                await fetch(`/api/brand-campaigns/${selectedCampaign._id}/applications/${app.id}/shortlist`, {
                                  method: 'POST',
                                  headers: { Authorization: `Bearer ${token}` },
                                });
                                openManage(selectedCampaign);
                              }}
                              className="btn-secondary !py-1.5 !px-3 text-xs"
                            >
                              {app.status === 'SHORTLISTED' ? 'Shortlisted ✓' : 'Shortlist'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setOfferTarget({
                                campaignId: selectedCampaign._id,
                                creatorId: app.creatorId,
                                name: app.creatorName,
                                username: app.creatorUsername,
                                aadhaarVerified: app.aadhaarVerified,
                                suggestedPayoutInr: app.proposedRate || selectedCampaign.cashPayoutInr,
                              })}
                              className="btn-primary !py-1.5 !px-3 text-xs"
                            >
                              <Send size={12} /> Send Offer
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setChatRoomId(null);
                                setChatTarget({
                                  campaignId: selectedCampaign._id,
                                  creatorId: app.creatorId,
                                  name: app.creatorName,
                                  username: app.creatorUsername,
                                  aadhaarVerified: app.aadhaarVerified,
                                });
                              }}
                              className="btn-secondary !py-1.5 !px-3 text-xs"
                            >
                              <MessageCircle size={12} /> Chat
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}

              {/* Tab 2: Execution & AI Video QA */}
              {manageTab === 'execution' && (
                <>
                  {!selectedCampaign.executionItems?.length ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
                      Send an offer to any shortlisted creator or applicant to start the execution workflow (Brief → Agreement → Draft Video → AI QA → Go Live).
                    </div>
                  ) : (
                    selectedCampaign.executionItems.map((item) => {
                      const itemKey = String(item._id || item.creatorId);
                      const draftState = briefDrafts[itemKey] || {
                        campaignBrief: item.campaignBrief || '',
                        contentBrief: item.contentBrief || '',
                      };
                      const videoInput = videoDraftUrls[itemKey] ?? item.draftVideoUrl ?? '';
                      return (
                        <div key={itemKey} className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-bold">{item.creatorName}</h3>
                                <span className="text-xs text-[#FF5A1F] font-semibold">@{item.creatorUsername}</span>
                                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#FF5A1F] uppercase">
                                  {item.status.replace('_', ' ')}
                                </span>
                              </div>
                              <p className="text-xs text-neutral-500">
                                {item.deliverableType} · Payout: <strong>₹{item.payoutInr.toLocaleString('en-IN')}</strong>
                                {item.agreementSignedAt ? ' · Legal Agreement Signed ✓' : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setChatRoomId(item.chatRoomId || null);
                                setChatTarget({
                                  campaignId: selectedCampaign._id,
                                  creatorId: item.creatorId,
                                  name: item.creatorName,
                                  username: item.creatorUsername,
                                  aadhaarVerified: item.aadhaarVerified,
                                });
                              }}
                              className="btn-secondary !py-1.5 !px-3 text-xs"
                            >
                              <MessageCircle size={12} /> Open Chat
                            </button>
                          </div>

                          {/* 1. Brief & Legal Agreement */}
                          <div className="rounded-xl bg-neutral-50 p-3.5 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-700">
                              <FileText size={13} /> 1. Campaign Brief, Content Brief &amp; Legal Agreement
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2">
                              <input
                                placeholder="Campaign brief..."
                                value={draftState.campaignBrief}
                                onChange={(e) => setBriefDrafts((p) => ({ ...p, [itemKey]: { ...draftState, campaignBrief: e.target.value } }))}
                                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs"
                              />
                              <input
                                placeholder="Content brief / hook instructions..."
                                value={draftState.contentBrief}
                                onChange={(e) => setBriefDrafts((p) => ({ ...p, [itemKey]: { ...draftState, contentBrief: e.target.value } }))}
                                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                const token = localStorage.getItem('token');
                                await fetch(`/api/brand-campaigns/${selectedCampaign._id}/execution/${itemKey}/brief`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                  body: JSON.stringify(draftState),
                                });
                                fetchCampaigns();
                              }}
                              className="btn-secondary !py-1.5 !px-3 text-xs"
                            >
                              Send Brief &amp; Legal Agreement
                            </button>
                          </div>

                          {/* 2. Draft Video & AI Video Pre-Check */}
                          <div className="rounded-xl bg-neutral-50 p-3.5 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-700">
                              <Video size={13} /> 2. Draft Video &amp; AI Video Pre-Check QA
                            </div>
                            <div className="flex gap-2">
                              <input
                                placeholder="Creator draft video URL (from Ora app)..."
                                value={videoInput}
                                onChange={(e) => setVideoDraftUrls((p) => ({ ...p, [itemKey]: e.target.value }))}
                                className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!videoInput.trim()) return;
                                  const token = localStorage.getItem('token');
                                  await fetch(`/api/brand-campaigns/${selectedCampaign._id}/execution/${itemKey}/draft`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                    body: JSON.stringify({ draftVideoUrl: videoInput.trim() }),
                                  });
                                  fetchCampaigns();
                                }}
                                className="btn-secondary !py-1.5 !px-3 text-xs"
                              >
                                <Sparkles size={12} /> Run AI Video QA
                              </button>
                            </div>

                            {item.aiVideoQa && (
                              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                                <div className="flex items-center justify-between font-bold">
                                  <span>AI Pre-Check Score: {item.aiVideoQa.score}/100</span>
                                  <span>
                                    {item.aiVideoQa.briefCompliant ? 'Brief ✓' : ''} · {item.aiVideoQa.hookVerified ? 'Hook ✓' : ''} · {item.aiVideoQa.deliverableVerified ? 'Deliverable ✓' : ''}
                                  </span>
                                </div>
                                <p className="mt-1">{item.aiVideoQa.summary}</p>
                              </div>
                            )}
                          </div>

                          {/* 3. Approve & Go Live */}
                          <div className="flex items-center justify-between pt-1">
                            {item.status === 'approved_live' ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                                <CheckCircle2 size={15} /> Content Live &amp; Escrow Released (₹{item.payoutInr.toLocaleString('en-IN')})
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={async () => {
                                  const token = localStorage.getItem('token');
                                  await fetch(`/api/brand-campaigns/${selectedCampaign._id}/execution/${itemKey}/approve`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                    body: JSON.stringify({}),
                                  });
                                  fetchCampaigns();
                                }}
                                className="btn-primary !py-2 !px-4 text-xs"
                              >
                                <PlayCircle size={14} /> Approve &amp; Go Live (Release ₹{item.payoutInr.toLocaleString('en-IN')})
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </>
              )}

              {/* Tab 3: Advance Escrow Wallet */}
              {manageTab === 'escrow' && (
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                        <IndianRupee size={18} className="text-[#FF5A1F]" /> Advance Escrow Protection (₹5,00,000+ Enterprise)
                      </h3>
                      <p className="text-xs text-neutral-500 mt-1">
                        Brands only pay for creator deliverables that pass review and go live. Unspent or rejected deliverable funds remain protected.
                      </p>
                    </div>
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#FF5A1F] uppercase">
                      {selectedCampaign.escrow?.status || 'unfunded'}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="rounded-xl bg-neutral-50 p-4">
                      <div className="text-xs text-neutral-500">Quoted Total (incl. Fee &amp; GST)</div>
                      <div className="text-xl font-bold mt-1">₹{(selectedCampaign.escrow?.quotedTotalInr || 0).toLocaleString('en-IN')}</div>
                    </div>
                    <div className="rounded-xl bg-emerald-50 p-4">
                      <div className="text-xs text-emerald-700">Funded in Escrow</div>
                      <div className="text-xl font-bold text-emerald-800 mt-1">₹{(selectedCampaign.escrow?.fundedInr || 0).toLocaleString('en-IN')}</div>
                    </div>
                    <div className="rounded-xl bg-orange-50 p-4">
                      <div className="text-xs text-[#FF5A1F]">Released for Live Content</div>
                      <div className="text-xl font-bold text-[#FF5A1F] mt-1">₹{(selectedCampaign.escrow?.releasedInr || 0).toLocaleString('en-IN')}</div>
                    </div>
                  </div>

                  {selectedCampaign.escrow?.status !== 'funded' && selectedCampaign.escrow?.status !== 'settled' && (
                    <button
                      type="button"
                      onClick={() => handleFundEscrow(selectedCampaign)}
                      className="btn-primary"
                    >
                      <Lock size={15} /> Fund Advance Escrow via Razorpay
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <SendOfferModal
        target={offerTarget}
        onClose={() => setOfferTarget(null)}
        onSuccess={() => {
          fetchCampaigns();
          setManageTab('execution');
        }}
      />
      <RealTimeChatDrawer
        target={chatTarget}
        initialRoomId={chatRoomId}
        onClose={() => setChatTarget(null)}
      />
    </div>
  );
}
