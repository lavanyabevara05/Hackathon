import { Mic, Square, Loader2 } from 'lucide-react';

export default function MicrophoneButton({
  isRecording,
  isProcessing,
  durationSec,
  onStart,
  onStop,
}) {
  const formatDur = (sec) => {
    const mins = String(Math.floor(sec / 60)).padStart(2, '0');
    const rem = String(sec % 60).padStart(2, '0');
    return `${mins}:${rem}`;
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center">
        {isRecording && (
          <>
            <span className="animate-pulse-ring absolute h-32 w-32 rounded-full bg-saffron-400/40" />
            <span className="animate-pulse-ring absolute h-40 w-40 rounded-full bg-deepteal-400/25" />
          </>
        )}

        <button
          type="button"
          disabled={isProcessing}
          onClick={isRecording ? onStop : onStart}
          aria-label={isRecording ? 'Stop listening' : 'Start listening'}
          className={`relative z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full shadow-lg transition-all duration-200 focus:outline-none focus:ring-4 sm:h-32 sm:w-32 ${
            isRecording
              ? 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-200'
              : 'bg-gradient-to-br from-godavari-800 to-deepteal-700 text-white hover:scale-105 focus:ring-deepteal-200'
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {isProcessing ? (
            <Loader2 className="h-10 w-10 animate-spin" />
          ) : isRecording ? (
            <Square className="h-9 w-9 fill-current" />
          ) : (
            <Mic className="h-11 w-11" />
          )}
          <span className="mt-1.5 text-xs font-bold uppercase tracking-wider">
            {isProcessing ? 'Processing' : isRecording ? 'Stop' : 'Speak'}
          </span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {!isRecording && !isProcessing && (
          <button
            type="button"
            onClick={onStart}
            className="btn-teal px-5 py-2 text-xs sm:text-sm"
          >
            <Mic className="h-4 w-4" />
            Start Listening
          </button>
        )}

        {isRecording && (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />
              Recording • {formatDur(durationSec)}
            </span>
            <button
              type="button"
              onClick={onStop}
              className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              Stop Listening
            </button>
          </div>
        )}
      </div>

      {isRecording && (
        <div className="flex h-8 items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
            <span
              key={bar}
              className="animate-voice-bar h-6 w-1.5 rounded-full bg-saffron-500"
              style={{ animationDelay: `${bar * 0.12}s` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
