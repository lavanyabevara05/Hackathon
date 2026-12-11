import { Sparkles } from 'lucide-react';
import { getLanguageMeta } from '../../utils/constants';

export default function LanguageDetector({ detectedLanguage, confidence, isDetecting = false }) {
  const meta = getLanguageMeta(detectedLanguage);

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sandstone-200 bg-sandstone-50/70 px-3.5 py-2.5">
      <Sparkles className="h-4 w-4 text-saffron-600" />
      <span className="text-xs font-semibold text-stone-600">Auto-Detected Language:</span>
      {isDetecting ? (
        <span className="text-xs font-semibold text-deepteal-700">Detecting spoken language...</span>
      ) : detectedLanguage ? (
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.color}`}>
            {meta.nativeName} ({meta.name})
          </span>
          {typeof confidence === 'number' && confidence > 0 && (
            <span className="text-[11px] font-medium text-stone-500">
              {Math.round(confidence * 100)}% confidence
            </span>
          )}
        </div>
      ) : (
        <span className="text-xs text-stone-500">
          Speak or type in Telugu, Tamil, Hindi, or English — no manual selection needed
        </span>
      )}
    </div>
  );
}
