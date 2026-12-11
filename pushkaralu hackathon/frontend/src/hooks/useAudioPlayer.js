import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveAudioUrl } from '../services/api';

export function useAudioPlayer() {
  const audioRef = useRef(null);
  const [playingUrl, setPlayingUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState('');

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setPlayingUrl(null);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const playUrl = useCallback(
    async (rawUrl, { forceReplay = false } = {}) => {
      setError('');
      const resolved = resolveAudioUrl(rawUrl);
      if (!resolved) {
        setError('No cached audio file is available for this response.');
        return false;
      }

      if (!forceReplay && isPlaying && playingUrl === resolved) {
        stop();
        return false;
      }

      if (audioRef.current) {
        audioRef.current.pause();
      }

      const audio = new Audio(resolved);
      audioRef.current = audio;
      setPlayingUrl(resolved);

      audio.onended = () => {
        setIsPlaying(false);
        setPlayingUrl(null);
      };
      audio.onerror = () => {
        setIsPlaying(false);
        setPlayingUrl(null);
        setError('Unable to play audio file.');
      };

      try {
        await audio.play();
        setIsPlaying(true);
        return true;
      } catch (err) {
        setIsPlaying(false);
        setPlayingUrl(null);
        setError(`Playback blocked or failed: ${err?.message || 'Click Play again.'}`);
        return false;
      }
    },
    [isPlaying, playingUrl, stop]
  );

  return {
    playingUrl,
    isPlaying,
    error,
    play: (url) => playUrl(url, { forceReplay: false }),
    replay: (url) => playUrl(url, { forceReplay: true }),
    stop,
  };
}
