'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/features', label: 'AI Automations' },
  { href: '/for-brands', label: 'For Brands' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
];

export default function Navbar({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const dark = variant === 'dark';

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 transition-all duration-300">
        <div
          className={`mx-auto flex h-[58px] max-w-[1200px] items-center justify-between gap-4 rounded-full border px-4 sm:px-5 transition-all duration-300 ${
            scrolled
              ? 'border-[rgba(20,18,16,0.10)] bg-white/90 shadow-sm backdrop-blur-xl'
              : 'border-[rgba(20,18,16,0.08)] bg-white/80 shadow-xs backdrop-blur-xl'
          }`}
        >
          <div className="flex items-center gap-3">
            <Logo light={false} />
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EA] px-2.5 py-1 text-[11px] font-semibold text-[#E54911]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A1F] animate-pulse" />
              Meta Official
            </span>
          </div>

          {/* Desktop nav links with sliding glassy orange capsule */}
          <nav
            className="hidden items-center gap-0.5 md:flex"
            onMouseLeave={() => setHoveredHref(null)}
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const isHighlighted = hoveredHref ? hoveredHref === link.href : isActive;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onMouseEnter={() => setHoveredHref(link.href)}
                  onFocus={() => setHoveredHref(link.href)}
                  onBlur={() => setHoveredHref(null)}
                  className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors duration-200 ${
                    isHighlighted ? 'text-[#E54911]' : 'text-[#6B6864] hover:text-[#141210]'
                  }`}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="navbar-sliding-capsule"
                      transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                      className="absolute inset-0 -z-0 rounded-full border border-[#FF5A1F]/25 bg-[#FF5A1F]/14 backdrop-blur-md shadow-[0_4px_16px_rgba(255,90,31,0.16)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/login"
              className="px-3.5 py-1.5 text-[13px] font-semibold text-[#141210] transition-colors hover:text-[#FF5A1F]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-full bg-[#FF5A1F] px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#E54911] active:scale-[0.97]"
            >
              Start for Free
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(20,18,16,0.08)] bg-[#FAF8F5] text-[#141210] md:hidden active:scale-95 transition ${dark ? '' : ''}`}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[55] bg-[#141210]/35 backdrop-blur-sm md:hidden"
              aria-hidden="true"
            />
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-3 top-[78px] z-[60] rounded-3xl border border-[rgba(20,18,16,0.08)] bg-white p-5 shadow-2xl md:hidden"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                        active
                          ? 'bg-[#FF5A1F] text-white'
                          : 'text-[#141210] hover:bg-[#FFF0EA] hover:text-[#E54911]'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <div className="mt-4 grid gap-2 pt-3 border-t border-[rgba(20,18,16,0.08)]">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-[#141210] bg-white py-2.5 text-center text-sm font-semibold text-[#141210] transition hover:bg-[#141210] hover:text-white"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-[#FF5A1F] py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#E54911]"
                  >
                    Start for Free
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
