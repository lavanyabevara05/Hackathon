import { AlertTriangle, Languages, MessageCircle } from 'lucide-react';
import { getLanguageMeta } from '../../utils/constants';

export default function TranscriptionPanel({
  detectedLanguage,
  originalTranscription,
  englishTranscription,
  translationFailed = false,
  translationError = '',
}) {
  if (!originalTranscription && !englishTranscription && !translationFailed) return null;
  const langMeta = getLanguageMeta(detectedLanguage);

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="rounded-2xl border border-sandstone-200 bg-white p-4">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-saffron-700">
          <MessageCircle className="h-3.5 w-3.5" />
          Original Pilgrim Query ({langMeta.name})
        </div>
        <p className="text-sm font-semibold leading-relaxed text-stone-900">
          {originalTranscription || '—'}
        </p>
      </div>

      <div className="rounded-2xl border border-godavari-100 bg-godavari-50/40 p-4">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-godavari-800">
          <Languages className="h-3.5 w-3.5" />
          English Transcription (For Volunteer)
        </div>
        {translationFailed || !englishTranscription ? (
          <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-800">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {translationError || 'English translation temporarily unavailable; human volunteer assistance needed.'}
            </span>
          </p>
        ) : (
          <p className="text-sm font-semibold leading-relaxed text-stone-900">
            {englishTranscription}
          </p>
        )}
      </div>
    </div>
  );
}
