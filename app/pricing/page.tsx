'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Check, ShieldCheck, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PricingViewContent } from '../components/MetaPixelEvents';
import { HouseOfOrangeBadge } from '../../components/ui/HouseOfOrangeBadge';

const plans = [
  {
    id: 'free',
    name: '7-Day Trial',
    price: 'Free',
    period: 'for 7 days',
    eyebrow: 'For creators getting started',
    features: [
      'Link-in-bio Store',
      'Unlimited AutoDMs on Reels & Posts',
      'Collect up to 10 leads with Lead Magnets',
      'Advanced AutoDM flows (ask to follow, email collection, and more)',
      'Monetization apps',
    ],
    href: '/signup',
    tone: 'light',
  },
  {
    id: 'starter',
    name: 'Basic',
    price: '₹99',
    period: 'first month, then ₹499/mo',
    eyebrow: 'Everything in Starter, plus',
    badge: 'Most Popular',
    features: [
      'Unlimited AutoDM across posts, stories, and lives',
      'Advanced AutoDM flows with follow-ups',
      'Connect up to 5 Instagram accounts',
      'Unlimited Leads via Lead Magnets',
      'Digital products, courses, bookings, and events',
      'Instagram & Facebook scheduler, AI replies, comment moderation, and Brand Collab',
    ],
    href: '/creator/subscription?plan=starter',
    tone: 'spotlight',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: "Let's talk",
    period: 'Custom',
    eyebrow: 'Tailored solutions for teams & brands',
    features: [
      'Everything in Creator',
      'Custom Landing Pages',
      'Dedicated Growth Manager',
      'Dedicated Ads Manager',
      'Dedicated WhatsApp Group for Support',
    ],
    href: '/contact',
    tone: 'light',
  },
];

const comparison = [
  ['Link-in-bio store', 'Yes', 'Yes', 'Yes'],
  ['AutoDMs', 'Reels & posts', 'Posts, stories & lives', 'Everything in Basic'],
  ['Lead magnets', '10 leads', 'Unlimited', 'Unlimited'],
  ['Instagram accounts', '1', 'Up to 5', 'Up to 5'],
  ['Email collection', 'Yes', 'Yes', 'Yes'],
  ['Scheduler / AI replies', '—', 'Yes', 'Yes'],
  ['Dedicated support', '—', '—', 'Yes'],
];

