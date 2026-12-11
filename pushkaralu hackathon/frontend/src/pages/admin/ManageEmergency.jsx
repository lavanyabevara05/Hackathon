import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  createEmergencyService,
  deleteEmergencyService,
  fetchAdminEmergencyServices,
  updateEmergencyService,
} from '../../services/adminService';
import Loading from '../../components/common/Loading';
import { EMERGENCY_SERVICE_TYPES, extractTelHref } from '../../utils/constants';

const EMPTY_EMG = {
  title: '',
  service_type: EMERGENCY_SERVICE_TYPES[0],
  contact_number: '',
  description: '',
  location: '',
  address: '',
  timings: '24x7',
  verification_status: 'verified',
  is_sample: false,
};

export default function ManageEmergency() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serviceType, setServiceType] = useState('all');
  const [verification, setVerification] = useState('all');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [modalMode, setModalMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EMG);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminEmergencyServices({
        service_type: serviceType === 'all' ? undefined : serviceType,
        verification_status: verification === 'all' ? undefined : verification,
        search: search || undefined,
      });
      setEntries(res.entries || []);
    } catch {
      setError('Failed to load emergency services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, [serviceType, verification]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!form.title.trim() || !form.contact_number.trim()) {
      setError('Service title and contact number are required.');
      return;
    }
    try {
      if (modalMode === 'create') {
        await createEmergencyService(form);
        setNotice('Emergency service added and broadcast to active volunteers.');
      } else {
        await updateEmergencyService(editingId, form);
        setNotice('Emergency service updated and synced with volunteer dashboards.');
      }
      setModalMode(null);
      loadEntries();
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to save emergency service.');
    }
  };

  const handleToggleVerify = async (item) => {
    const nextStatus = item.verification_status === 'verified' ? 'unverified' : 'verified';
    try {
      await updateEmergencyService(item.emergency_id, {
        verification_status: nextStatus,
        is_sample: nextStatus !== 'verified' ? item.is_sample : false,
      });
      setNotice(`Marked "${item.title}" as ${nextStatus}.`);
      loadEntries();
    } catch {
      setError('Failed to update verification status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete emergency entry "${item.title}"?`)) return;
    try {
      await deleteEmergencyService(item.emergency_id);
      setNotice(`Deleted "${item.title}".`);
      loadEntries();
    } catch {
      setError('Failed to delete emergency entry.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="card-clean flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadEntries()}
              placeholder="Search emergency contacts, hospitals, camps..."
              className="input-clean pl-9"
            />
          </div>
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className="input-clean w-auto">
            <option value="all">All Service Types</option>
            {EMERGENCY_SERVICE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select value={verification} onChange={(e) => setVerification(e.target.value)} className="input-clean w-auto">
            <option value="all">All Verification</option>
            <option value="verified">Verified</option>
            <option value="unverified">Sample / Unverified</option>
          </select>
          <button type="button" onClick={loadEntries} className="btn-outline px-3.5 py-2 text-xs">
            Filter
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_EMG);
            setError('');
            setModalMode('create');
          }}
          className="btn-teal px-4 py-2 text-xs"
        >
          <Plus className="h-4 w-4" />
          Add Emergency Service
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      {error && !modalMode && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <Loading label="Loading emergency records..." />
      ) : entries.length === 0 ? (
        <div className="card-clean p-8 text-center text-sm text-stone-500">
          No emergency records found.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((item) => {
            const telHref = extractTelHref(item.contact_number);
            return (
              <div key={item.emergency_id} className="card-clean space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-700">
                      {item.emergency_id}
                    </span>
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                      {item.service_type}
                    </span>
                    {item.verification_status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        <AlertTriangle className="h-3.5 w-3.5" /> SAMPLE / UNVERIFIED
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleVerify(item)}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {item.verification_status === 'verified' ? 'Unverify' : 'Mark Verified'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.emergency_id);
                        setForm({
                          title: item.title || '',
                          service_type: item.service_type || EMERGENCY_SERVICE_TYPES[0],
                          contact_number: item.contact_number || '',
                          description: item.description || '',
                          location: item.location || '',
                          address: item.address || '',
                          timings: item.timings || '24x7',
                          verification_status: item.verification_status || 'unverified',
                          is_sample: Boolean(item.is_sample),
                        });
                        setError('');
                        setModalMode('edit');
                      }}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="btn-outline px-3 py-1.5 text-xs text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-stone-900">{item.title}</h3>
                {item.description && (
                  <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">{item.description}</p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-stone-600">
                  {telHref ? (
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 font-extrabold text-red-700 hover:underline"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      {item.contact_number}
                    </a>
                  ) : (
                    <span><strong>Contact:</strong> {item.contact_number}</span>
                  )}
                  {item.location && <span><strong>Location:</strong> {item.location}</span>}
                  {item.timings && <span><strong>Timings:</strong> {item.timings}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-stone-900/50 p-4">
          <form onSubmit={handleSave} className="my-8 w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl space-y-3.5">
            <h3 className="text-lg font-bold text-stone-900">
              {modalMode === 'create' ? 'Add Emergency Service' : 'Edit Emergency Service'}
            </h3>
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Service Title (e.g., Pushkar Ghat Ambulance Post)"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="input-clean"
              />
              <select
                value={form.service_type}
                onChange={(e) => setForm((p) => ({ ...p, service_type: e.target.value }))}
                className="input-clean"
              >
                {EMERGENCY_SERVICE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Emergency Contact Number (e.g., 108 or +91-...)"
                value={form.contact_number}
                onChange={(e) => setForm((p) => ({ ...p, contact_number: e.target.value }))}
                className="input-clean"
              />
              <select
                value={form.verification_status}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    verification_status: e.target.value,
                    is_sample: e.target.value !== 'verified',
                  }))
                }
                className="input-clean"
              >
                <option value="verified">Verified</option>
                <option value="unverified">Sample / Unverified</option>
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Service description and emergency guidance..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="input-clean"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Location / Ghat Sector"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="input-clean"
              />
              <input
                type="text"
                placeholder="Timings (e.g., 24x7)"
                value={form.timings}
                onChange={(e) => setForm((p) => ({ ...p, timings: e.target.value }))}
                className="input-clean"
              />
            </div>
            <input
              type="text"
              placeholder="Address / Landmark"
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              className="input-clean"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalMode(null)} className="btn-outline px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-teal px-5 py-2 text-xs">
                Save Emergency Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
