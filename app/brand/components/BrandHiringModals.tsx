'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCheck, MessageCircle, Send, ShieldCheck, X } from 'lucide-react';

export interface HiringCreatorTarget {
  creatorId: string;
  oraCreatorId?: string;
  name: string;
  username: string;
  avatar?: string;
  aadhaarVerified?: boolean;
  suggestedPayoutInr?: number;
  campaignId?: string;
}

interface ChatMessage {
  id: string;
  sender: 'brand' | 'creator';
  text: string;
  createdAt: string;
  read?: boolean;
}

export function SendOfferModal({
  target,
  onClose,
  onSuccess,
}: {
  target: HiringCreatorTarget | null;
  onClose: () => void;
  onSuccess?: (result: { offerId: string; chatRoomId: string; campaignId: string }) => void;
}) {
  const [deliverableType, setDeliverableType] = useState('1x Instagram Reel');
  const [payoutInr, setPayoutInr] = useState('');
  const [brief, setBrief] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (target) {
      setPayoutInr(target.suggestedPayoutInr ? String(target.suggestedPayoutInr) : '15000');
      setBrief('');
      setError(null);
    }
  }, [target]);

  if (!target) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/brand-campaigns/hiring/send-offer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          campaignId: target.campaignId,
          creatorId: target.creatorId,
          oraCreatorId: target.oraCreatorId,
          creatorName: target.name,
          creatorUsername: target.username,
          creatorAvatar: target.avatar,
          aadhaarVerified: target.aadhaarVerified ?? true,
          deliverableType,
          payoutInr: Number(payoutInr) || 0,
          brief,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to send offer.');
      onSuccess?.(data.data);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Unable to send offer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-neutral-900">Send Offer to @{target.username}</h3>
            <p className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
              Delivered directly to the creator&apos;s Ora mobile app Chat Inbox
              {target.aadhaarVerified !== false && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                  <ShieldCheck size={12} /> Aadhaar e-KYC
                </span>
              )}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Deliverable Type</label>
            <select
              value={deliverableType}
              onChange={(e) => setDeliverableType(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
            >
              <option value="1x Instagram Reel">1x Instagram Reel</option>
              <option value="1x Instagram Reel + 2 Stories">1x Instagram Reel + 2 Stories</option>
              <option value="2x Instagram Reels">2x Instagram Reels</option>
              <option value="On-Site Store Visit + Reel">On-Site Store Visit + Reel</option>
              <option value="Product Shoot (UGC)">Product Shoot (UGC)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Offer Payout (₹ INR)</label>
            <input
              type="number"
              min={0}
              required
              value={payoutInr}
              onChange={(e) => setPayoutInr(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-neutral-500">0% creator cut · Protected by escrow release only after Go Live approval.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Campaign Brief & Key Hooks</label>
            <textarea
              rows={3}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Share product talking points, CTA, and shoot timeline..."
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
            />
          </div>

          {error && <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</div>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Sending...' : 'Send Offer to Ora'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function RealTimeChatDrawer({
  target,
  initialRoomId,
  onClose,
}: {
  target: HiringCreatorTarget | null;
  initialRoomId?: string | null;
  onClose: () => void;
}) {
  const [roomId, setRoomId] = useState<string | null>(initialRoomId || null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!target) return;
    let active = true;
    const initChat = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        let resolvedRoom = initialRoomId || null;
        if (!resolvedRoom) {
          const res = await fetch('/api/brand-campaigns/hiring/direct-chat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              campaignId: target.campaignId,
              creatorId: target.creatorId,
              oraCreatorId: target.oraCreatorId,
              creatorName: target.name,
              creatorUsername: target.username,
            }),
          });
          const data = await res.json();
          resolvedRoom = data?.data?.roomId || null;
        }
        if (!active || !resolvedRoom) return;
        setRoomId(resolvedRoom);

        const msgRes = await fetch(`/api/brand-campaigns/chat/${encodeURIComponent(resolvedRoom)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const msgData = await msgRes.json();
        if (active && msgData.success) {
          setMessages(msgData.data.messages || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    initChat();

    const interval = setInterval(async () => {
      if (!roomId) return;
      const token = localStorage.getItem('token');
      const msgRes = await fetch(`/api/brand-campaigns/chat/${encodeURIComponent(roomId)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const msgData = await msgRes.json();
      if (active && msgData.success) {
        setMessages(msgData.data.messages || []);
      }
    }, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [initialRoomId, roomId, target]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!target) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !roomId) return;
    setSending(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/brand-campaigns/chat/${encodeURIComponent(roomId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await res.json();
      if (data.success && data.data?.message) {
        setMessages((prev) => [...prev, data.data.message]);
        setText('');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-orange-100 font-bold text-[#FF5A1F]">
              {target.avatar ? (
                <img src={target.avatar} alt={target.name} className="h-full w-full object-cover" />
              ) : (
                target.name[0]?.toUpperCase()
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-neutral-900">
                {target.name}
                {target.aadhaarVerified !== false && <ShieldCheck size={14} className="text-emerald-600" />}
              </div>
              <div className="text-xs text-neutral-500">@{target.username} · Ora Creator Chat</div>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-[#FBF8F4] p-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-neutral-500">Connecting to Ora chat room...</div>
          ) : messages.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-500">
              <MessageCircle size={28} className="mx-auto mb-2 text-neutral-300" />
              Start chatting with @{target.username} about deliverables & timeline.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow-2xs ${
                  m.sender === 'brand'
                    ? 'ml-auto rounded-tr-sm bg-gradient-to-br from-[#FF782D] to-[#FF5A1F] text-white'
                    : 'rounded-tl-sm border border-neutral-200 bg-white text-neutral-800'
                }`}
              >
                <p className="leading-relaxed">{m.text}</p>
                <div
                  className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                    m.sender === 'brand' ? 'text-white/80' : 'text-neutral-400'
                  }`}
                >
                  {new Date(m.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  {m.sender === 'brand' && <CheckCheck size={12} />}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-full border border-neutral-200 px-4 py-2.5 text-sm focus:border-[var(--brand-from)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF5A1F] text-white disabled:opacity-50"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
