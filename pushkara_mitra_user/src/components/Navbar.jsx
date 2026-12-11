import React, { useState } from 'react';
import { Globe, Menu, X, Sparkles } from 'lucide-react';
import { LANGUAGES } from '../data/translations';

export default function Navbar({ t, lang, setLang }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: t.nav.home, href: '#home' },
    { label: t.nav.assistant, href: '#voice-assistant' },
    { label: t.nav.info, href: '#pilgrim-info' },
    { label: t.nav.helpdesk, href: '#helpdesk-support' },
    { label: t.nav.about, href: '#system-workflow' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sandstone-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
        {/* Brand */}
        <a href="#home" className="flex items-center gap-3 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-saffron-600 via-saffron-500 to-marigold-500 text-white flex items-center justify-center font-serif font-bold text-xl shadow-sm group-hover:scale-105 transition-transform">
            P
          </div>
          <div>
            <div className="font-extrabold tracking-tight text-espresso-900 text-base sm:text-lg leading-none">
              PUSHKARA MITRA
            </div>
            <div className="text-[11px] font-semibold text-saffron-700 mt-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-marigold-600" />
              Godavari Pushkaralu 2027
            </div>
          </div>
        </a>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-espresso-700">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-saffron-600 transition-colors py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Language Selector */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <Globe className="w-4 h-4 text-saffron-600" />
          <div
            className="inline-flex rounded-xl bg-sandstone-100 p-1 border border-sandstone-200"
            role="group"
            aria-label="Language selector"
          >
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  lang === l.code
                    ? 'bg-saffron-600 text-white shadow-sm'
                    : 'text-espresso-700 hover:text-espresso-900'
                }`}
              >
                {l.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2.5 rounded-xl border border-sandstone-200 text-espresso-800 hover:bg-sandstone-100"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-sandstone-200 bg-white px-4 py-4 space-y-3 shadow-lg">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-base font-semibold text-espresso-800 hover:bg-saffron-50 hover:text-saffron-700"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-sandstone-200">
            <div className="text-xs font-bold uppercase tracking-wider text-espresso-700 mb-2 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-saffron-600" />
              Language / భాష / भाषा
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    setLang(l.code);
                    setMobileOpen(false);
                  }}
                  className={`py-2.5 rounded-xl text-sm font-bold border transition-all ${
                    lang === l.code
                      ? 'bg-saffron-600 text-white border-saffron-600 shadow-sm'
                      : 'bg-sandstone-50 text-espresso-800 border-sandstone-200'
                  }`}
                >
                  {l.nativeLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
