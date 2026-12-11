import { useCallback, useEffect, useRef, useState } from 'react';

export function useAudioRecorder(speechLang = '') {
  const [isRecording, setIsRecording] = useState(false);
  const [durationSec, setDurationSec] = useState(0);
  const [error, setError] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [browserTranscript, setBrowserTranscript] = useState('');
  const [hasMicDevice, setHasMicDevice] = useState(true);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');

  const cleanupStreams = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    async function probeDevices() {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const mics = devices.filter((d) => d.kind === 'audioinput');
        setHasMicDevice(mics.length > 0);
      } catch {
        // ignore probe failure
      }
    }
    probeDevices();
    return () => cleanupStreams();
  }, [cleanupStreams]);

  const startRecording = useCallback(async () => {
    setError('');
    setAudioBlob(null);
    setBrowserTranscript('');
    transcriptRef.current = '';
    setDurationSec(0);

    if (!window.isSecureContext) {
      setError(
        'Microphone access requires a secure origin (http://localhost:5173 or HTTPS). You can upload an audio file or type your query below.'
      );
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording (MediaRecorder) is unavailable in this browser. Upload an audio file or type your query below.');
      return false;
    }

    try {
      let stream = null;
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputs = devices.filter((d) => d.kind === 'audioinput' && d.deviceId);
        if (audioInputs.length > 0) {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              deviceId: { ideal: audioInputs[0].deviceId },
              echoCancellation: true,
              noiseSuppression: true,
            },
          });
        }
      } catch {
        // Fall through to generic audio: true constraint
      }

      if (!stream) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      setHasMicDevice(true);
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = true;
          if (speechLang) {
            rec.lang = speechLang;
          }
          rec.onresult = (event) => {
            let finalStr = '';
            for (let i = 0; i < event.results.length; i += 1) {
              finalStr += event.results[i][0].transcript + ' ';
            }
            transcriptRef.current = finalStr.trim();
            setBrowserTranscript(transcriptRef.current);
          };
          rec.onerror = (ev) => {
            if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
              setError('Speech recognition permission denied. Allow microphone access or type your query below.');
            }
          };
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // ignore if speech recognition fails to start
        }
      }

      recorder.start(250);
      setIsRecording(true);
      timerRef.current = setInterval(() => {
        setDurationSec((s) => s + 1);
      }, 1000);
      return true;
    } catch (err) {
      cleanupStreams();
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setError('Microphone permission denied. Allow microphone access in browser site settings, or upload an audio file / type below.');
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setHasMicDevice(false);
        setError(
          'No active microphone input detected on this device. Connect/enable a microphone, or use "Upload Audio File" or text input below.'
        );
      } else {
        setError(`Could not access microphone (${err?.name || 'Error'}): ${err?.message || 'Use Upload Audio File or text input below.'}`);
      }
      return false;
    }
  }, [cleanupStreams, speechLang]);

  const stopRecording = useCallback(() => {
    return new Promise((resolve) => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }

      const finalize = () => {
        const recorder = recorderRef.current;
        if (!recorder || recorder.state === 'inactive') {
          setIsRecording(false);
          cleanupStreams();
          resolve({ blob: null, browserTranscript: transcriptRef.current });
          return;
        }

        recorder.onstop = () => {
          const type = recorder.mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type });
          setAudioBlob(blob);
          setIsRecording(false);
          cleanupStreams();
          resolve({ blob, browserTranscript: transcriptRef.current });
        };

        try {
          recorder.stop();
        } catch {
          setIsRecording(false);
          cleanupStreams();
          resolve({ blob: null, browserTranscript: transcriptRef.current });
        }
      };

      // Give SpeechRecognition a brief moment to flush final phrase
      setTimeout(finalize, 150);
    });
  }, [cleanupStreams]);

  return {
    isRecording,
    durationSec,
    error,
    audioBlob,
    browserTranscript,
    hasMicDevice,
    startRecording,
    stopRecording,
    clearError: () => setError(''),
  };
}
