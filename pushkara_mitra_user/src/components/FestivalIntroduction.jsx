import React from 'react';
import { Calendar, MapPin, Clock, Sun } from 'lucide-react';

export default function FestivalIntroduction({ t }) {
  const fi = t.festivalIntro;
  const icons = [Calendar, MapPin, Clock];

  return (
    <section id="festival-intro" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-sandstone-200 shadow-soft p-6 sm:p-10 lg:p-12 relative overflow-hidden">
          {/* Subtle decorative corner glow */}
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-saffron-100/60 blur-2xl pointer-events-none" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-saffron-100 text-saffron-800 text-xs font-bold uppercase tracking-wide">
                <Sun className="w-3.5 h-3.5" />
                {fi.eyebrow}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">
                {fi.title}
              </h2>
              <p className="text-espresso-700 text-base sm:text-lg leading-relaxed">
                {fi.p1}
              </p>
              <p className="text-espresso-700 text-base leading-relaxed">
                {fi.p2}
              </p>
            </div>

            <div className="lg:col-span-5 space-y-3.5">
              {fi.placeholders.map((item, idx) => {
                const Icon = icons[idx] || Calendar;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-sandstone-200 bg-sandstone-50/80 p-4 flex items-start gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-saffron-500 to-marigold-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-saffron-800">
                        {item.label}
                      </div>
                      <div className="text-sm font-semibold text-espresso-900 mt-0.5">
                        {item.value}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
