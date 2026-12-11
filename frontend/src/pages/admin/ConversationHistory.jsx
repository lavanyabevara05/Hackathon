import { useEffect, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { fetchConversations } from '../../services/conversationService';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import ChatMessage from '../../components/assistant/ChatMessage';
import Loading from '../../components/common/Loading';
import { KB_CATEGORIES, SUPPORTED_LANGUAGES } from '../../utils/constants';

export default function ConversationHistory() {
  const player = useAudioPlayer();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState('all');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchConversations({
        language: language === 'all' ? undefined : language,
        status: status === 'all' ? undefined : status,
        category: category === 'all' ? undefined : category,
        search: search || undefined,
      });
      setConversations(res.conversations || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [language, status, category]);

  return (
    <div className="space-y-5">
      <div className="card-clean flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search all volunteer & pilgrim conversations..."
            className="input-clean pl-9"
          />
        </div>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input-clean w-auto">
          <option value="all">All Languages</option>
          {SUPPORTED_LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.name}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-clean w-auto">
          <option value="all">All Statuses</option>
          <option value="answered">Verified Answer</option>
          <option value="needs_human">Human Assistance Needed</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-clean w-auto">
          <option value="all">All Categories</option>
          {KB_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button type="button" onClick={load} className="btn-teal px-4 py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <Loading label="Loading all conversations..." />
      ) : conversations.length === 0 ? (
        <div className="card-clean p-8 text-center text-sm text-stone-500">
          No conversations found.
        </div>
      ) : (
        <div className="space-y-4">
          {conversations.map((item) => (
            <ChatMessage key={item.conversation_id} item={item} player={player} />
          ))}
        </div>
      )}
    </div>
  );
}
