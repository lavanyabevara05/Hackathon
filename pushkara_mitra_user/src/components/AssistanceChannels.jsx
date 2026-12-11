import React from 'react';
import {
  Globe,
  MessageCircle,
  PhoneCall,
  ArrowRight,
  Languages,
  Check,
} from 'lucide-react';
import { LANGUAGES } from '../data/translations';

export default function AssistanceChannels({ t, lang, setLang }) {
  const ac = t.assistance;
  const ls = t.languagesSection;

  const cardIcons = {
    website: Globe,
    whatsapp: MessageCircle,
    phone: PhoneCall,
  };

  const cardTargets = {
    website: 'voice-assistant',
    whatsapp: 'system-workflow',
    phone: 'system-workflow',
  };

  const cardAccents = {
    website: 'from-saffron-500 to-marigold-500 text-white',
    whatsapp: 'from-godavari-600 to-godavari-700 text-white',
    phone: 'from-espresso-800 to-saffron-800 text-white',
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* How Pushkara Mitra Helps You */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block px-3.5 py-1 rounded-full bg-marigold-100 text-saffron-800 text-xs font-bold uppercase tracking-wide mb-3">
              {ac.eyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">
              {ac.title}
            </h2>
            <p className="text-espresso-700 mt-2.5 text-base sm:text-lg">
              {ac.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ac.cards.map((card) => {
              const Icon = cardIcons[card.id] || Globe;
              return (
                <div
                  key={card.id}
                  className="bg-white rounded-3xl border border-sandstone-200 shadow-card hover:shadow-soft transition-all p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <div
                        className={`w-13 h-13 w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-sm ${cardAccents[card.id]}`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="px-3 py-1 rounded-full bg-sandstone-100 text-espresso-800 text-xs font-bold">
                        {card.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-espresso-900 mb-2">
                      {card.title}
                    </h3>
                    <p className="text-sm sm:text-base text-espresso-700 leading-relaxed mb-4">
                      {card.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-sandstone-200 space-y-3">
                    <div className="text-xs font-semibold text-saffron-800 bg-saffron-50 border border-saffron-100 rounded-xl px-3 py-2">
                      {card.placeholderNote}
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollTo(cardTargets[card.id])}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sandstone-100 hover:bg-saffron-600 hover:text-white text-espresso-900 text-sm font-bold transition-colors"
                    >
                      {card.action}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Supported Languages Banner */}
        <div className="bg-gradient-to-r from-saffron-50 via-marigold-50 to-godavari-50 rounded-3xl border border-saffron-200 p-6 sm:p-9 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-card">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-saffron-800 mb-2">
              <Languages className="w-4 h-4" />
              {ls.eyebrow}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900">
              {ls.title}
            </h3>
            <p className="text-sm sm:text-base text-espresso-700 mt-1.5">
              {ls.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
            {LANGUAGES.map((l) => {
              const active = lang === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`px-5 py-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                    active
                      ? 'bg-saffron-600 text-white border-saffron-600 shadow-md'
                      : 'bg-white text-espresso-900 border-sandstone-200 hover:border-saffron-400'
                  }`}
                >
                  <div>
                    <div className="text-base font-extrabold">{l.nativeLabel}</div>
                    <div
                      className={`text-xs ${
                        active ? 'text-saffron-100' : 'text-espresso-700'
                      }`}
                    >
                      {l.label}
                    </div>
                  </div>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
