import React from 'react';
import { Mic, Compass, Sparkles, ArrowRight, Info } from 'lucide-react';

export default function HeroSection({ t }) {
  const h = t.hero;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="pt-5 pb-10 sm:pt-7 sm:pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Reference-1 Inspired Rounded Panoramic Hero Frame */}
        <div className="relative rounded-[28px] overflow-hidden shadow-soft border-4 border-white bg-espresso-900">
          {/* Background Image from Reference 1 */}
          <div className="relative min-h-[470px] sm:min-h-[520px] lg:min-h-[560px] w-full flex items-end">
            <img
              src="/images/hero-ghat.jpg"
              alt="Devotees gathered along the golden sunlit river ghats"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            {/* Warm Golden + Dark Scrim ensuring crisp readability & clean overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-espresso-900/95 via-espresso-900/55 to-saffron-900/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-espresso-900/90 via-espresso-900/45 to-transparent" />

            {/* Foreground Content */}
            <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-marigold-400/95 text-espresso-900 text-xs font-extrabold tracking-wide uppercase shadow-sm mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  {h.badge}
                </span>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.08] drop-shadow-sm">
                  {h.title}
                </h1>

                <p className="mt-2.5 text-lg sm:text-xl font-semibold text-marigold-200">
                  {h.tagline}
                </p>

                <p className="mt-3.5 text-sm sm:text-base text-sandstone-100/95 leading-relaxed max-w-xl">
                  {h.intro}
                </p>

                {/* Primary CTAs */}
                <div className="mt-6 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => scrollToSection('voice-assistant')}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-saffron-500 to-marigold-500 hover:from-saffron-600 hover:to-marigold-600 text-espresso-900 font-extrabold text-sm sm:text-base shadow-glow transition-all hover:-translate-y-0.5"
                  >
                    <Mic className="w-5 h-5" />
                    {h.ctaAssistant}
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('pilgrim-info')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/95 hover:bg-white text-espresso-900 font-bold text-sm sm:text-base shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <Compass className="w-5 h-5 text-saffron-600" />
                    {h.ctaInfo}
                  </button>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 text-xs text-sandstone-200/90 bg-espresso-900/60 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-white/10">
                  <Info className="w-3.5 h-3.5 text-marigold-300 shrink-0" />
                  <span>{h.notice}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reference-1 Inspired Bottom Pill Navigation Strip */}
        <div className="mt-5 bg-white rounded-2xl border border-sandstone-200 shadow-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {h.quickPills.map((pill, idx) => (
              <button
                key={pill.label}
                type="button"
                onClick={() => scrollToSection(pill.target)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                  idx === 0
                    ? 'border-saffron-400 bg-saffron-50 text-saffron-800'
                    : 'border-sandstone-200 bg-sandstone-50/70 text-espresso-800 hover:border-saffron-300 hover:bg-saffron-50/60'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('voice-assistant')}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-saffron-600 to-marigold-600 text-white text-xs sm:text-sm font-bold shadow-sm hover:opacity-95 transition-opacity"
          >
            <Sparkles className="w-4 h-4" />
            {h.ctaAssistant}
          </button>
        </div>
      </div>
    </section>
  );
}
