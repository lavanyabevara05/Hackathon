import { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Megaphone,
  RefreshCw,
  AlertCircle,
  Send,
} from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import { LanguageBarChart } from '../../components/dashboard/Charts';
import Loading from '../../components/common/Loading';
import {
  broadcastAnnouncement,
  fetchAdminDashboard,
  fetchAnnouncements,
} from '../../services/adminService';
import { useNotifications } from '../../context/NotificationContext';
import { formatDateTime } from '../../utils/formatDate';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceMsg, setAnnounceMsg] = useState('');
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [announceError, setAnnounceError] = useState('');
  const [announceSuccess, setAnnounceSuccess] = useState('');
  const { lastEvent } = useNotifications();

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, annRes] = await Promise.all([
        fetchAdminDashboard(),
        fetchAnnouncements(6),
      ]);
      setData(dashRes);
      setAnnouncements(annRes.announcements || dashRes.recent_announcements || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [lastEvent]);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setAnnounceError('');
    setAnnounceSuccess('');

    const title = announceTitle.trim();
    const message = announceMsg.trim();
    if (!title || !message) {
      setAnnounceError('Both broadcast title and message are required.');
      return;
    }

    setSendingBroadcast(true);
    try {
      const res = await broadcastAnnouncement({ title, message });
      if (res?.announcement) {
        setAnnouncements((prev) => [res.announcement, ...prev].slice(0, 6));
      }
      setAnnounceTitle('');
      setAnnounceMsg('');
      setAnnounceSuccess('Broadcast saved and sent to all active volunteers in real time.');
    } catch (err) {
      setAnnounceError(
        err?.response?.data?.detail || 'Failed to broadcast announcement. Please try again.'
      );
    } finally {
      setSendingBroadcast(false);
    }
  };

  if (loading && !data) return <Loading label="Loading admin command overview..." />;

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-godavari-900">Command Center Overview</h2>
          <p className="text-xs text-stone-500">
            Live festival pilgrim queries, volunteer status, verified knowledge base &amp; broadcast management
          </p>
        </div>
        <button type="button" onClick={loadData} className="btn-outline px-4 py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Stats
        </button>
      </div>

      {/* 6 Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Volunteers" value={stats.total_volunteers} icon={Users} tone="blue" />
        <StatCard title="Active Volunteers" value={stats.active_volunteers} icon={UserCheck} tone="teal" />
        <StatCard title="Total Conversations" value={stats.total_conversations} icon={MessageSquare} tone="blue" />
        <StatCard title="AI Answered Queries" value={stats.ai_answered_queries} icon={CheckCircle2} tone="emerald" />
        <StatCard title="Unanswered Queries" value={stats.unresolved_queries} icon={AlertTriangle} tone="rose" />
        <StatCard title="Verified KB Entries" value={stats.verified_kb_entries ?? '—'} icon={BookOpen} tone="teal" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <LanguageBarChart data={data?.language_distribution || []} />
        </div>

        <form onSubmit={handleBroadcast} className="card-clean space-y-3 p-5 lg:col-span-6">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-saffron-600" />
            <h3 className="text-sm font-bold text-stone-900 sm:text-base">
              Broadcast Real-Time Volunteer Announcement
            </h3>
          </div>
          <input
            type="text"
            value={announceTitle}
            onChange={(e) => {
              setAnnounceTitle(e.target.value);
              if (announceError) setAnnounceError('');
            }}
            placeholder="Announcement title (e.g., Pushkar Ghat Crowd Advisory)"
            className="input-clean"
            disabled={sendingBroadcast}
          />
          <textarea
            rows={3}
            value={announceMsg}
            onChange={(e) => {
              setAnnounceMsg(e.target.value);
              if (announceError) setAnnounceError('');
            }}
            placeholder="Message sent immediately to all active volunteer dashboards..."
            className="input-clean"
            disabled={sendingBroadcast}
          />
          {announceError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{announceError}</span>
            </div>
          )}
          {announceSuccess && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{announceSuccess}</span>
            </div>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sendingBroadcast}
              className="btn-saffron px-5 py-2 text-xs"
            >
              <Send className="h-3.5 w-3.5" />
              {sendingBroadcast ? 'Sending Broadcast...' : 'Send Broadcast'}
            </button>
          </div>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-clean space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-saffron-600" />
            <h3 className="text-sm font-bold text-stone-900 sm:text-base">Recent Sent Broadcasts</h3>
          </div>
          {announcements.length === 0 ? (
            <p className="text-xs text-stone-500">No announcements broadcast yet.</p>
          ) : (
            <div className="space-y-2.5">
              {announcements.map((ann) => (
                <div key={ann.announcement_id} className="rounded-xl border border-saffron-200 bg-saffron-50/40 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-stone-900">{ann.title}</p>
                    <span className="text-[11px] text-stone-500">{formatDateTime(ann.created_at)}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-700">{ann.message}</p>
                  <p className="mt-1 text-[10px] font-medium text-stone-400">Sent by {ann.created_by}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-clean space-y-3 p-5">
          <h3 className="text-sm font-bold text-stone-900 sm:text-base">Recent System Activity</h3>
          {(data?.recent_activity || []).length === 0 ? (
            <p className="text-xs text-stone-500">No activity logs recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {data.recent_activity.map((log) => (
                <div key={log.log_id} className="flex items-start justify-between gap-3 border-b border-sandstone-100 pb-2 text-xs last:border-0">
                  <div>
                    <p className="font-semibold text-stone-800">{log.details || log.action}</p>
                    <p className="text-[11px] text-stone-500">
                      {log.actor_role} ({log.actor_id}) • {log.target_id}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-stone-400">
                    {formatDateTime(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
