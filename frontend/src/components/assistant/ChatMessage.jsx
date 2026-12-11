import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import { getLanguageMeta } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatDate';

export default function ChatMessage({ item, player }) {
  const langMeta = getLanguageMeta(item.detected_language);
  const needsHuman =
    item.status === 'needs_human' ||
    item.status === 'escalated' ||
    item.status === 'pending' ||
    item.status === 'unanswered';

  return (
    <div className="card-clean animate-fade-up space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sandstone-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {item.conversation_id && (
            <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-700">
              {item.conversation_id}
            </span>
          )}
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${langMeta.color}`}>
            {langMeta.nativeName} ({langMeta.name})
          </span>
          {item.category && (
            <span className="rounded-full bg-godavari-50 px-2.5 py-0.5 text-xs font-semibold text-godavari-800">
              {item.category}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs">
          {needsHuman ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800">
              <AlertTriangle className="h-3 w-3" />
              Unanswered — Human Assistance Needed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" />
              Verified Answer
            </span>
          )}
          {item.created_at && (
            <span className="text-stone-400">{formatDateTime(item.created_at)}</span>
          )}
        </div>
      </div>

      {/* Pilgrim side */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-sandstone-50 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
            Original Pilgrim Query ({langMeta.name})
          </p>
          <p className="mt-1 text-sm font-semibold text-stone-900">{item.original_transcription}</p>
        </div>
        <div className="rounded-xl bg-godavari-50/50 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-godavari-800">
            English Transcription
          </p>
          <p className="mt-1 text-sm font-medium text-stone-800">
            {item.english_transcription || (
              <span className="text-xs italic text-amber-700">
                Translation to English unavailable — human assistance needed.
              </span>
            )}
          </p>
        </div>
      </div>

      {item.original_audio_url && (
        <AudioPlayer
          audioUrl={item.original_audio_url}
          label="Original Pilgrim Voice Recording"
          player={player}
        />
      )}

      {/* AI Response side */}
      <div className="space-y-3 rounded-2xl border border-deepteal-200 bg-deepteal-50/30 p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-deepteal-800">
              AI Response ({langMeta.name})
            </p>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-stone-900">
              {item.ai_response_native || (
                <span className="text-xs italic text-amber-700">
                  Native-language translation unavailable — human assistance needed.
                </span>
              )}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
              English Translation of AI Response
            </p>
            <p className="mt-1 text-sm leading-relaxed text-stone-700">
              {item.ai_response_english}
            </p>
          </div>
        </div>

        <AudioPlayer
          audioUrl={item.audio_url}
          label={`AI Voice Answer (${langMeta.name})`}
          player={player}
          fallbackNote={item.ai_metadata?.tts?.error}
        />
      </div>
    </div>
  );
}
