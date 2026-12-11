import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Mic,
  ArrowRight,
  RefreshCw,
  Megaphone,
  Siren,
  PhoneCall,
} from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import Loading from '../../components/common/Loading';
import {
  fetchAnnouncements,
  fetchVolunteerDashboard,
} from '../../services/adminService';
import { useNotifications } from '../../context/NotificationContext';
import { getLanguageMeta } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatDate';

export default function VolunteerDashboard() {
  const [data, setData] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { lastEvent } = useNotifications();

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, annRes] = await Promise.all([
        fetchVolunteerDashboard(),
        fetchAnnouncements(10),
      ]);
      setData(dashRes);
      setAnnouncements(annRes.announcements || dashRes.announcements || []);
      setError('');
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load volunteer dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [lastEvent]);

  if (loading && !data) return <Loading label="Loading volunteer metrics..." />;

  const stats = data?.stats || {};
  const unansweredQueries = data?.unanswered_queries || [];

  return (
    <div className="space-y-6">
      {/* Quick Launch Banner */}
      <div className="card-surface flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-godavari-900 to-deepteal-800 p-6 text-white">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-saffron-200">
            Active Pilgrim Assistance Desk
          </p>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Ready to assist pilgrims in 4 languages
          </h2>
          <p className="text-xs text-godavari-100 sm:text-sm">
            Telugu, Tamil, English &amp; Hindi voice input with English transcription and native audio playback.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RefreshCw className="mr-1.5 inline h-3.5 w-3.5" />
            Refresh
          </button>
          <Link to="/volunteer/assistant" className="btn-saffron px-5 py-2.5 text-sm">
            <Mic className="h-4 w-4" />
            Open AI Voice Assistant
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Conversations"
          value={stats.total_conversations}
          subtitle="Assisted pilgrim queries"
          icon={MessageSquare}
          tone="blue"
        />
        <StatCard
          title="AI Answered Queries"
          value={stats.answered_queries}
          subtitle="Verified knowledge base replies"
          icon={CheckCircle2}
          tone="teal"
        />
        <StatCard
          title="Unanswered / Needs Human Help"
          value={stats.unanswered_queries}
          subtitle="Volunteer attention required"
          icon={AlertTriangle}
          tone="saffron"
        />
      </div>

      {/* Live Admin Broadcasts & Emergency Quick Bar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-clean space-y-3 p-5 lg:col-span-8">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-saffron-600" />
              <h3 className="text-base font-bold text-stone-900">
                Announcements &amp; Broadcasts
              </h3>
            </div>
            <span className="rounded-full border border-saffron-200 bg-saffron-50 px-2.5 py-0.5 text-[11px] font-bold text-saffron-800">
              Live Updates ({announcements.length})
            </span>
          </div>

          {announcements.length === 0 ? (
            <p className="text-xs text-stone-500">
              No announcements from Admin yet. New broadcasts appear here automatically.
            </p>
          ) : (
            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {announcements.map((ann) => (
                <div
                  key={ann.announcement_id}
                  className="rounded-xl border border-saffron-200 bg-saffron-50/50 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-stone-900">{ann.title}</p>
                    <span className="text-[11px] font-medium text-stone-500">
                      {formatDateTime(ann.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-700">{ann.message}</p>
                  {ann.created_by && (
                    <p className="mt-1 text-[10px] font-semibold text-stone-400">
                      Posted by {ann.created_by}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-clean flex flex-col justify-between gap-4 border-rose-200 bg-rose-50/50 p-5 lg:col-span-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-rose-700">
              <Siren className="h-5 w-5" />
              <h3 className="text-base font-bold">Emergency Quick Dial</h3>
            </div>
            <p className="text-xs leading-relaxed text-stone-700">
              Immediate access to verified ambulance, police, hospital, and medical camp contacts.
            </p>
          </div>
          <div className="space-y-2">
            <a
              href="tel:112"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Call 112 (Emergency / Police)
            </a>
            <a
              href="tel:108"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-red-300 bg-white px-4 py-2 text-xs font-bold text-red-800 hover:bg-red-50"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Call 108 (Ambulance)
            </a>
            <Link
              to="/volunteer/emergency"
              className="flex w-full items-center justify-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-sandstone-50"
            >
              Open Full Emergency Directory
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Conversations & Unanswered Queries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-clean space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-stone-900">Recent Conversations</h3>
            <Link to="/volunteer/conversations" className="text-xs font-semibold text-deepteal-700 hover:underline">
              View All <ArrowRight className="inline h-3 w-3" />
            </Link>
          </div>
          {(data?.recent_conversations || []).length === 0 ? (
            <p className="text-xs text-stone-500">No conversations yet. Start assisting pilgrims with the AI Voice Assistant.</p>
          ) : (
            <div className="space-y-3">
              {data.recent_conversations.map((c) => {
                const lang = getLanguageMeta(c.detected_language);
                return (
                  <div key={c.conversation_id} className="rounded-xl border border-sandstone-200 p-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`rounded-full border px-2 py-0.5 font-bold ${lang.color}`}>
                        {lang.name}
                      </span>
                      <span className="text-stone-400">{formatDateTime(c.created_at)}</span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-stone-900">{c.original_transcription}</p>
                    <p className="mt-0.5 text-xs text-stone-600">{c.english_transcription}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card-clean space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-stone-900">Unanswered Queries (Human Assistance Needed)</h3>
            <Link to="/volunteer/conversations" className="text-xs font-semibold text-deepteal-700 hover:underline">
              Review All <ArrowRight className="inline h-3 w-3" />
            </Link>
          </div>
          {unansweredQueries.length === 0 ? (
            <p className="text-xs text-stone-500">
              All recent pilgrim queries were answered from the verified knowledge base.
            </p>
          ) : (
            <div className="space-y-3">
              {unansweredQueries.map((c) => {
                const lang = getLanguageMeta(c.detected_language);
                return (
                  <div key={c.conversation_id} className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`rounded-full border px-2 py-0.5 font-bold ${lang.color}`}>
                        {lang.name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        <AlertTriangle className="h-3 w-3" />
                        Needs Human Assistance
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-stone-900">{c.original_transcription}</p>
                    {c.english_transcription && (
                      <p className="mt-0.5 text-xs text-stone-600">{c.english_transcription}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
