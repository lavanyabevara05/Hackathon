import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import {
  createKnowledgeEntry,
  deleteKnowledgeEntry,
  fetchAdminKnowledgeBase,
  updateKnowledgeEntry,
} from '../../services/adminService';
import Loading from '../../components/common/Loading';
import { KB_CATEGORIES } from '../../utils/constants';

const EMPTY_KB = {
  title: '',
  category: KB_CATEGORIES[0],
  description: '',
  location: '',
  address: '',
  nearby_landmark: '',
  timings: '',
  contact_number: '',
  available_facilities: '',
  keywords: '',
  verification_status: 'verified',
  is_sample: false,
};

export default function ManageKnowledgeBase() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [verification, setVerification] = useState('all');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  const [modalMode, setModalMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_KB);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminKnowledgeBase({
        category: category === 'all' ? undefined : category,
        verification_status: verification === 'all' ? undefined : verification,
        search: search || undefined,
      });
      setEntries(res.entries || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, [category, verification]);

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      available_facilities: form.available_facilities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      keywords: form.keywords
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (modalMode === 'create') {
        await createKnowledgeEntry(payload);
        setNotice('Knowledge base record added.');
      } else {
        await updateKnowledgeEntry(editingId, payload);
        setNotice('Knowledge base record updated.');
      }
      setModalMode(null);
      loadEntries();
    } catch {
      setNotice('Failed to save knowledge base record.');
    }
  };

  const handleToggleVerify = async (entry) => {
    const nextStatus = entry.verification_status === 'verified' ? 'unverified' : 'verified';
    try {
      await updateKnowledgeEntry(entry.entry_id, {
        verification_status: nextStatus,
        is_sample: nextStatus !== 'verified' ? entry.is_sample : false,
      });
      setNotice(`Marked "${entry.title}" as ${nextStatus}.`);
      loadEntries();
    } catch {
      // ignore
    }
  };

  const handleDelete = async (entry) => {
    if (!window.confirm(`Delete knowledge entry "${entry.title}"?`)) return;
    try {
      await deleteKnowledgeEntry(entry.entry_id);
      setNotice('Knowledge entry deleted.');
      loadEntries();
    } catch {
      // ignore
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
              placeholder="Search knowledge base..."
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
            <option value="verified">Verified</option>
            <option value="unverified">Unverified / Sample</option>
          </select>
          <button type="button" onClick={loadEntries} className="btn-outline px-3.5 py-2 text-xs">
            Filter
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_KB);
            setModalMode('create');
          }}
          className="btn-teal px-4 py-2 text-xs"
        >
          <Plus className="h-4 w-4" />
          Add KB Entry
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <Loading label="Loading knowledge base..." />
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div key={entry.entry_id} className="card-clean space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-700">
                    {entry.entry_id}
                  </span>
                  <span className="rounded-full bg-godavari-50 px-2.5 py-0.5 text-xs font-bold text-godavari-800">
                    {entry.category}
                  </span>
                  {entry.verification_status === 'verified' ? (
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
                    onClick={() => handleToggleVerify(entry)}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {entry.verification_status === 'verified' ? 'Unverify' : 'Mark Verified'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(entry.entry_id);
                      setForm({
                        title: entry.title || '',
                        category: entry.category || KB_CATEGORIES[0],
                        description: entry.description || '',
                        location: entry.location || '',
                        address: entry.address || '',
                        nearby_landmark: entry.nearby_landmark || '',
                        timings: entry.timings || '',
                        contact_number: entry.contact_number || '',
                        available_facilities: (entry.available_facilities || []).join(', '),
                        keywords: (entry.keywords || []).join(', '),
                        verification_status: entry.verification_status || 'unverified',
                        is_sample: Boolean(entry.is_sample),
                      });
                      setModalMode('edit');
                    }}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry)}
                    className="btn-outline px-3 py-1.5 text-xs text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>

              <h3 className="text-base font-bold text-stone-900">{entry.title}</h3>
              <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">{entry.description}</p>
              <div className="flex flex-wrap gap-4 text-xs text-stone-500">
                {entry.location && <span><strong>Location:</strong> {entry.location}</span>}
                {entry.timings && <span><strong>Timings:</strong> {entry.timings}</span>}
                {entry.contact_number && <span><strong>Contact:</strong> {entry.contact_number}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-stone-900/50 p-4">
          <form onSubmit={handleSave} className="my-8 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-xl space-y-3.5">
            <h3 className="text-lg font-bold text-stone-900">
              {modalMode === 'create' ? 'Add Knowledge Base Entry' : 'Edit Knowledge Base Entry'}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="input-clean"
              />
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="input-clean"
              >
                {KB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Verified factual description..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="input-clean"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Location"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="input-clean"
              />
              <input
                type="text"
                placeholder="Address"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="input-clean"
              />
              <input
                type="text"
                placeholder="Nearby Landmark"
                value={form.nearby_landmark}
                onChange={(e) => setForm((p) => ({ ...p, nearby_landmark: e.target.value }))}
                className="input-clean"
              />
              <input
                type="text"
                placeholder="Timings"
                value={form.timings}
                onChange={(e) => setForm((p) => ({ ...p, timings: e.target.value }))}
                className="input-clean"
              />
              <input
                type="text"
                placeholder="Contact Number"
                value={form.contact_number}
                onChange={(e) => setForm((p) => ({ ...p, contact_number: e.target.value }))}
                className="input-clean"
              />
              <select
                value={form.verification_status}
                onChange={(e) => setForm((p) => ({ ...p, verification_status: e.target.value }))}
                className="input-clean"
              >
                <option value="verified">Verified (AI Enabled)</option>
                <option value="unverified">Unverified / Sample</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Available facilities (comma separated)"
              value={form.available_facilities}
              onChange={(e) => setForm((p) => ({ ...p, available_facilities: e.target.value }))}
              className="input-clean"
            />
            <input
              type="text"
              placeholder="Search keywords (comma separated)"
              value={form.keywords}
              onChange={(e) => setForm((p) => ({ ...p, keywords: e.target.value }))}
              className="input-clean"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalMode(null)} className="btn-outline px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-teal px-5 py-2 text-xs">
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
