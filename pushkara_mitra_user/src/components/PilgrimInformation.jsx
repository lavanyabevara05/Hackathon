import React, { useMemo, useState } from 'react';
import {
  Waves,
  HeartPulse,
  Bus,
  ParkingCircle,
  Utensils,
  Droplets,
  Sparkles,
  LifeBuoy,
  Search,
  MapPin,
  ArrowRight,
  X,
  MessageSquareText,
  Info,
} from 'lucide-react';
import { FACILITIES } from '../data/mockData';

const ICON_MAP = {
  Waves,
  HeartPulse,
  Bus,
  ParkingCircle,
  Utensils,
  Droplets,
  Sparkles,
  LifeBuoy,
};

const COLOR_STYLES = {
  saffron: 'bg-saffron-100 text-saffron-700 border-saffron-200',
  rose: 'bg-rose-100 text-rose-700 border-rose-200',
  teal: 'bg-godavari-100 text-godavari-700 border-godavari-200',
  amber: 'bg-marigold-100 text-saffron-800 border-marigold-200',
};

export default function PilgrimInformation({ t, lang, onAskAssistant }) {
  const pi = t.pilgrimInfo;
  const [search, setSearch] = useState('');
  const [selectedFacility, setSelectedFacility] = useState(null);

  const filteredFacilities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return FACILITIES;
    return FACILITIES.filter((item) => {
      const title = item.title[lang].toLowerCase();
      const desc = item.shortDesc[lang].toLowerCase();
      const enTitle = item.title.en.toLowerCase();
      return title.includes(q) || desc.includes(q) || enTitle.includes(q);
    });
  }, [search, lang]);

  return (
    <section id="pilgrim-info" className="py-14 sm:py-18">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Heading + Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-godavari-100 text-godavari-800 text-xs font-bold uppercase tracking-wide mb-3">
              {pi.eyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">
              {pi.title}
            </h2>
            <p className="text-espresso-700 mt-2 text-base sm:text-lg">
              {pi.subtitle}
            </p>
          </div>

          <div className="relative w-full lg:w-96">
            <Search className="w-5 h-5 text-espresso-700/70 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={pi.searchPlaceholder}
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl border border-sandstone-300 bg-white text-sm sm:text-base text-espresso-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-saffron-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-sandstone-100 text-espresso-700"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 8 Facility Cards Grid */}
        {filteredFacilities.length === 0 ? (
          <div className="bg-white rounded-3xl border border-sandstone-200 p-10 text-center text-espresso-700">
            <p className="text-base font-semibold">{pi.noResults}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredFacilities.map((fac) => {
              const Icon = ICON_MAP[fac.icon] || Waves;
              const badgeStyle = COLOR_STYLES[fac.color] || COLOR_STYLES.saffron;
              return (
                <div
                  key={fac.id}
                  className="bg-white rounded-3xl border border-sandstone-200 shadow-card hover:shadow-soft hover:-translate-y-0.5 transition-all p-6 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 ${badgeStyle}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-espresso-900 mb-2">
                      {fac.title[lang]}
                    </h3>
                    <p className="text-sm text-espresso-700 leading-relaxed mb-4">
                      {fac.shortDesc[lang]}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-sandstone-100 space-y-3">
                    <div className="text-[11px] font-semibold text-espresso-700/80">
                      {fac.placeholderMeta}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFacility(fac)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-50 hover:bg-saffron-600 text-saffron-800 hover:text-white border border-saffron-200 text-sm font-bold transition-colors"
                    >
                      {pi.viewDetails}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Map Placeholder Panel */}
        <div className="bg-white rounded-3xl border border-sandstone-200 shadow-soft overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-sandstone-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold mb-2">
                <Info className="w-3.5 h-3.5" />
                {pi.mapBadge}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900">
                {pi.mapTitle}
              </h3>
              <p className="text-sm sm:text-base text-espresso-700 mt-1 max-w-3xl">
                {pi.mapDesc}
              </p>
            </div>
          </div>

          {/* Stylized Illustrative Placeholder Map Canvas */}
          <div className="relative h-72 sm:h-80 bg-gradient-to-br from-sandstone-100 via-godavari-50/70 to-saffron-50/60 flex items-center justify-center p-6 overflow-hidden">
            {/* Illustrative river curve SVG */}
            <svg
              viewBox="0 0 1200 320"
              className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
              preserveAspectRatio="none"
            >
              <path
                d="M0,190 C260,110 480,260 760,170 C950,110 1090,155 1200,130 L1200,245 C1060,265 920,210 740,265 C460,340 240,200 0,275 Z"
                fill="#99f6e4"
              />
              <path
                d="M0,215 C260,135 480,285 760,195 C950,135 1090,180 1200,155"
                stroke="#0f766e"
                strokeWidth="3"
                strokeDasharray="8 8"
                fill="none"
              />
            </svg>

            <div className="relative z-10 max-w-xl w-full bg-white/95 backdrop-blur-sm rounded-2xl border border-sandstone-200 shadow-lg p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-saffron-100 text-saffron-700 flex items-center justify-center mx-auto">
                <MapPin className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-espresso-900">
                Godavari Pushkaralu 2027 Interactive Map Placeholder
              </h4>
              <p className="text-xs sm:text-sm text-espresso-700 leading-relaxed">
                No real ghat coordinates or facility locations are fabricated here. Once verified government GIS endpoints are connected, pilgrims can tap live pins for Bathing Ghats, Medical Camps, Drinking Water, Parking, and Help Centres.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1 text-xs font-semibold">
                <span className="px-3 py-1 rounded-full bg-saffron-50 text-saffron-800 border border-saffron-200">
                  Ghats (Placeholder)
                </span>
                <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                  Medical Camps (Placeholder)
                </span>
                <span className="px-3 py-1 rounded-full bg-godavari-50 text-godavari-800 border border-godavari-200">
                  Drinking Water (Placeholder)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Facility Details Modal */}
      {selectedFacility && (
        <div className="fixed inset-0 z-50 bg-espresso-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-sandstone-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-sandstone-50 border-b border-sandstone-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-saffron-100 text-saffron-700 flex items-center justify-center">
                  {React.createElement(
                    ICON_MAP[selectedFacility.icon] || Waves,
                    { className: 'w-5 h-5' }
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-espresso-900">
                    {selectedFacility.title[lang]}
                  </h3>
                  <p className="text-xs text-saffron-700 font-semibold">
                    {selectedFacility.placeholderMeta}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFacility(null)}
                className="p-2 rounded-xl hover:bg-sandstone-200 text-espresso-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm sm:text-base text-espresso-800 font-medium">
                {selectedFacility.shortDesc[lang]}
              </p>
              <ul className="space-y-2.5">
                {selectedFacility.details[lang].map((line, i) => (
                  <li
                    key={i}
                    className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3 text-sm text-espresso-700 leading-relaxed"
                  >
                    {line}
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedFacility(null)}
                  className="px-4 py-2.5 rounded-xl border border-sandstone-300 text-sm font-semibold text-espresso-700 hover:bg-sandstone-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const topic = selectedFacility.title[lang];
                    setSelectedFacility(null);
                    onAskAssistant?.(topic);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <MessageSquareText className="w-4 h-4" />
                  {pi.askAboutThis}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
