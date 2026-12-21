import Link from 'next/link';
import { ArrowUpRight, Camera, Check, ChevronDown, MessageCircle, MousePointer2, ShieldCheck, Sparkles, Users, Zap } from 'lucide-react';
import type { Metadata } from 'next';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HeroMockup from './components/home/HeroMockup';
import { CampaignTracker } from './components/campaign/CampaignTracker';
import FeatureBanner from './components/creator/FeatureBanner';
import CreatorHorizontalScroll from './components/home/CreatorHorizontalScroll';

export const metadata: Metadata = {
  title: 'Turn attention into action',
  description: 'OrangeFlow helps creators and businesses turn Instagram comments and DMs into helpful conversations, leads, and sales.',
  alternates: { canonical: 'https://orangeflow.in' },
};

const plans = [
  { name: '7-Day Trial', price: 'Free', suffix: 'for 7 days', body: 'Try OrangeFlow for 7 days — no free-forever plan.', features: ['2-step reply button (follower replies first)', 'Keyword triggers on Reels, Posts & Direct DMs', 'Follow-first & email lead capture (10 leads)'], href: '/signup', featured: false },
  { name: 'Basic', price: '₹99', suffix: 'first month · then ₹499/month', body: 'Full Instagram marketing for creators & brands.', features: ['Trigger words in Direct DMs, Posts, Reels, Stories & Live', 'Follow-first + "Thanks for following!" & product links', 'Unlimited email/lead capture & UGC ad product links'], href: '/pricing', featured: true },
  { name: 'Pro', price: "Let's talk", suffix: '', body: 'Tailored solutions for brands & UGC ad teams.', features: ['High-volume product launch & UGC ad funnels', 'Custom Landing Pages & AI Brand Context Bot', 'Dedicated Growth, Ads & WhatsApp Support'], href: '/contact', featured: false },
];

const faqs = [
  ['What is OrangeFlow?', 'OrangeFlow is a growth workspace for creators and businesses. Automate Instagram replies, give AI your brand context, capture leads, and share the right product or link.'],
  ['Can I automatically reply to Instagram comments?', 'Yes. Set a keyword trigger, write your reply, and send a relevant link or resource to people who comment on your content.'],
  ['Can I create a product or affiliate shop?', 'Yes. Add product images, descriptions, and destination links to create a simple storefront for your own products and affiliate recommendations.'],
  ['What does the AI use to answer?', 'It uses the product details, FAQs, policies, and brand voice you provide. You remain in control of the information it can use.'],
  ['Do I need an Instagram Business or Creator account?', 'Instagram automation requires an eligible Business or Creator account. Personal accounts are not supported for these workflows.'],
];

