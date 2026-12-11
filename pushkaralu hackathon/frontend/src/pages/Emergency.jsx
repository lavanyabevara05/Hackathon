import { useEffect, useState } from 'react';
import { AlertTriangle, PhoneCall, MapPin, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import api from '../services/api';
import { extractTelHref } from '../utils/constants';

export default function Emergency() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/public/emergency')
      .then((res) => {
        if (active) setEntries(res.data?.entries || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-white py-10 sm:py-14">
      <div className="page-container space-y-10">
        <section className="rounded-2xl border border-red-200 bg-red-50/70 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-700">
                <AlertTriangle className="h-4 w-4" />
                <span>Emergency Pilgrim Assistance</span>
              </div>
              <h1 className="text-3xl font-bold text-stone-900">Emergency &amp; Medical Help</h1>
              <p className="text-sm leading-relaxed text-stone-700">
                For immediate medical or river-safety emergencies at Godavari Pushkaralu, contact the nearest uniformed Volunteer Help Booth or dial India&apos;s official emergency numbers.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a href="tel:112" className="inline-flex items-center gap-2 rounded-full bg-red-700 px-5 py-3 text-sm font-bold text-white hover:bg-red-800">
                <PhoneCall className="h-4 w-4" />
                Dial 112 (Emergency)
              </a>
              <a href="tel:108" className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-white px-5 py-3 text-sm font-bold text-red-800 hover:bg-red-50">
                <PhoneCall className="h-4 w-4" />
                Dial 108 (Ambulance)
              </a>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-stone-900">Medical Camps &amp; Emergency Posts</h2>
          {loading ? (
            <div className="card-clean p-6 text-sm text-stone-600">Loading emergency records...</div>
          ) : entries.length === 0 ? (
            <div className="card-clean p-6 text-sm text-stone-600">
              Official Pushkaralu festival-specific helpline numbers will appear here once verified by administrators.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {entries.map((item) => {
                const telHref = extractTelHref(item.contact_number);
                return (
                  <div key={item.emergency_id || item.entry_id} className="card-clean space-y-2.5 p-6">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {item.service_type && (
                          <span className="mb-1 inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 border border-rose-200">
                            {item.service_type}
                          </span>
                        )}
                        <h3 className="text-base font-bold text-stone-900">{item.title}</h3>
                      </div>
                      {item.verification_status === 'verified' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          SAMPLE / UNVERIFIED
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-stone-600">{item.description}</p>
                    {telHref ? (
                      <a
                        href={telHref}
                        className="inline-flex items-center gap-2 text-sm font-extrabold text-red-700 hover:underline"
                      >
                        <PhoneCall className="h-4 w-4 shrink-0" />
                        <span>{item.contact_number}</span>
                      </a>
                    ) : (
                      <p className="flex items-center gap-2 text-xs font-semibold text-deepteal-800">
                        <PhoneCall className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.contact_number}</span>
                      </p>
                    )}
                    {item.location && (
                      <p className="flex items-center gap-2 text-xs text-stone-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.location}</span>
                      </p>
                    )}
                    {item.timings && (
                      <p className="flex items-center gap-2 text-xs text-stone-500">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.timings}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card-clean p-6">
          <div className="flex items-start gap-3 text-sm text-stone-700">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-saffron-600" />
            <div>
              <p className="font-semibold text-stone-900">Safety Policy</p>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Pushkaralu Sahayak never fabricates emergency numbers or ghat locations. All unverified demonstration placeholders are explicitly tagged SAMPLE / UNVERIFIED until confirmed by authorized festival administrators.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
