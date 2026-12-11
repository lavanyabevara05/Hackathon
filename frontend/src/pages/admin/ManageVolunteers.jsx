import { useEffect, useState } from 'react';
import {
  UserPlus,
  Search,
  Pencil,
  KeyRound,
  Trash2,
  Power,
  Activity,
  AlertCircle,
} from 'lucide-react';
import {
  createVolunteer,
  deleteVolunteer,
  fetchVolunteerActivity,
  fetchVolunteers,
  resetVolunteerPassword,
  updateVolunteer,
} from '../../services/adminService';
import Loading from '../../components/common/Loading';
import { formatDateTime } from '../../utils/formatDate';

const EMPTY_FORM = {
  name: '',
  email: '',
  username: '',
  password: '',
  phone: '',
  assigned_location: '',
  is_active: true,
};

export default function ManageVolunteers() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [resetModal, setResetModal] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [activityModal, setActivityModal] = useState(null);

  const loadVolunteers = async () => {
    setLoading(true);
    try {
      const res = await fetchVolunteers({
        search: search || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setVolunteers(res.volunteers || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVolunteers();
  }, [statusFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      if (modalMode === 'create') {
        await createVolunteer(form);
        setNotice('Volunteer account created successfully.');
      } else {
        const { password, ...rest } = form;
        await updateVolunteer(editingId, rest);
        setNotice('Volunteer details updated.');
      }
      setModalMode(null);
      setForm(EMPTY_FORM);
      loadVolunteers();
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to save volunteer.');
    }
  };

  const handleToggleActive = async (vol) => {
    try {
      await updateVolunteer(vol.user_id, { is_active: !vol.is_active });
      setNotice(`Volunteer ${vol.name} ${vol.is_active ? 'deactivated' : 'activated'}.`);
      loadVolunteers();
    } catch {
      // ignore
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetModal || newPassword.length < 6) return;
    try {
      await resetVolunteerPassword(resetModal.user_id, newPassword);
      setNotice(`Password reset for ${resetModal.name}.`);
      setResetModal(null);
      setNewPassword('');
    } catch (err) {
      setError(err?.response?.data?.detail || 'Password reset failed.');
    }
  };

  const handleDelete = async (vol) => {
    if (!window.confirm(`Delete volunteer account "${vol.name}" (${vol.username})?`)) return;
    try {
      await deleteVolunteer(vol.user_id);
      setNotice(`Deleted volunteer ${vol.name}.`);
      loadVolunteers();
    } catch {
      setError('Failed to delete volunteer.');
    }
  };

  const openActivity = async (vol) => {
    try {
      const data = await fetchVolunteerActivity(vol.user_id);
      setActivityModal(data);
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
              onKeyDown={(e) => e.key === 'Enter' && loadVolunteers()}
              placeholder="Search volunteers by name, username, location..."
              className="input-clean pl-9"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-clean w-auto">
            <option value="all">All Accounts</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
          <button type="button" onClick={loadVolunteers} className="btn-outline px-4 py-2 text-xs">
            Search
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_FORM);
            setError('');
            setModalMode('create');
          }}
          className="btn-teal px-4 py-2 text-xs"
        >
          <UserPlus className="h-4 w-4" />
          Add Volunteer
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <Loading label="Loading volunteer accounts..." />
      ) : volunteers.length === 0 ? (
        <div className="card-clean p-8 text-center text-sm text-stone-500">
          No volunteer accounts found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {volunteers.map((vol) => (
            <div key={vol.user_id} className="card-clean space-y-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-stone-900">{vol.name}</h3>
                  <p className="text-xs text-stone-500">
                    @{vol.username} • {vol.email}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    vol.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {vol.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="text-xs text-stone-600 space-y-1">
                <p><strong>Location:</strong> {vol.assigned_location || 'Unassigned'}</p>
                <p><strong>Phone:</strong> {vol.phone || '—'}</p>
                <p><strong>Last Login:</strong> {formatDateTime(vol.last_login)}</p>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-sandstone-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(vol.user_id);
                    setForm({
                      name: vol.name,
                      email: vol.email,
                      username: vol.username,
                      password: '',
                      phone: vol.phone || '',
                      assigned_location: vol.assigned_location || '',
                      is_active: vol.is_active,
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
                  onClick={() => handleToggleActive(vol)}
                  className="btn-outline px-3 py-1.5 text-xs"
                >
                  <Power className="h-3.5 w-3.5" /> {vol.is_active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetModal(vol);
                    setNewPassword('');
                  }}
                  className="btn-outline px-3 py-1.5 text-xs"
                >
                  <KeyRound className="h-3.5 w-3.5" /> Reset Password
                </button>
                <button
                  type="button"
                  onClick={() => openActivity(vol)}
                  className="btn-outline px-3 py-1.5 text-xs"
                >
                  <Activity className="h-3.5 w-3.5" /> Activity
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(vol)}
                  className="btn-outline px-3 py-1.5 text-xs text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-stone-900">
              {modalMode === 'create' ? 'Create Volunteer Account' : 'Edit Volunteer Account'}
            </h3>
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="input-clean"
              />
              <input
                type="text"
                placeholder="Username"
                required
                value={form.username}
                onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                className="input-clean"
              />
              <input
                type="email"
                placeholder="Email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="input-clean"
              />
              <input
                type="text"
                placeholder="Phone (optional)"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="input-clean"
              />
            </div>
            <input
              type="text"
              placeholder="Assigned Location (e.g., Pushkar Ghat Desk #2)"
              value={form.assigned_location}
              onChange={(e) => setForm((p) => ({ ...p, assigned_location: e.target.value }))}
              className="input-clean"
            />
            {modalMode === 'create' && (
              <input
                type="password"
                placeholder="Initial Password (min 6 characters)"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                className="input-clean"
              />
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalMode(null)} className="btn-outline px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-teal px-5 py-2 text-xs">
                {modalMode === 'create' ? 'Create Volunteer' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4">
          <form onSubmit={handleResetPassword} className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-stone-900">Reset Password for {resetModal.name}</h3>
            <input
              type="password"
              required
              minLength={6}
              placeholder="New password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-clean"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetModal(null)} className="btn-outline px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-saffron px-4 py-2 text-xs">
                Reset Password
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Activity Modal */}
      {activityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-stone-900">
              Volunteer Activity: {activityModal.volunteer?.name}
            </h3>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-godavari-50 p-3">
                <p className="text-xs text-stone-500">Conversations</p>
                <p className="text-xl font-extrabold text-godavari-900">{activityModal.conversations_count}</p>
              </div>
              <div className="rounded-xl bg-saffron-50 p-3">
                <p className="text-xs text-stone-500">Unanswered Queries</p>
                <p className="text-xl font-extrabold text-saffron-800">{activityModal.unanswered_count ?? 0}</p>
              </div>
            </div>
            <div className="max-h-60 space-y-2 overflow-y-auto">
              {(activityModal.recent_logs || []).length === 0 ? (
                <p className="text-xs text-stone-500">No recent activity logs.</p>
              ) : (
                activityModal.recent_logs.map((log) => (
                  <div key={log.log_id} className="rounded-lg border border-sandstone-200 p-2.5 text-xs">
                    <p className="font-semibold text-stone-800">{log.details || log.action}</p>
                    <p className="text-[10px] text-stone-400">{formatDateTime(log.created_at)}</p>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => setActivityModal(null)} className="btn-outline px-4 py-2 text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