function SectionLabel({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <span className={`of-label ${light ? 'of-label--light' : ''}`}><span className="of-label-dot" />{children}</span>;
}

export default function HomePage() {
  return <div className="of-landing">
    <CampaignTracker event="LandingView" />
    <section className="of-section container of-banner-showcase"><div className="of-centered-heading"><SectionLabel>EXPLORE THE WORKFLOWS</SectionLabel><h2>Every action has<br /><em>a next step.</em></h2><p>Tap a banner to jump straight into the workflow that fits your next move.</p></div><div className="of-banner-grid"><FeatureBanner eyebrow="Creator growth feature" title="Automate your" accent="DMs" description="Turn every message into a helpful conversation, even while you are creating." ctaLabel="Start automating" href="/signup" visualSrc="/banners/automate.png" theme="teal" /><FeatureBanner eyebrow="Follow-first automation" title="Turn DMs into" accent="followers" description="Ask for a follow before delivering your guide, link, or next step." ctaLabel="Build follow-first" href="/signup" visualSrc="/banners/follow-first.png" theme="blue" /><FeatureBanner eyebrow="Audience growth" title="Turn DMs into" accent="community" description="Create warmer conversations that become lasting connections." ctaLabel="Explore automations" href="/features" visualSrc="/banners/dms-to-followers.png" theme="purple" /><FeatureBanner eyebrow="Lead intelligence" title="Get qualified" accent="leads" description="See who is messaging you and move the right conversations forward." ctaLabel="Capture leads" href="/signup" visualSrc="/banners/qualified-leads.png" theme="red" /><FeatureBanner eyebrow="Creator storefront" title="Earn with your" accent="store" description="Share products, recommendations, and digital offers from one beautiful link." ctaLabel="Create your shop" href="/signup" visualSrc="/banners/earn-with-store.png" theme="gold" /></div></section>
    <section className="of-hero"><Navbar /><div className="of-hero-orb of-hero-orb--one" /><div className="of-hero-orb of-hero-orb--two" /><div className="container of-hero-inner"><div className="of-hero-copy"><SectionLabel>THE CREATOR GROWTH WORKSPACE</SectionLabel><h1>Your creativity.<br /><em>Your community.</em><br /><span>Your business.</span></h1><p>Turn the attention you have earned into conversations, customers, and a business that moves with you. <span className="font-handwriting text-2xl ml-1">100% Meta official</span></p><div className="of-hero-actions"><Link href="/signup" className="of-button of-button--orange">Start for free <ArrowUpRight size={17} /></Link><Link href="#product" className="of-button of-button--outline">See how it works <MousePointer2 size={16} /></Link></div><div className="of-hero-note"><span className="of-live-dot" />No card required <span>·</span> Works with Creator &amp; Business accounts</div></div><HeroMockup /></div><div className="of-hero-bottom container"><span>MAKE EVERY MOMENT COUNT</span><span className="of-scroll-line" /><span>SCROLL TO EXPLORE</span></div></section>
    <section className="of-marquee" aria-label="OrangeFlow capabilities"><div className="of-marquee-track"><span>CONVERSATIONS</span><b>✳</b><span>LEADS</span><b>✳</b><span>MONETIZATION</span><b>✳</b><span>COMMUNITY</span><b>✳</b><span>CONVERSATIONS</span><b>✳</b><span>LEADS</span></div></section>
    <CreatorHorizontalScroll />
    <section id="product" className="of-section of-intro-section container"><div className="of-intro-grid"><div><SectionLabel>WHY ORANGEFLOW</SectionLabel><h2>Attention is only<br /><em>the beginning.</em></h2></div><div className="of-intro-copy"><p className="of-lead">Your audience is already talking. OrangeFlow helps you respond with the right message, the right link, and the right next step — without losing the human part.</p><Link href="/features" className="of-text-link">Explore the platform <ArrowUpRight size={17} /></Link></div></div><div className="of-metric-row"><div><strong>01</strong><span>Capture intent</span></div><div><strong>02</strong><span>Start the conversation</span></div><div><strong>03</strong><span>Move people forward</span></div><div className="of-metric-line" /></div></section>
    <section className="of-section container of-story-section"><div className="of-story-copy"><SectionLabel>ONE CLEAR FLOW</SectionLabel><h2>Less chasing.<br /><em>More creating.</em></h2><p className="of-lead">Set the intention once. OrangeFlow takes care of the useful follow-through while you focus on the work only you can do.</p><Link href="/signup" className="of-button of-button--dark">Build your flow <ArrowUpRight size={17} /></Link></div><div className="of-flow-visual"><div className="of-flow-card of-flow-card--top"><span className="of-flow-number">01</span><div><b>A comment comes in</b><p>“LINK please ✨”</p></div><MessageCircle size={20} /></div><div className="of-flow-connector" /><div className="of-flow-card of-flow-card--mid"><span className="of-flow-number">02</span><div><b>Your reply goes out</b><p>Helpful, on-brand, and right on time.</p></div><Zap size={20} /></div><div className="of-flow-connector" /><div className="of-flow-card of-flow-card--bottom"><span className="of-flow-number">03</span><div><b>A lead is ready</b><p>Conversation saved to your workspace.</p></div><Users size={20} /></div><div className="of-flow-ring" /></div></section>
    <section className="of-product-band"><div className="container of-product-grid"><div><SectionLabel light>YOUR COMMAND CENTRE</SectionLabel><h2>The work behind<br /><em>the work.</em></h2><p>See your automations, conversations, leads, and storefront in one calm, focused space.</p><Link href="/features" className="of-button of-button--orange">Explore features <ArrowUpRight size={17} /></Link></div><div className="of-analytics-card"><div className="of-card-top"><span>WEEKLY GROWTH</span><span className="of-positive">+18.4% ↗</span></div><div className="of-analytics-number">2,840 <small>people reached</small></div><svg className="of-chart" viewBox="0 0 520 160" role="img" aria-label="Illustrative upward growth chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff5a1f" stopOpacity=".35" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></linearGradient></defs><path d="M0 138 C55 126 60 112 105 118 S165 82 208 98 S260 68 298 80 S345 52 382 62 S430 32 470 39 S500 19 520 20 V160 H0Z" fill="url(#chartFill)" /><path d="M0 138 C55 126 60 112 105 118 S165 82 208 98 S260 68 298 80 S345 52 382 62 S430 32 470 39 S500 19 520 20" fill="none" stroke="#ff7845" strokeWidth="3" /></svg><div className="of-chart-labels"><span>MON</span><span>WED</span><span>FRI</span><span>SUN</span></div><div className="of-analytics-foot"><span><i className="of-legend-dot of-legend-dot--orange" />Leads <b>486</b></span><span><i className="of-legend-dot of-legend-dot--white" />DMs sent <b>1,204</b></span></div></div></div></section>
    <section className="of-section container of-proof-section"><div className="of-proof-top"><div><SectionLabel>DESIGNED TO BE TRUSTED</SectionLabel><h2>Clear by default.<br /><em>Human at heart.</em></h2></div><p className="of-lead">Thoughtful delivery, safe pacing, and opt-out safeguards keep every conversation helpful. You stay in control of your brand and your audience.</p></div><div className="of-proof-grid"><div className="of-proof-card"><ShieldCheck size={22} /><h3>Reliable by design</h3><p>Built around helpful conversations, not noise.</p></div><div className="of-proof-card"><Camera size={22} /><h3>Made for Instagram</h3><p>Connect eligible Creator and Business accounts.</p></div><div className="of-proof-card"><Sparkles size={22} /><h3>Ready in minutes</h3><p>Start with a rule, a reply, and a useful next step.</p></div></div></section>
    <section id="pricing" className="of-pricing-section">
      <div className="container of-section">
        <div className="of-centered-heading">
          <SectionLabel>PRICING THAT SCALES WITH YOU</SectionLabel>
          <h2>Start small.<br /><em>Grow into it.</em></h2>
          <p>Start with a 7-day trial. Basic plan is ₹99 for the first month, then ₹499/month. <span className="font-handwriting text-2xl ml-1">no hidden fees</span></p>
        </div>

        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex flex-col rounded-3xl p-8 transition-all duration-300 ${
                plan.featured
                  ? 'bg-[#141210] text-white border-2 border-[#FF5A1F] shadow-2xl shadow-[#FF5A1F]/15 lg:-translate-y-2'
                  : 'border border-[rgba(20,18,16,0.08)] bg-white/85 backdrop-blur-md text-[#141210] shadow-xs hover:-translate-y-1 hover:bg-white hover:shadow-lg'
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3.5 right-6 rounded-full bg-[#FF5A1F] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md shadow-[#FF5A1F]/25">
                  Most Popular
                </span>
              )}

              <div className={`text-xs font-bold uppercase tracking-widest ${plan.featured ? 'text-[#FF5A1F]' : 'text-[#E54911]'}`}>
                {plan.name}
              </div>
              <p className={`mt-2 text-sm ${plan.featured ? 'text-neutral-300' : 'text-[#6B6864]'}`}>
                {plan.body}
              </p>

              <div className="mt-6 mb-6 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold tracking-[-0.03em]">{plan.price}</span>
                {plan.suffix && (
                  <span className={`text-sm font-medium ${plan.featured ? 'text-neutral-300' : 'text-[#6B6864]'}`}>
                    {plan.suffix}
                  </span>
                )}
              </div>

              {plan.featured && (
                <div className="mb-6 rounded-2xl border border-[#FF5A1F]/30 bg-[#FF5A1F]/12 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                    Limited-time launch offer
                  </p>
                  <p className="mt-1 text-xs font-medium leading-5 text-neutral-200">
                    Basic is ₹99 for your first month, then ₹499/month. AutoPay starts after the introductory month.
                  </p>
                </div>
              )}

              <ul className={`flex-1 space-y-3 border-t pt-6 ${plan.featured ? 'border-white/10' : 'border-[rgba(20,18,16,0.08)]'}`}>
                {plan.features.map((feature) => (
                  <li key={feature} className={`flex items-start gap-2.5 text-sm leading-6 ${plan.featured ? 'text-neutral-200' : 'text-[#141210]/85'}`}>
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${plan.featured ? 'bg-[#FF5A1F]/20 text-[#FF5A1F]' : 'bg-[#FFF0EA] text-[#FF5A1F]'}`}>
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                  plan.featured
                    ? 'bg-[#FF5A1F] text-white shadow-lg shadow-[#FF5A1F]/25 hover:bg-[#E54911]'
                    : 'border border-[#141210] bg-white text-[#141210] hover:bg-[#141210] hover:text-white'
                }`}
              >
                {plan.name === '7-Day Trial' ? 'Start 7-day trial' : plan.name === 'Basic' ? 'Start at ₹99' : 'Choose plan'} <ArrowUpRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
    <section className="of-section container of-faq-section"><div className="of-faq-heading"><SectionLabel>QUESTIONS, ANSWERED</SectionLabel><h2>Good to<br /><em>know.</em></h2><p>Still curious? <Link href="/contact">Talk to our team <ArrowUpRight size={15} /></Link></p></div><div className="of-faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div></section>
    <section className="of-final-cta"><div className="container"><div className="ho-spotlight rounded-3xl px-8 py-16 sm:px-14 sm:py-20 shadow-2xl"><SectionLabel light>THE NEXT MOVE IS YOURS</SectionLabel><h2 className="!text-white">Make your attention<br /><em>go further.</em></h2><p className="!text-neutral-300">Build the system behind your best work.</p><div className="of-hero-actions"><Link href="/signup" className="of-button of-button--orange">Start for free <ArrowUpRight size={17} /></Link><Link href="/contact" className="of-button of-button--ghost">Talk to the team <ArrowUpRight size={16} /></Link></div></div></div></section>
    <Footer />
  </div>;
}
