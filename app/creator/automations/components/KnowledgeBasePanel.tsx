'use client';

import { useEffect, useState } from 'react';
import { Bot, ExternalLink, Plus, Save, Send, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { toast } from '../../../components/ui/Toaster';

interface FactItem {
  title: string;
  content: string;
}

interface ProductItem {
  title: string;
  priceInr: string;
  description: string;
  productUrl: string;
  tags: string;
}

interface LlmStatus {
  geminiConfigured: boolean;
  groqConfigured: boolean;
  activeProvider: 'gemini' | 'groq' | 'none';
  model: string | null;
}

export default function KnowledgeBasePanel({ token }: { token: string }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiReplyEnabled, setAiReplyEnabled] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState(
    'Reply briefly, warmly, and helpfully in English or Hinglish matching the customer message.'
  );
  const [facts, setFacts] = useState<FactItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [llm, setLlm] = useState<LlmStatus | null>(null);

  // Live test box state
  const [testMessage, setTestMessage] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    replyText: string;
    matchedProduct: { title: string; productUrl: string } | null;
    provider: string;
  } | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/knowledge-base', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          const kb = data.data.knowledgeBase;
          setAiReplyEnabled(Boolean(kb?.aiReplyEnabled));
          setSystemPrompt(kb?.systemPrompt || '');
          setFacts(Array.isArray(kb?.facts) ? kb.facts : []);
          setProducts(
            Array.isArray(kb?.products)
              ? kb.products.map((p: any) => ({
                  title: p.title || '',
                  priceInr: p.priceInr || '',
                  description: p.description || '',
                  productUrl: p.productUrl || '',
                  tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
                }))
              : []
          );
          setLlm(data.data.llm || null);
        }
      } catch {
        toast('Failed to load AI Knowledge Base', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/knowledge-base', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aiReplyEnabled,
          systemPrompt,
          facts: facts.filter((f) => f.title.trim() && f.content.trim()),
          products: products
            .filter((p) => p.title.trim() && p.productUrl.trim())
            .map((p) => ({
              title: p.title.trim(),
              priceInr: p.priceInr.trim(),
              description: p.description.trim(),
              productUrl: p.productUrl.trim(),
              tags: p.tags.split(',').map((t) => t.trim()).filter(Boolean),
            })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Save failed');
      setLlm(data.data.llm || llm);
      toast('AI Knowledge Base saved!', 'success');
    } catch (err: any) {
      toast(err?.message || 'Failed to save Knowledge Base', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testMessage.trim()) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/knowledge-base/test', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: testMessage.trim(),
          systemPrompt,
          facts,
          products: products.map((p) => ({
            ...p,
            tags: p.tags.split(',').map((t) => t.trim()).filter(Boolean),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Test failed');
      setTestResult(data.data);
    } catch (err: any) {
      toast(err?.message || 'Test failed', 'error');
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-[rgba(20,18,16,0.08)] bg-white p-12 text-center text-sm text-[#6B6864]">
        Loading AI Knowledge Base...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & ON/OFF Toggle */}
      <div className="rounded-3xl border border-[rgba(20,18,16,0.08)] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0EA] text-[#FF5A1F]">
              <Bot size={22} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#141210]">AI Auto-Reply Agent</h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    llm?.activeProvider === 'gemini'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : llm?.activeProvider === 'groq'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {llm?.activeProvider === 'gemini'
                    ? 'Gemini 2.5 Flash Ready'
                    : llm?.activeProvider === 'groq'
                    ? 'Groq Fallback Ready'
                    : 'Add GEMINI_API_KEY'}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6B6864]">
                Runs only when no keyword rule matches a Direct DM. Uses strictly your saved facts &amp; products — never invents prices or links.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#141210]">
              {aiReplyEnabled ? 'AI Auto-Reply ON' : 'AI Auto-Reply OFF'}
            </span>
            <button
              type="button"
              onClick={() => setAiReplyEnabled((v) => !v)}
              aria-pressed={aiReplyEnabled}
              className={`relative h-7 w-12 rounded-full transition-colors ${
                aiReplyEnabled ? 'bg-[#FF5A1F]' : 'bg-zinc-200'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  aiReplyEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Agent Instructions */}
        <div className="mt-6">
          <label className="mb-1.5 block text-xs font-bold text-[#141210]">
            Agent Instructions (Brand Tone &amp; Rules)
          </label>
          <textarea
            rows={3}
            className="input-field w-full text-sm"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="Reply briefly, warmly, and helpfully in English or Hinglish matching the customer message."
          />
        </div>
      </div>

      {/* Facts / FAQs Editor */}
      <div className="rounded-3xl border border-[rgba(20,18,16,0.08)] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#141210]">Business Facts &amp; FAQs</h3>
            <p className="text-xs text-[#6B6864]">Shipping, COD, returns, office timings, address, or any brand FAQ.</p>
          </div>
          <button
            type="button"
            onClick={() => setFacts((prev) => [...prev, { title: '', content: '' }])}
            className="btn-secondary !py-1.5 !px-3 text-xs inline-flex items-center gap-1"
          >
            <Plus size={14} /> Add Fact
          </button>
        </div>

        {facts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-[#FAF8F5] p-6 text-center text-xs text-[#6B6864]">
            No facts added yet. Click &ldquo;Add Fact&rdquo; to teach your AI agent about shipping, COD, returns, or timings.
          </div>
        ) : (
          <div className="space-y-3">
            {facts.map((fact, idx) => (
              <div key={idx} className="grid gap-2 rounded-2xl border border-[rgba(20,18,16,0.08)] bg-[#FAF8F5] p-3 sm:grid-cols-[1fr_2fr_auto]">
                <input
                  className="input-field text-xs"
                  placeholder="Title (e.g. Shipping Policy)"
                  value={fact.title}
                  onChange={(e) => setFacts((prev) => prev.map((f, i) => (i === idx ? { ...f, title: e.target.value } : f)))}
                />
                <input
                  className="input-field text-xs"
                  placeholder="Details (e.g. Free delivery above ₹499, ships in 2-4 days across India)"
                  value={fact.content}
                  onChange={(e) => setFacts((prev) => prev.map((f, i) => (i === idx ? { ...f, content: e.target.value } : f)))}
                />
                <button
                  type="button"
                  onClick={() => setFacts((prev) => prev.filter((_, i) => i !== idx))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove fact"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product Catalog Editor */}
      <div className="rounded-3xl border border-[rgba(20,18,16,0.08)] bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#141210] flex items-center gap-2">
              <ShoppingBag size={16} className="text-[#FF5A1F]" /> Product Catalog
            </h3>
            <p className="text-xs text-[#6B6864]">
              When a customer asks for a recommendation, the AI returns the exact product link as an Instagram DM button.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-semibold text-zinc-500">
              Connect Shopify / Website — Coming Soon
            </span>
            <button
              type="button"
              onClick={() => setProducts((prev) => [...prev, { title: '', priceInr: '', description: '', productUrl: '', tags: '' }])}
              className="btn-secondary !py-1.5 !px-3 text-xs inline-flex items-center gap-1"
            >
              <Plus size={14} /> Add Product
            </button>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-[#FAF8F5] p-6 text-center text-xs text-[#6B6864]">
            No products added yet. Click &ldquo;Add Product&rdquo; so your AI can recommend exact links in DMs.
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((product, idx) => (
              <div key={idx} className="rounded-2xl border border-[rgba(20,18,16,0.08)] bg-[#FAF8F5] p-4 space-y-2.5">
                <div className="grid gap-2 sm:grid-cols-[2fr_1fr_auto]">
                  <input
                    className="input-field text-xs"
                    placeholder="Product title (e.g. Rosemary Hair Oil)"
                    value={product.title}
                    onChange={(e) => setProducts((prev) => prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p)))}
                  />
                  <input
                    className="input-field text-xs"
                    placeholder="Price in ₹ (e.g. 499)"
                    value={product.priceInr}
                    onChange={(e) => setProducts((prev) => prev.map((p, i) => (i === idx ? { ...p, priceInr: e.target.value } : p)))}
                  />
                  <button
                    type="button"
                    onClick={() => setProducts((prev) => prev.filter((_, i) => i !== idx))}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove product"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    className="input-field text-xs"
                    placeholder="Product URL (https://...)"
                    value={product.productUrl}
                    onChange={(e) => setProducts((prev) => prev.map((p, i) => (i === idx ? { ...p, productUrl: e.target.value } : p)))}
                  />
                  <input
                    className="input-field text-xs"
                    placeholder="Tags (comma-separated: hairfall, oil, growth)"
                    value={product.tags}
                    onChange={(e) => setProducts((prev) => prev.map((p, i) => (i === idx ? { ...p, tags: e.target.value } : p)))}
                  />
                </div>
                <input
                  className="input-field w-full text-xs"
                  placeholder="Short description & benefits..."
                  value={product.description}
                  onChange={(e) => setProducts((prev) => prev.map((p, i) => (i === idx ? { ...p, description: e.target.value } : p)))}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Test Box */}
      <div className="rounded-3xl border border-[#FF5A1F]/25 bg-[#141210] p-6 text-white shadow-lg">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles size={16} className="text-[#FF5A1F]" />
          <h3 className="text-base font-bold">Live Test Box</h3>
        </div>
        <p className="mb-4 text-xs text-neutral-300">
          Try a customer message (e.g. &ldquo;hairfall ke liye koi oil hai?&rdquo;) to preview the exact AI reply and matched product button.
        </p>
        <form onSubmit={handleTest} className="flex flex-wrap gap-2">
          <input
            className="flex-1 min-w-[220px] rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-[#FF5A1F] focus:outline-none"
            placeholder="Type a sample customer DM..."
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
          />
          <button
            type="submit"
            disabled={testing || !testMessage.trim()}
            className="btn-primary !py-2.5 !px-5 text-xs inline-flex items-center gap-1.5"
          >
            <Send size={14} /> {testing ? 'Testing...' : 'Test AI Reply'}
          </button>
        </form>

        {testResult && (
          <div className="mt-4 rounded-2xl border border-white/15 bg-white/8 p-4 text-sm">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#FF5A1F]">
              AI Reply ({testResult.provider})
            </div>
            <p className="text-neutral-100 leading-relaxed">{testResult.replyText}</p>
            {testResult.matchedProduct && (
              <a
                href={testResult.matchedProduct.productUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#E54911]"
              >
                {testResult.matchedProduct.title.slice(0, 20)} <ExternalLink size={12} />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Save Action */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn-primary !px-6 !py-3 text-sm inline-flex items-center gap-2"
        >
          <Save size={16} /> {saving ? 'Saving...' : 'Save Knowledge Base'}
        </button>
      </div>
    </div>
  );
}