export default function PricingPage() {
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isHouseOfOrange, setIsHouseOfOrange] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setIsLoggedIn(false);
      return;
    }

    setIsLoggedIn(true);

    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          setCurrentPlan(data.data.subscription?.plan || 'free');
          setIsHouseOfOrange(data.data.user?.isHouseOfOrange === true);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <Navbar />
      <PricingViewContent />
      <main className="min-h-screen px-4 pb-24 pt-32 text-[#141210]">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5A1F]/20 bg-[#FFF0EA] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#E54911]">
              <Sparkles size={12} /> Simple plans for creators
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] leading-[1.02] text-[#141210] sm:text-6xl">
              Start free.{' '}
              <span className="text-[#FF5A1F]">Grow without limits.</span>
            </h1>
            <p className="mt-5 text-base leading-7 text-[#6B6864] sm:text-lg">
              One workspace for your storefront, Auto-DM flows, leads, and Instagram accounts.{' '}
              <span className="font-handwriting text-2xl ml-1">cancel anytime</span>
            </p>
          </div>

          {/* House of Orange Member Banner */}
          {isHouseOfOrange && (
            <div className="mt-10 mx-auto max-w-2xl">
              <HouseOfOrangeBadge variant="full" />
            </div>
          )}

          {/* Pricing Cards */}
          <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
            {plans.map((plan) => {
              const isCurrentPlan = currentPlan === plan.id;
              const isSpotlight = plan.tone === 'spotlight';
              const isPro = plan.id === 'pro';

              return (
                <article
                  key={plan.id}
                  className={`relative flex flex-col rounded-3xl p-8 transition-all duration-300 ${
                    isSpotlight
                      ? 'bg-[#141210] text-white border-2 border-[#FF5A1F] shadow-2xl shadow-[#FF5A1F]/15 lg:-translate-y-2'
                      : 'border border-[rgba(20,18,16,0.08)] bg-white/85 backdrop-blur-md text-[#141210] shadow-xs hover:-translate-y-1 hover:bg-white hover:shadow-lg'
                  } ${isCurrentPlan ? 'ring-2 ring-[#FF5A1F] ring-offset-2 ring-offset-[#FAF8F5]' : ''}`}
                >
                  {plan.badge && (
                    <span className="absolute -top-3.5 right-6 rounded-full bg-[#FF5A1F] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md shadow-[#FF5A1F]/25">
                      {plan.badge}
                    </span>
                  )}

                  {isCurrentPlan && (
                    <span className="absolute -top-3.5 left-6 flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
                      <CheckCircle2 size={12} /> Current Plan
                    </span>
                  )}

                  <div className="flex items-center justify-between">
                    <p
                      className={`text-xs font-bold uppercase tracking-widest ${
                        isSpotlight ? 'text-[#FF5A1F]' : 'text-[#E54911]'
                      }`}
                    >
                      {plan.name}
                    </p>
                  </div>

                  <p className={`mt-2 text-sm ${isSpotlight ? 'text-neutral-300' : 'text-[#6B6864]'}`}>
                    {plan.eyebrow}
                  </p>

                  <div className="mt-6 mb-6 flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold tracking-[-0.03em]">{plan.price}</span>
                    {plan.period && (
                      <span className={`text-sm font-medium ${isSpotlight ? 'text-neutral-300' : 'text-[#6B6864]'}`}>
                        {plan.period}
                      </span>
                    )}
                  </div>

                  {plan.id === 'starter' && (
                    <div className="mb-6 rounded-2xl border border-[#FF5A1F]/30 bg-[#FF5A1F]/12 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                        Limited-time launch offer
                      </p>
                      <p className="mt-1 text-xs font-medium leading-5 text-neutral-200">
                        Start Basic at ₹99 for your first month, then ₹499/month. AutoPay mandate required; recurring billing starts after month one.
                      </p>
                    </div>
                  )}

                  <ul
                    className={`flex-1 space-y-3 border-t pt-6 ${
                      isSpotlight ? 'border-white/10' : 'border-[rgba(20,18,16,0.08)]'
                    }`}
                  >
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className={`flex items-start gap-2.5 text-sm leading-6 ${
                          isSpotlight ? 'text-neutral-200' : 'text-[#141210]/85'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            isSpotlight ? 'bg-[#FF5A1F]/20 text-[#FF5A1F]' : 'bg-[#FFF0EA] text-[#FF5A1F]'
                          }`}
                        >
                          <Check size={12} strokeWidth={2.5} />
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {isCurrentPlan ? (
                    <div
                      className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${
                        isSpotlight
                          ? 'border border-white/20 bg-white/10 text-white'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <CheckCircle2 size={16} />
                      {isPro ? 'Active Plan' : 'Subscribed to this plan'}
                    </div>
                  ) : (
                    <Link
                      href={isLoggedIn ? plan.href : '/login'}
                      className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                        isSpotlight
                          ? 'bg-[#FF5A1F] text-white shadow-lg shadow-[#FF5A1F]/25 hover:bg-[#E54911]'
                          : 'border border-[#141210] bg-white text-[#141210] hover:bg-[#141210] hover:text-white'
                      }`}
                    >
                      {plan.id === 'starter' ? 'Start at ₹99' : plan.id === 'free' ? 'Start 7-day trial' : 'Talk to us'}
                      <ArrowRight size={16} />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>

          {/* Billing clarity callout */}
          <div className="mx-auto mt-10 flex max-w-3xl items-start gap-3.5 rounded-2xl border border-[rgba(20,18,16,0.08)] bg-white/80 backdrop-blur-md p-5 text-sm leading-6 text-[#6B6864]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EA] text-[#FF5A1F]">
              <ShieldCheck size={18} />
            </div>
            <span>
              <strong className="text-[#141210]">Creator billing clarity:</strong> New accounts get a 7-day free trial (no free-forever plan). The Basic plan starts at ₹99 for month one, then renews at ₹499/month after the introductory month. Cancel anytime before renewal.
            </span>
          </div>

          {/* Comparison Table */}
          <div className="mt-16 overflow-hidden rounded-3xl border border-[rgba(20,18,16,0.08)] bg-white/85 backdrop-blur-md shadow-xs">
            <div className="border-b border-[rgba(20,18,16,0.08)] bg-[#FAF8F5]/70 px-6 py-5 sm:px-8">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#E54911]">Full Breakdown</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.02em] text-[#141210]">Compare plans</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[rgba(20,18,16,0.08)] text-xs font-bold uppercase tracking-wider text-[#6B6864]">
                    <th className="px-6 py-4 sm:px-8">Feature</th>
                    <th className="px-6 py-4 text-center">7-Day Trial</th>
                    <th className="bg-[#FFF0EA]/60 px-6 py-4 text-center text-[#E54911]">Basic</th>
                    <th className="px-6 py-4 text-center">Pro</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map(([feature, starter, creator, pro]) => (
                    <tr
                      key={feature}
                      className="border-b border-[rgba(20,18,16,0.06)] last:border-0 hover:bg-[#FAF8F5]/60 transition-colors"
                    >
                      <td className="px-6 py-4 font-semibold text-[#141210] sm:px-8">{feature}</td>
                      <td className="px-6 py-4 text-center text-[#6B6864]">{starter}</td>
                      <td className="bg-[#FFF0EA]/35 px-6 py-4 text-center font-bold text-[#141210]">{creator}</td>
                      <td className="px-6 py-4 text-center text-[#6B6864]">{pro}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
