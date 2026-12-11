import { useEffect, useState } from 'react';
import { Search, MapPin, Clock, Phone, CheckCircle2, AlertTriangle } from 'lucide-react';
import { fetchSharedKnowledgeBase, fetchSharedLocations } from '../../services/adminService';
import Loading from '../../components/common/Loading';
import { CROWD_STATUS_META, KB_CATEGORIES } from '../../utils/constants';

export default function PushkaraluInfo() {
  const [entries, setEntries] = useState([]);
  const [locations, setLocations] = useState([]);
  const [category, setCategory] = useState('all');
  const [verification, setVerification] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadInfo = async () => {
    setLoading(true);
    try {
      const [kbRes, locRes] = await Promise.all([
        fetchSharedKnowledgeBase({
          category: category === 'all' ? undefined : category,
          verification_status: verification === 'all' ? undefined : verification,
          search: search || undefined,
        }),
        fetchSharedLocations(),
      ]);
      setEntries(kbRes.entries || []);
      setLocations(locRes.locations || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInfo();
  }, [category, verification]);

  return (
    <div className="space-y-6">
      <div className="card-clean flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadInfo()}
            placeholder="Search ghats, medical camps, water, routes..."
            className="input-clean pl-9"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-clean w-auto">
          <option value="all">All 14 Categories</option>
          {KB_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={verification} onChange={(e) => setVerification(e.target.value)} className="input-clean w-auto">
          <option value="all">All Verification</option>
          <option value="verified">Verified Only</option>
          <option value="unverified">Sample / Unverified</option>
        </select>
        <button type="button" onClick={loadInfo} className="btn-teal px-4 py-2 text-xs">
          Search
        </button>
      </div>

      {/* Location Cards */}
      {locations.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-extrabold text-godavari-900">Key Ghat &amp; Facility Locations</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {locations.map((loc) => {
              const crowd = CROWD_STATUS_META[loc.crowd_status] || CROWD_STATUS_META.normal;
              return (
                <div key={loc.location_id} className="card-clean p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-lg bg-godavari-50 px-2 py-0.5 text-[11px] font-bold text-godavari-800">
                      {loc.location_type}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${crowd.badge}`}>
                      {crowd.label}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-stone-900">{loc.name}</h3>
                  <p className="text-xs text-stone-600">{loc.zone}</p>
                  {loc.landmark && (
                    <p className="text-xs text-stone-500">Landmark: {loc.landmark}</p>
                  )}
                  <div className="pt-1">
                    {loc.verification_status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" /> SAMPLE / UNVERIFIED
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Knowledge Base Entries */}
      <div className="space-y-3">
        <h2 className="text-base font-extrabold text-godavari-900">
          Pushkaralu Knowledge Base ({entries.length})
        </h2>
        {loading ? (
          <Loading label="Loading Pushkaralu information..." />
        ) : entries.length === 0 ? (
          <div className="card-clean p-8 text-center text-sm text-stone-500">
            No knowledge base entries found.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {entries.map((entry) => (
              <div key={entry.entry_id} className="card-clean space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-deepteal-50 px-2.5 py-0.5 text-xs font-bold text-deepteal-800">
                    {entry.category}
                  </span>
                  {entry.verification_status === 'verified' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      <AlertTriangle className="h-3 w-3" /> SAMPLE / UNVERIFIED
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-stone-900">{entry.title}</h3>
                <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">{entry.description}</p>

                <div className="space-y-1.5 border-t border-sandstone-100 pt-2.5 text-xs text-stone-600">
                  {entry.location && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-deepteal-700" />
                      <span>{entry.location}</span>
                    </p>
                  )}
                  {entry.timings && (
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-saffron-600" />
                      <span>{entry.timings}</span>
                    </p>
                  )}
                  {entry.contact_number && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-godavari-700" />
                      <span>{entry.contact_number}</span>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
