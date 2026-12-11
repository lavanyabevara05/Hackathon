import { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { fetchAdminReports } from '../../services/adminService';
import StatCard from '../../components/dashboard/StatCard';
import { CategoryBreakdownChart, LanguageBarChart } from '../../components/dashboard/Charts';
import Loading from '../../components/common/Loading';

export default function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminReports()
      .then((res) => setReport(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !report) return <Loading label="Generating analytics report..." />;

  const s = report.summary || {};

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="AI Resolution Rate"
          value={`${s.ai_resolution_rate || 0}%`}
          subtitle={`${s.ai_answered || 0} of ${s.total_conversations || 0} queries`}
          icon={BarChart3}
          tone="teal"
        />
        <StatCard
          title="AI Answered Queries"
          value={s.ai_answered || 0}
          subtitle="Verified knowledge base replies"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title="Unanswered Queries"
          value={s.unanswered_queries || 0}
          subtitle="Flagged for human assistance"
          icon={AlertTriangle}
          tone="saffron"
        />
        <StatCard
          title="Verified KB Coverage"
          value={s.verified_kb_entries}
          subtitle={`${s.unverified_kb_entries || 0} sample/unverified`}
          icon={ShieldCheck}
          tone="blue"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <LanguageBarChart data={report.by_language || []} title="Pilgrim Queries by Language" />
        <CategoryBreakdownChart data={report.by_category || []} title="Pilgrim Queries by Category" />
      </div>

      <div className="card-clean overflow-x-auto p-5">
        <h3 className="mb-4 text-base font-bold text-stone-900">Volunteer Desk Activity Summary</h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-sandstone-200 text-stone-500 uppercase">
              <th className="py-2.5 pr-4">Volunteer</th>
              <th className="py-2.5 pr-4">Assigned Desk</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 pr-4">Total Conversations</th>
              <th className="py-2.5">Human Assistance Needed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sandstone-100">
            {(report.volunteer_performance || []).map((v) => (
              <tr key={v.volunteer_id}>
                <td className="py-3 pr-4 font-bold text-stone-900">{v.name}</td>
                <td className="py-3 pr-4 text-stone-600">{v.assigned_location}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      v.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {v.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3 pr-4 font-semibold text-godavari-800">{v.conversations}</td>
                <td className="py-3 font-semibold text-saffron-700">{v.unanswered_queries || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
