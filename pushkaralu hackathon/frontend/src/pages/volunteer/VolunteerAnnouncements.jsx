import { useEffect, useState } from 'react';
import { Megaphone, RefreshCw } from 'lucide-react';
import { fetchAnnouncements } from '../../services/adminService';
import { useNotifications } from '../../context/NotificationContext';
import Loading from '../../components/common/Loading';
import { formatDateTime } from '../../utils/formatDate';

export default function VolunteerAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const { lastEvent } = useNotifications();

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchAnnouncements(30);
      setAnnouncements(res.announcements || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [lastEvent]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-godavari-900">
            Admin Broadcasts &amp; Announcements
          </h2>
          <p className="text-xs text-stone-500">
            Real-time operational advisories and pilgrim updates from festival administrators
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline px-4 py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <Loading label="Loading announcements..." />
      ) : announcements.length === 0 ? (
        <div className="card-clean p-8 text-center text-sm text-stone-500">
          No announcements have been broadcast yet.
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((ann) => (
            <div key={ann.announcement_id} className="card-clean space-y-2 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-saffron-600" />
                  <h3 className="text-sm font-bold text-stone-900">{ann.title}</h3>
                </div>
                <span className="text-xs text-stone-400">{formatDateTime(ann.created_at)}</span>
              </div>
              <p className="text-xs leading-relaxed text-stone-700 sm:text-sm">{ann.message}</p>
              {ann.created_by && (
                <p className="text-[11px] font-medium text-stone-400">Posted by {ann.created_by}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
