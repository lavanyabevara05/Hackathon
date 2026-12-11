import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import {
  createLocation,
  deleteLocation,
  fetchAdminLocations,
  updateLocation,
} from '../../services/adminService';
import Loading from '../../components/common/Loading';
import { CROWD_STATUS_META } from '../../utils/constants';

const EMPTY_LOC = {
  name: '',
  zone: '',
  location_type: 'Bathing Ghat',
  address: '',
  landmark: '',
  timings: '',
  contact_number: '',
  crowd_status: 'normal',
  is_accessible: true,
  verification_status: 'verified',
  is_sample: false,
};

export default function ManageLocations() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [modalMode, setModalMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_LOC);

  const loadLocations = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminLocations({
        location_type: typeFilter === 'all' ? undefined : typeFilter,
        search: search || undefined,
      });
      setLocations(res.locations || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLocations();
  }, [typeFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === 'create') {
        await createLocation(form);
        setNotice('Location added.');
      } else {
        await updateLocation(editingId, form);
        setNotice('Location updated.');
      }
      setModalMode(null);
      loadLocations();
    } catch {
      setNotice('Failed to save location.');
    }
  };

  const handleDelete = async (loc) => {
    if (!window.confirm(`Delete location "${loc.name}"?`)) return;
    try {
      await deleteLocation(loc.location_id);
      setNotice('Location deleted.');
      loadLocations();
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
              onKeyDown={(e) => e.key === 'Enter' && loadLocations()}
              placeholder="Search locations, zones, landmarks..."
              className="input-clean pl-9"
            />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-clean w-auto">
            <option value="all">All Types</option>
            <option value="Bathing Ghat">Bathing Ghat</option>
            <option value="Medical Camp">Medical Camp</option>
            <option value="Food Centre">Food Centre</option>
            <option value="Parking Area">Parking Area</option>
            <option value="Shuttle Hub">Shuttle Hub</option>
            <option value="Help Centre">Help Centre</option>
          </select>
          <button type="button" onClick={loadLocations} className="btn-outline px-3.5 py-2 text-xs">
            Filter
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_LOC);
            setModalMode('create');
          }}
          className="btn-teal px-4 py-2 text-xs"
        >
          <Plus className="h-4 w-4" />
          Add Location
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <Loading label="Loading locations..." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {locations.map((loc) => {
            const crowd = CROWD_STATUS_META[loc.crowd_status] || CROWD_STATUS_META.normal;
            return (
              <div key={loc.location_id} className="card-clean space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-godavari-50 px-2.5 py-0.5 text-xs font-bold text-godavari-800">
                    {loc.location_type}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${crowd.badge}`}>
                    {crowd.label}
                  </span>
                </div>
                <h3 className="text-base font-bold text-stone-900">{loc.name}</h3>
                <p className="text-xs text-stone-600">{loc.zone} • {loc.address}</p>
                <div className="flex items-center justify-between pt-2 border-t border-sandstone-100">
                  {loc.verification_status === 'verified' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                      <AlertTriangle className="h-3.5 w-3.5" /> SAMPLE / UNVERIFIED
                    </span>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(loc.location_id);
                        setForm({ ...EMPTY_LOC, ...loc });
                        setModalMode('edit');
                      }}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(loc)}
                      className="btn-outline px-3 py-1.5 text-xs text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-3.5">
            <h3 className="text-lg font-bold text-stone-900">
              {modalMode === 'create' ? 'Add Location' : 'Edit Location'}
            </h3>
            <input
              type="text"
              required
              placeholder="Location Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-clean"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Zone (e.g. Zone A - Central)"
                value={form.zone}
                onChange={(e) => setForm((p) => ({ ...p, zone: e.target.value }))}
                className="input-clean"
              />
              <select
                value={form.location_type}
                onChange={(e) => setForm((p) => ({ ...p, location_type: e.target.value }))}
                className="input-clean"
              >
                <option value="Bathing Ghat">Bathing Ghat</option>
                <option value="Medical Camp">Medical Camp</option>
                <option value="Food Centre">Food Centre</option>
                <option value="Parking Area">Parking Area</option>
                <option value="Shuttle Hub">Shuttle Hub</option>
                <option value="Help Centre">Help Centre</option>
              </select>
              <select
                value={form.crowd_status}
                onChange={(e) => setForm((p) => ({ ...p, crowd_status: e.target.value }))}
                className="input-clean"
              >
                <option value="low">Low Crowd</option>
                <option value="normal">Normal</option>
                <option value="moderate">Moderate</option>
                <option value="high">High Crowd</option>
                <option value="closed">Closed</option>
              </select>
              <select
                value={form.verification_status}
                onChange={(e) => setForm((p) => ({ ...p, verification_status: e.target.value }))}
                className="input-clean"
              >
                <option value="verified">Verified</option>
                <option value="unverified">Sample / Unverified</option>
              </select>
            </div>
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
              value={form.landmark}
              onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
              className="input-clean"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalMode(null)} className="btn-outline px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-teal px-5 py-2 text-xs">
                Save Location
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
