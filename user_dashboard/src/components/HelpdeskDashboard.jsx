import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Inbox,
  AlertCircle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Search,
  Eye,
  Plus,
  Edit3,
  Globe,
  MessageCircle,
  PhoneCall,
  X,
  Send,
  ShieldAlert,
  Sparkles,
  Check,
  Database,
} from 'lucide-react';
import {
  INITIAL_HELPDESK_REQUESTS,
  INITIAL_VERIFIED_UPDATES,
} from '../data/mockData';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Unanswered: 'bg-rose-50 text-rose-800 border-rose-200',
  'In Progress': 'bg-sky-50 text-sky-800 border-sky-200',
};

const CHANNEL_ICON = {
  Website: Globe,
  WhatsApp: MessageCircle,
  Phone: PhoneCall,
};

export default function HelpdeskDashboard({ t, lang }) {
  const hd = t.helpdesk;
  const [requests, setRequests] = useState(INITIAL_HELPDESK_REQUESTS);
  const [verifiedUpdates, setVerifiedUpdates] = useState(INITIAL_VERIFIED_UPDATES);
  const [activeTab, setActiveTab] = useState('all'); // all | escalations | updates
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState('Resolved');

  // Verified info editor state
  const [newUpdateTitle, setNewUpdateTitle] = useState('');
  const [newUpdateBody, setNewUpdateBody] = useState('');
  const [editingUpdateId, setEditingUpdateId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const metrics = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter(
      (r) => r.status === 'Pending' || r.status === 'In Progress'
    ).length;
    const resolved = requests.filter((r) => r.status === 'Resolved').length;
    const unanswered = requests.filter((r) => r.status === 'Unanswered').length;
    return { total, pending, resolved, unanswered };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      const matchesStatus =
        statusFilter === 'All' || req.status === statusFilter;
      const matchesTab =
        activeTab !== 'escalations' ||
        req.status === 'Unanswered' ||
        req.escalated;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        req.id.toLowerCase().includes(q) ||
        req.query.toLowerCase().includes(q) ||
        req.category.toLowerCase().includes(q) ||
        req.language.toLowerCase().includes(q);
      return matchesStatus && matchesTab && matchesSearch;
    });
  }, [requests, statusFilter, activeTab, searchQuery]);

  const unresolvedRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.status === 'Unanswered' || (r.escalated && r.status !== 'Resolved')
      ),
    [requests]
  );

  const openModal = (req) => {
    setSelectedRequest(req);
    setReplyText(req.response || '');
    setReplyStatus(req.status === 'Unanswered' ? 'Resolved' : req.status);
  };

  const handleSaveResponse = (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    setRequests((prev) =>
      prev.map((item) =>
        item.id === selectedRequest.id
          ? {
              ...item,
              status: replyStatus,
              response: replyText.trim() || item.response,
              escalated: replyStatus === 'Resolved' ? false : item.escalated,
            }
          : item
      )
    );
    showToast(`Request ${selectedRequest.id} updated to "${replyStatus}" (Demo).`);
    setSelectedRequest(null);
  };

  const handleQuickSimulateRequest = () => {
    const nextNum = 1043 + requests.length;
    const samples = [
      {
        query: 'Where can senior citizens board battery carts near the East Corridor?',
        category: 'Transportation',
        language: lang === 'te' ? 'తెలుగు' : lang === 'hi' ? 'हिन्दी' : 'English',
        channel: 'WhatsApp',
      },
      {
        query: 'Need emergency wheelchair assistance at Gate 2 Help Centre.',
        category: 'Help Centres',
        language: 'English',
        channel: 'Phone',
      },
    ];
    const picked = samples[requests.length % samples.length];
    const created = {
      id: `PM-${nextNum}`,
      query: picked.query,
      category: picked.category,
      language: picked.language,
      channel: picked.channel,
      status: 'Unanswered',
      timestamp: 'Just now (Demo)',
      response: '',
      escalated: true,
    };
    setRequests((prev) => [created, ...prev]);
    showToast(`Added sample escalated request ${created.id}.`);
  };

  const handleSaveVerifiedUpdate = (e) => {
    e.preventDefault();
    if (!newUpdateTitle.trim() || !newUpdateBody.trim()) return;
    if (editingUpdateId) {
      setVerifiedUpdates((prev) =>
        prev.map((u) =>
          u.id === editingUpdateId
            ? {
                ...u,
                title: newUpdateTitle.trim(),
                statusText: newUpdateBody.trim(),
                updatedAt: 'Updated just now (Demo)',
              }
            : u
        )
      );
      setEditingUpdateId(null);
      showToast('Verified festival notice updated in local demo state.');
    } else {
      setVerifiedUpdates((prev) => [
        {
          id: `UPD-${prev.length + 1}`,
          title: newUpdateTitle.trim(),
          statusText: newUpdateBody.trim(),
          updatedAt: 'Added just now (Demo)',
        },
        ...prev,
      ]);
      showToast('New verified pilgrim notice added to local demo state.');
    }
    setNewUpdateTitle('');
    setNewUpdateBody('');
  };

  const startEditUpdate = (item) => {
    setEditingUpdateId(item.id);
    setNewUpdateTitle(item.title);
    setNewUpdateBody(item.statusText);
  };

  return (
    <section id="helpdesk" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Toast feedback */}
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-espresso-900 text-white px-4 py-3 rounded-xl shadow-lg border border-saffron-500/40 text-sm font-medium">
            <Check className="w-4 h-4 text-marigold-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-100 text-saffron-800 text-xs font-semibold uppercase tracking-wide mb-2.5">
              <LayoutDashboard className="w-3.5 h-3.5" />
              {hd.eyebrow}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">
              {hd.title}
            </h1>
            <p className="text-espresso-700 mt-1.5 max-w-2xl text-sm sm:text-base">
              {hd.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleQuickSimulateRequest}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-marigold-400 hover:bg-marigold-500 text-espresso-900 font-bold text-sm shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Simulate Escalated Query
            </button>
          </div>
        </div>

        {/* Demo Mode Banner */}
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 flex items-center gap-3 text-sm text-amber-900">
          <ShieldAlert className="w-5 h-5 text-saffron-700 shrink-0" />
          <span className="font-medium">{hd.demoNotice}</span>
        </div>

        {/* Reference-4 Inspired Workspace Shell */}
        <div className="bg-white rounded-3xl border border-sandstone-200 shadow-soft overflow-hidden">
          {/* Top Workspace Sub-navigation */}
          <div className="px-5 sm:px-7 py-4 border-b border-sandstone-200 bg-sandstone-50/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  activeTab === 'all'
                    ? 'bg-espresso-900 text-white shadow-sm'
                    : 'text-espresso-700 hover:bg-sandstone-200/70'
                }`}
              >
                All Requests ({requests.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('escalations')}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  activeTab === 'escalations'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-rose-700 bg-rose-50 hover:bg-rose-100'
                }`}
              >
                <AlertCircle className="w-4 h-4" />
                Needs Human Help ({unresolvedRequests.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('updates')}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  activeTab === 'updates'
                    ? 'bg-godavari-700 text-white shadow-sm'
                    : 'text-godavari-800 bg-godavari-50 hover:bg-godavari-100'
                }`}
              >
                <Database className="w-4 h-4" />
                Verified Info Updates ({verifiedUpdates.length})
              </button>
            </div>

            <div className="text-xs font-medium text-espresso-700">
              Channel Sync: Website • WhatsApp • Phone (Demo)
            </div>
          </div>

          <div className="p-5 sm:p-7 space-y-7">
            {/* 4 KPI Cards (Inspired by Reference 4) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-sandstone-200 bg-sandstone-50/40 p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-espresso-700">
                  <Inbox className="w-4 h-4 text-saffron-600" />
                  {hd.kpis.total}
                </div>
                <div className="mt-2.5 text-3xl font-extrabold text-espresso-900">
                  {metrics.total}
                </div>
                <div className="mt-1 text-xs text-espresso-700">
                  Across Website, WhatsApp & Phone
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                  <Clock className="w-4 h-4 text-amber-600" />
                  {hd.kpis.pending}
                </div>
                <div className="mt-2.5 text-3xl font-extrabold text-espresso-900">
                  {metrics.pending}
                </div>
                <div className="mt-1 text-xs text-amber-800">
                  Assigned to volunteer queue
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {hd.kpis.resolved}
                </div>
                <div className="mt-2.5 text-3xl font-extrabold text-espresso-900">
                  {metrics.resolved}
                </div>
                <div className="mt-1 text-xs text-emerald-800">
                  Verified answers delivered
                </div>
              </div>

              <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-800">
                  <HelpCircle className="w-4 h-4 text-rose-600" />
                  {hd.kpis.unanswered}
                </div>
                <div className="mt-2.5 text-3xl font-extrabold text-rose-700">
                  {metrics.unanswered}
                </div>
                <div className="mt-1 text-xs text-rose-800">
                  Escalated from AI Assistant
                </div>
              </div>
            </div>

            {activeTab !== 'updates' && (
              <>
                {/* Search & Status Filter Toolbar */}
                <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-espresso-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={hd.searchPlaceholder}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sandstone-300 bg-sandstone-50/50 text-sm text-espresso-900 placeholder:text-espresso-700/60 focus:outline-none focus:ring-2 focus:ring-saffron-400"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {['All', 'Unanswered', 'Pending', 'In Progress', 'Resolved'].map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            statusFilter === st
                              ? 'bg-saffron-600 text-white border-saffron-600'
                              : 'bg-white text-espresso-700 border-sandstone-200 hover:bg-sandstone-100'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Requests Table */}
                <div className="overflow-x-auto rounded-2xl border border-sandstone-200">
                  <table className="w-full text-left border-collapse min-w-[780px]">
                    <thead>
                      <tr className="bg-sandstone-100/80 border-b border-sandstone-200 text-xs font-bold uppercase tracking-wider text-espresso-700">
                        <th className="py-3.5 px-4">ID</th>
                        <th className="py-3.5 px-4">Pilgrim Request</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Language</th>
                        <th className="py-3.5 px-4">Channel</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4">Date / Time</th>
                        <th className="py-3.5 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sandstone-200 text-sm">
                      {filteredRequests.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="py-10 text-center text-espresso-700"
                          >
                            No pilgrim requests match the selected filters.
                          </td>
                        </tr>
                      ) : (
                        filteredRequests.map((req) => {
                          const ChIcon = CHANNEL_ICON[req.channel] || Globe;
                          return (
                            <tr
                              key={req.id}
                              className="hover:bg-sandstone-50/90 transition-colors"
                            >
                              <td className="py-3.5 px-4 font-bold text-espresso-900 whitespace-nowrap">
                                {req.id}
                              </td>
                              <td className="py-3.5 px-4 max-w-xs">
                                <p className="font-medium text-espresso-900 line-clamp-2">
                                  {req.query}
                                </p>
                                {req.response && (
                                  <p className="text-xs text-emerald-700 mt-1 line-clamp-1">
                                    Reply: {req.response}
                                  </p>
                                )}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-espresso-700">
                                {req.category}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="px-2.5 py-1 rounded-md bg-sandstone-100 text-espresso-800 text-xs font-semibold">
                                  {req.language}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 text-espresso-700 font-medium text-xs">
                                  <ChIcon className="w-3.5 h-3.5 text-saffron-600" />
                                  {req.channel}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-semibold ${
                                    STATUS_STYLES[req.status] ||
                                    'bg-sandstone-100 text-espresso-800 border-sandstone-200'
                                  }`}
                                >
                                  {req.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-xs text-espresso-700">
                                {req.timestamp}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-right">
                                <button
                                  type="button"
                                  onClick={() => openModal(req)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-saffron-50 hover:bg-saffron-100 text-saffron-800 border border-saffron-200 text-xs font-bold transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  {hd.viewRespond}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* Two Operational Sub-panels: Unresolved Human Queue & Update Verified Info */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              {/* Unresolved Questions Panel */}
              <div className="rounded-2xl border border-rose-200 bg-rose-50/30 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-espresso-900">
                      {hd.unresolvedTitle}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold">
                    {unresolvedRequests.length} Open
                  </span>
                </div>

                {unresolvedRequests.length === 0 ? (
                  <div className="rounded-xl bg-white border border-emerald-200 p-4 text-sm text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    All escalated questions have been resolved in this demo session.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {unresolvedRequests.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl bg-white border border-rose-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 mb-1">
                            <span>{item.id}</span>
                            <span>•</span>
                            <span>{item.channel}</span>
                            <span>•</span>
                            <span>{item.language}</span>
                          </div>
                          <p className="text-sm font-semibold text-espresso-900">
                            {item.query}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openModal(item)}
                          className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 transition-colors"
                        >
                          Respond Now
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Update Verified Pilgrim Information Panel */}
              <div className="rounded-2xl border border-godavari-200 bg-godavari-50/30 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-godavari-100 text-godavari-700 flex items-center justify-center">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-espresso-900">
                      {hd.updateInfoTitle}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-godavari-100 text-godavari-800 text-xs font-bold">
                    Demo Knowledge Base
                  </span>
                </div>

                <form onSubmit={handleSaveVerifiedUpdate} className="space-y-3 mb-4">
                  <input
                    type="text"
                    value={newUpdateTitle}
                    onChange={(e) => setNewUpdateTitle(e.target.value)}
                    placeholder="Facility / Notice title (e.g., East Ghat Drinking Water Kiosk)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sandstone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-godavari-500"
                  />
                  <textarea
                    rows={2}
                    value={newUpdateBody}
                    onChange={(e) => setNewUpdateBody(e.target.value)}
                    placeholder="Verified status or guidance note for pilgrims & AI assistant..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sandstone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-godavari-500"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-godavari-700 hover:bg-godavari-800 text-white text-xs font-bold transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {editingUpdateId ? 'Save Edit (Demo)' : 'Publish Verified Update (Demo)'}
                    </button>
                    {editingUpdateId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUpdateId(null);
                          setNewUpdateTitle('');
                          setNewUpdateBody('');
                        }}
                        className="px-3 py-2 rounded-xl border border-sandstone-300 text-xs font-semibold text-espresso-700 hover:bg-white"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="space-y-2.5 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                  {verifiedUpdates.map((upd) => (
                    <div
                      key={upd.id}
                      className="rounded-xl bg-white border border-sandstone-200 p-3.5 flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-bold text-espresso-900">
                          {upd.title}
                        </div>
                        <p className="text-xs text-espresso-700 mt-0.5 leading-relaxed">
                          {upd.statusText}
                        </p>
                        <span className="inline-block text-[11px] text-godavari-700 font-semibold mt-1">
                          {upd.updatedAt}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => startEditUpdate(upd)}
                        className="p-2 rounded-lg text-espresso-700 hover:bg-sandstone-100 shrink-0"
                        title="Edit notice"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View & Respond Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-espresso-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-sandstone-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-sandstone-50 border-b border-sandstone-200 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-saffron-700">
                  Request {selectedRequest.id} • {selectedRequest.channel}
                </span>
                <h3 className="text-lg font-bold text-espresso-900">
                  View & Respond to Pilgrim
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="p-2 rounded-xl hover:bg-sandstone-200 text-espresso-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveResponse} className="p-6 space-y-4">
              <div className="rounded-2xl bg-sandstone-50 border border-sandstone-200 p-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-espresso-700 mb-1.5">
                  <span>Category: {selectedRequest.category}</span>
                  <span>•</span>
                  <span>Language: {selectedRequest.language}</span>
                  <span>•</span>
                  <span>{selectedRequest.timestamp}</span>
                </div>
                <p className="text-base font-semibold text-espresso-900">
                  “{selectedRequest.query}”
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-espresso-700 mb-1.5">
                  Update Request Status
                </label>
                <select
                  value={replyStatus}
                  onChange={(e) => setReplyStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sandstone-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-saffron-400"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Unanswered">Unanswered</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-espresso-700 mb-1.5">
                  Volunteer / Verified Response
                </label>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a clear, helpful response to send back via the pilgrim's channel..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sandstone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2.5 rounded-xl border border-sandstone-300 text-sm font-semibold text-espresso-700 hover:bg-sandstone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Save Response (Demo)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
