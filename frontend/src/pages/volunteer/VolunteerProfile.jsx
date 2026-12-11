import { useState } from 'react';
import { Save, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { changePasswordRequest, updateProfileRequest } from '../../services/authService';

export default function VolunteerProfile() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.assigned_location || '');
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg('');
    try {
      await updateProfileRequest({
        name,
        phone,
        assigned_location: location,
      });
      await refreshUser();
      setProfileMsg('Profile updated successfully.');
    } catch {
      setProfileMsg('Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    try {
      const res = await changePasswordRequest(currentPassword, newPassword);
      setPwMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwErr(err?.response?.data?.detail || 'Failed to change password.');
    }
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      <form onSubmit={handleSaveProfile} className="card-surface space-y-4 p-6">
        <h2 className="text-lg font-extrabold text-godavari-900">Volunteer Profile</h2>
        <div className="rounded-xl bg-sandstone-50 p-3 text-xs text-stone-600">
          <p><strong>User ID:</strong> {user?.user_id}</p>
          <p><strong>Username:</strong> {user?.username}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-stone-700">Full Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-clean" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-stone-700">Phone Number</label>
          <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-clean" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-stone-700">Assigned Ghat / Desk</label>
          <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="input-clean" />
        </div>
        {profileMsg && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {profileMsg}
          </p>
        )}
        <button type="submit" disabled={saving} className="btn-teal w-full py-2.5 text-xs">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="card-surface space-y-4 p-6">
        <h2 className="text-lg font-extrabold text-godavari-900">Change Password</h2>
        <div>
          <label className="mb-1 block text-xs font-bold text-stone-700">Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="input-clean"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-stone-700">New Password (min 6 chars)</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="input-clean"
          />
        </div>
        {pwErr && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-red-700">
            <AlertCircle className="h-4 w-4" />
            {pwErr}
          </p>
        )}
        {pwMsg && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {pwMsg}
          </p>
        )}
        <button type="submit" className="btn-saffron w-full py-2.5 text-xs">
          <KeyRound className="h-4 w-4" />
          Update Password
        </button>
      </form>
    </div>
  );
}
