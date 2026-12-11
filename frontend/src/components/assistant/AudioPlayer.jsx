import { AlertCircle, Play, RotateCcw, Square, Volume2 } from 'lucide-react';

export default function AudioPlayer({
  audioUrl,
  label = 'Audio Response',
  player,
  fallbackNote = '',
}) {
  const isThisPlaying = Boolean(
    player?.isPlaying && audioUrl && player.playingUrl && player.playingUrl.endsWith(audioUrl)
  );

  if (!audioUrl) {
    return (
      <div className="rounded-xl border border-sandstone-200 bg-sandstone-50 px-3 py-2 text-xs text-stone-500">
        {fallbackNote || 'Audio playback unavailable for this response (text preserved).'}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-deepteal-200 bg-deepteal-50/50 px-3 py-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-deepteal-900">
          <Volume2 className="h-4 w-4 text-deepteal-700" />
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (isThisPlaying ? player.stop() : player.play(audioUrl))}
            className="inline-flex items-center gap-1.5 rounded-full bg-deepteal-700 px-3 py-1 text-xs font-semibold text-white hover:bg-deepteal-800"
          >
            {isThisPlaying ? <Square className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
            {isThisPlaying ? 'Stop' : 'Play Audio'}
          </button>
          <button
            type="button"
            onClick={() => player.replay(audioUrl)}
            title="Replay cached audio without re-running AI"
            className="inline-flex items-center gap-1 rounded-full border border-deepteal-300 bg-white px-3 py-1 text-xs font-semibold text-deepteal-800 hover:bg-deepteal-50"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        </div>
      </div>

      {player?.error && (
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{player.error}</span>
        </p>
      )}
    </div>
  );
}
