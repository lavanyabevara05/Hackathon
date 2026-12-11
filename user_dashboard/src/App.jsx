import React, { useState } from 'react';
import { Globe, Menu, X, ShieldCheck } from 'lucide-react';
import { LANGUAGES, translations } from './data/translations';
import HelpdeskDashboard from './components/HelpdeskDashboard';
import SystemWorkflow from './components/SystemWorkflow';
import Footer from './components/Footer';

export default function App() {
  const [lang, setLang] = useState('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = translations[lang];

  return (
    <div className="min-h-screen flex flex-col bg-sandstone-50 bg-sacred-pattern">
      {/* Volunteer Portal Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sandstone-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#helpdesk" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-saffron-600 to-marigold-500 text-white flex items-center justify-center font-serif font-bold text-xl shadow-sm">
              P
            </div>
            <div>
              <div className="font-extrabold tracking-tight text-espresso-900 text-base leading-none">
                PUSHKARA MITRA
              </div>
              <div className="text-[11px] font-semibold text-saffron-700 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Volunteer & Admin Helpdesk Portal
              </div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-espresso-700">
            <a href="#helpdesk" className="hover:text-saffron-700 transition-colors">
              {t.nav.helpdesk}
            </a>
            <a href="#system-workflow" className="hover:text-saffron-700 transition-colors">
              {t.nav.about}
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <Globe className="w-4 h-4 text-saffron-600" />
            <div className="inline-flex rounded-xl bg-sandstone-100 p-1 border border-sandstone-200">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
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

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl border border-sandstone-200 text-espresso-800"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-sandstone-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-semibold">
              <a
                href="#helpdesk"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-sandstone-100"
              >
                {t.nav.helpdesk}
              </a>
              <a
                href="#system-workflow"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-sandstone-100"
              >
                {t.nav.about}
              </a>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-sandstone-200">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold ${
                    lang === l.code
                      ? 'bg-saffron-600 text-white'
                      : 'bg-sandstone-100 text-espresso-800'
                  }`}
                >
                  {l.nativeLabel}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <HelpdeskDashboard t={t} lang={lang} />
        <SystemWorkflow t={t} />
      </main>

      <Footer t={t} isVolunteerPortal />
    </div>
  );
}
