import { useEffect, useState } from 'react';
import {
  PhoneCall,
  MapPin,
  Clock,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Siren,
} from 'lucide-react';
import { fetchEmergencyServices } from '../../services/adminService';
import { useNotifications } from '../../context/NotificationContext';
import Loading from '../../components/common/Loading';
import { EMERGENCY_SERVICE_TYPES, extractTelHref } from '../../utils/constants';

export default function VolunteerEmergency() {
  const { lastEvent } = useNotifications();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serviceType, setServiceType] = useState('all');
  const [verification, setVerification] = useState('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const loadEmergency = async () => {
    setLoading(true);
    try {
      const res = await fetchEmergencyServices({
        service_type: serviceType === 'all' ? undefined : serviceType,
        verification_status: verification === 'all' ? undefined : verification,
        search: search || undefined,
      });
      setEntries(res.entries || []);
      setError('');
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load emergency services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmergency();
  }, [serviceType, verification, lastEvent]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-700">
              <Siren className="h-4 w-4" />
              <span>Emergency Services Directory</span>
            </div>
            <h2 className="text-xl font-extrabold text-stone-900">
              Verified Emergency Contacts &amp; Medical Help
            </h2>
            <p className="text-xs text-stone-700 sm:text-sm">
              Tap any phone number below to dial directly. Records marked SAMPLE / UNVERIFIED await official festival confirmation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href="tel:112"
              className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-800"
            >
              <PhoneCall className="h-4 w-4" />
              Call 112 (Emergency)
            </a>
            <a
              href="tel:108"
              className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-white px-4 py-2.5 text-xs font-bold text-red-800 hover:bg-red-50"
            >
              <PhoneCall className="h-4 w-4" />
              Call 108 (Ambulance)
            </a>
          </div>
        </div>
      </div>

      <div className="card-clean flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadEmergency()}
            placeholder="Search ambulance, hospital, medical camp, police..."
            className="input-clean pl-9"
          />
        </div>
        <select
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
          className="input-clean w-auto"
        >
          <option value="all">All Emergency Types</option>
          {EMERGENCY_SERVICE_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={verification}
          onChange={(e) => setVerification(e.target.value)}
          className="input-clean w-auto"
        >
          <option value="all">All Statuses</option>
          <option value="verified">Verified Only</option>
          <option value="unverified">Sample / Unverified</option>
        </select>
        <button type="button" onClick={loadEmergency} className="btn-teal px-4 py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <Loading label="Loading emergency services..." />
      ) : entries.length === 0 ? (
        <div className="card-clean p-8 text-center text-sm text-stone-500">
          No emergency contacts match the selected filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {entries.map((item) => {
            const telHref = extractTelHref(item.contact_number);
            return (
              <div key={item.emergency_id} className="card-clean flex flex-col justify-between gap-4 p-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800 border border-rose-200">
                      {item.service_type}
                    </span>
                    {item.verification_status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        <AlertTriangle className="h-3 w-3" /> SAMPLE / UNVERIFIED
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-extrabold text-stone-900">{item.title}</h3>
                  {item.description && (
                    <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">
                      {item.description}
                    </p>
                  )}

                  <div className="space-y-1.5 pt-1 text-xs text-stone-600">
                    {item.location && (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-deepteal-700" />
                        <span>{item.location}{item.address ? ` — ${item.address}` : ''}</span>
                      </p>
                    )}
                    {item.timings && (
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-saffron-600" />
                        <span>{item.timings}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sandstone-100 pt-3">
                  <span className="text-sm font-extrabold text-godavari-900">
                    {item.contact_number}
                  </span>
                  {telHref && (
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      Call Now
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
