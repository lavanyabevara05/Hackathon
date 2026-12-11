import { Link } from 'react-router-dom';
import { Globe, CheckCircle2, ArrowRight, Mic, ShieldAlert } from 'lucide-react';
import HeroSection from '../components/HeroSection';
import FestivalIntroduction from '../components/FestivalIntroduction';
import { useLanguage } from '../hooks/useLanguage';
import { SUPPORTED_LANGUAGES } from '../utils/languages';
import { UI_TRANSLATIONS } from '../data/translations';

export default function Home() {
  const { language, setLanguage } = useLanguage();
  const langCopy = (UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en).languages;

  return (
    <div className="festival-pattern">
      {/* 1. Full-Width Hero Section */}
      <HeroSection />

      {/* 2. Short Introduction to Godavari Pushkaralu */}
      <FestivalIntroduction />

      {/* 3. Supported Languages & Portal Entry */}
      <section className="festival-pattern border-b border-sandstone-200 py-12 sm:py-16">
        <div className="page-container space-y-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-deepteal-200 bg-deepteal-50 px-3.5 py-1 text-xs font-semibold text-deepteal-800">
              <Globe className="h-3.5 w-3.5" />
              {langCopy.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-stone-900 sm:text-4xl">
              {langCopy.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
              {langCopy.subtitle}
            </p>
          </div>

          <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUPPORTED_LANGUAGES.map((item) => {
              const selected = item.code === language;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  className={`flex flex-col items-center justify-center rounded-2xl border p-5 text-center transition-all ${
                    selected
                      ? 'border-saffron-500 bg-white shadow-soft ring-2 ring-saffron-200'
                      : 'border-sandstone-200 bg-white/80 hover:border-deepteal-300 hover:bg-white'
                  }`}
                >
                  <span className="text-xl font-bold text-stone-900">{item.nativeName}</span>
                  <span className="mt-1 text-xs font-medium text-stone-500">{item.name}</span>
                  {selected && (
                    <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-deepteal-50 px-2.5 py-0.5 text-[11px] font-bold text-deepteal-800">
                      <CheckCircle2 className="h-3 w-3 text-deepteal-700" />
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Balanced Action Strip */}
          <div className="grid gap-5 pt-2 md:grid-cols-2">
            <Link
              to="/login"
              className="card-clean flex items-center justify-between gap-4 border-sandstone-200 p-6 group"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-deepteal-50 text-deepteal-700 ring-1 ring-deepteal-200">
                  <Mic className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    Volunteer &amp; Admin AI Voice Portal
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-600">
                    4-language voice assistant (Telugu, Tamil, English &amp; Hindi) with English transcription &amp; audio replay
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-stone-400 transition-transform group-hover:translate-x-1 group-hover:text-deepteal-700" />
            </Link>

            <Link
              to="/emergency"
              className="card-clean flex items-center justify-between gap-4 border-sandstone-200 p-6 group"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 ring-1 ring-rose-200">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    Emergency &amp; Medical Contacts
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-600">
                    Quick access to verified medical camps, ambulance services, and river safety contacts
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-stone-400 transition-transform group-hover:translate-x-1 group-hover:text-rose-700" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
