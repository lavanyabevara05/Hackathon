import { useEffect, useState } from 'react';
import {
  Send,
  AlertCircle,
  AlertTriangle,
  WifiOff,
  PhoneCall,
  RefreshCw,
  Globe,
  RotateCcw,
} from 'lucide-react';
import MicrophoneButton from './MicrophoneButton';
import LanguageDetector from './LanguageDetector';
import TranscriptionPanel from './TranscriptionPanel';
import AudioPlayer from './AudioPlayer';
import ChatMessage from './ChatMessage';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { sendTextQuery, sendVoiceQuery } from '../../services/assistantService';
import { fetchConversations } from '../../services/conversationService';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../../utils/constants';

const OFFLINE_QUEUE_KEY = 'ps_offline_query_queue';

export default function VoiceAssistant() {
  const [selectedLang, setSelectedLang] = useState('auto');
  const selectedLangMeta = selectedLang === 'auto' ? null : getLanguageMeta(selectedLang);
  const recorder = useAudioRecorder(selectedLangMeta?.speechCode || '');
  const player = useAudioPlayer();

  const [textInput, setTextInput] = useState('');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');
  const [lastFailedAction, setLastFailedAction] = useState(null);
  const [currentResult, setCurrentResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingQueue, setPendingQueue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(pendingQueue));
  }, [pendingQueue]);

  useEffect(() => {
    async function loadRecent() {
      try {
        const res = await fetchConversations({ limit: 8 });
        setHistory(res.conversations || []);
      } catch {
        // ignore if offline
      }
    }
    loadRecent();
  }, []);

  const syncPendingOfflineQueries = async () => {
    if (!navigator.onLine || pendingQueue.length === 0) return;
    setProcessing(true);
    const remaining = [];
    for (const item of pendingQueue) {
      try {
        const res = await sendTextQuery(item.query, item.lang || '');
        setCurrentResult(res);
        setHistory((prev) => [res, ...prev]);
      } catch {
        remaining.push(item);
      }
    }
    setPendingQueue(remaining);
    setProcessing(false);
    setNoticeMsg(
      remaining.length === 0
        ? 'All offline pending queries were synchronized.'
        : `${remaining.length} query(ies) still pending sync.`
    );
  };

  const submitVoicePayload = async ({ audioBlob, browserTranscript, browserLangHint, preferredLanguage }) => {
    setErrorMsg('');
    setNoticeMsg('');
    setLastFailedAction(null);
    setProcessing(true);
    try {
      const res = await sendVoiceQuery({
        audioBlob,
        browserTranscript,
        browserLangHint,
        preferredLanguage,
      });
      setCurrentResult(res);
      if (res.ask_repeat) {
        setNoticeMsg(res.ai_response_english);
      } else {
        setHistory((prev) => [res, ...prev]);
        if (res.audio_url) {
          player.replay(res.audio_url);
        }
      }
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.detail ||
          'Failed to process voice query. Please check your connection and try again.'
      );
      setLastFailedAction(() => () =>
        submitVoicePayload({ audioBlob, browserTranscript, browserLangHint, preferredLanguage })
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleStopAndSubmitVoice = async () => {
    setErrorMsg('');
    setNoticeMsg('');
    const { blob, browserTranscript } = await recorder.stopRecording();
    if ((!blob || blob.size === 0) && !browserTranscript) {
      setErrorMsg('No audio was captured. Please hold/speak clearly or enter text below.');
      return;
    }

    if (!navigator.onLine) {
      if (browserTranscript) {
        setPendingQueue((prev) => [
          ...prev,
          {
            id: Date.now(),
            query: browserTranscript,
            lang: selectedLang,
            createdAt: new Date().toISOString(),
          },
        ]);
        setNoticeMsg('Network offline: captured query saved locally and marked Pending Synchronization.');
      } else {
        setErrorMsg('Network unavailable. Audio could not be uploaded; please reconnect or enter text.');
      }
      return;
    }

    await submitVoicePayload({
      audioBlob: blob,
      browserTranscript,
      browserLangHint: selectedLang !== 'auto' ? selectedLang : '',
      preferredLanguage: selectedLang,
    });
  };

  const submitTextPayload = async (cleaned, langHint) => {
    setErrorMsg('');
    setNoticeMsg('');
    setLastFailedAction(null);
    setProcessing(true);
    try {
      const res = await sendTextQuery(cleaned, langHint);
      setCurrentResult(res);
      setTextInput('');
      if (res.ask_repeat) {
        setNoticeMsg(res.ai_response_english);
      } else {
        setHistory((prev) => [res, ...prev]);
        if (res.audio_url) {
          player.replay(res.audio_url);
        }
      }
    } catch (err) {
      if (!err?.response) {
        setPendingQueue((prev) => [
          ...prev,
          { id: Date.now(), query: cleaned, lang: langHint, createdAt: new Date().toISOString() },
        ]);
        setTextInput('');
        setNoticeMsg('Server unreachable. Query saved locally and marked Pending Synchronization.');
      } else {
        setErrorMsg(err?.response?.data?.detail || 'Failed to process query. Please retry.');
        setLastFailedAction(() => () => submitTextPayload(cleaned, langHint));
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleSendText = async (e) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned) {
      setErrorMsg('Please enter a question or use the microphone before sending.');
      return;
    }
    setErrorMsg('');
    setNoticeMsg('');

    if (!navigator.onLine) {
      setPendingQueue((prev) => [
        ...prev,
        { id: Date.now(), query: cleaned, lang: selectedLang, createdAt: new Date().toISOString() },
      ]);
      setTextInput('');
      setNoticeMsg('You are offline. Query preserved locally as Pending Synchronization — no fake AI response generated.');
      return;
    }

    await submitTextPayload(cleaned, selectedLang);
  };

  const handleRetry = () => {
    if (lastFailedAction) {
      lastFailedAction();
    }
  };

  const currentNeedsHuman =
    currentResult &&
    (currentResult.needs_human || currentResult.status === 'needs_human' || currentResult.status === 'escalated');

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
          <span className="flex items-center gap-2">
            <WifiOff className="h-4 w-4" />
            Offline Mode: Unsent queries are saved locally as pending synchronization.
          </span>
        </div>
      )}

      {pendingQueue.length > 0 && isOnline && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
          <span>
            <strong>{pendingQueue.length}</strong> offline query(ies) pending synchronization.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPendingQueue([])}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              Clear
            </button>
            <button type="button" onClick={syncPendingOfflineQueries} className="btn-river px-3 py-1.5 text-xs">
              <RefreshCw className="h-3.5 w-3.5" />
              Sync Now
            </button>
          </div>
        </div>
      )}

      {/* Voice Control Card */}
      <div className="card-surface space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-godavari-900">
              Multilingual AI Voice Assistant
            </h2>
            <p className="text-xs text-stone-600 sm:text-sm">
              Supports Telugu, Tamil, English &amp; Hindi with automatic language detection and English transcription.
            </p>
          </div>
          <LanguageDetector
            detectedLanguage={currentResult?.detected_language}
            confidence={currentResult?.ai_metadata?.language_confidence}
            isDetecting={processing}
          />
        </div>

        {/* 4-Language Selector (or Auto-Detect) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sandstone-200 bg-sandstone-50/70 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-700">
            <Globe className="h-4 w-4 text-deepteal-700" />
            <span>Speech / Input Language:</span>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select pilgrim language">
            <button
              type="button"
              onClick={() => setSelectedLang('auto')}
              disabled={recorder.isRecording || processing}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                selectedLang === 'auto'
                  ? 'bg-godavari-800 text-white shadow-sm'
                  : 'border border-sandstone-300 bg-white text-stone-700 hover:bg-sandstone-100'
              }`}
            >
              Auto-Detect
            </button>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setSelectedLang(lang.code)}
                disabled={recorder.isRecording || processing}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  selectedLang === lang.code
                    ? 'bg-deepteal-700 text-white shadow-sm'
                    : 'border border-sandstone-300 bg-white text-stone-700 hover:bg-sandstone-100'
                }`}
              >
                {lang.nativeName} ({lang.name})
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-sandstone-200 bg-gradient-to-b from-cream-50 to-white p-6 text-center">
          <MicrophoneButton
            isRecording={recorder.isRecording}
            isProcessing={processing}
            durationSec={recorder.durationSec}
            onStart={recorder.startRecording}
            onStop={handleStopAndSubmitVoice}
          />
          {!recorder.isRecording && !processing && !recorder.hasMicDevice && (
            <div className="mt-2 flex items-center justify-center">
              <span className="text-[11px] font-medium text-amber-700">
                No mic detected — type pilgrim query below
              </span>
            </div>
          )}
          {recorder.browserTranscript && recorder.isRecording && (
            <p className="mt-3 text-xs italic text-stone-500">
              Live capture: &ldquo;{recorder.browserTranscript}&rdquo;
            </p>
          )}
        </div>

        {/* Text alternative */}
        <form onSubmit={handleSendText} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Or type pilgrim question in Telugu, Tamil, English, or Hindi (తెలుగు / தமிழ் / हिन्दी / English)..."
            className="input-field flex-1"
            disabled={processing}
          />
          <button type="submit" disabled={processing} className="btn-saffron shrink-0">
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>

        {processing && (
          <div className="flex items-center gap-2.5 rounded-xl border border-deepteal-200 bg-deepteal-50 p-3.5 text-xs font-semibold text-deepteal-900">
            <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-deepteal-700" />
            <span>Detecting language, translating query, searching verified Pushkaralu knowledge base, and preparing audio...</span>
          </div>
        )}

        {(recorder.error || errorMsg) && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{recorder.error || errorMsg}</span>
            </div>
            {lastFailedAction && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1 rounded-full bg-red-700 px-3 py-1 text-[11px] font-bold text-white hover:bg-red-800"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            )}
          </div>
        )}

        {noticeMsg && (
          <div className="rounded-xl border border-saffron-200 bg-saffron-50 p-3.5 text-xs font-semibold text-saffron-800">
            {noticeMsg}
          </div>
        )}

        {/* Current Transcription & Answer */}
        {currentResult && !currentResult.ask_repeat && (
          <div className="space-y-4 border-t border-sandstone-200 pt-5">
            <TranscriptionPanel
              detectedLanguage={currentResult.detected_language}
              originalTranscription={currentResult.original_transcription}
              englishTranscription={currentResult.english_transcription}
              translationFailed={Boolean(currentResult.ai_metadata?.translation_failed)}
              translationError={currentResult.ai_metadata?.translation_error || ''}
            />

            <div
              className={`space-y-3 rounded-2xl border p-5 ${
                currentNeedsHuman
                  ? 'border-amber-300 bg-amber-50/60'
                  : 'border-deepteal-200 bg-deepteal-50/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-deepteal-800">
                  AI Verified Response ({currentResult.detected_language_name})
                </span>
                {currentNeedsHuman && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Unanswered — Human Volunteer Assistance Needed
                  </span>
                )}
              </div>

              {currentResult.ai_response_native ? (
                <p className="text-base font-bold leading-relaxed text-stone-900">
                  {currentResult.ai_response_native}
                </p>
              ) : (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                  Native-language translation unavailable ({currentResult.ai_metadata?.translation_error || 'provider error'}). Human volunteer assistance is required.
                </p>
              )}

              <p className="text-xs leading-relaxed text-stone-600">
                <strong>English Translation of AI Response:</strong> {currentResult.ai_response_english}
              </p>

              <AudioPlayer
                audioUrl={currentResult.audio_url}
                label={`Play / Replay (${currentResult.detected_language_name})`}
                player={player}
                fallbackNote={currentResult.ai_metadata?.tts?.error}
              />

              {currentResult.is_emergency && currentResult.emergency_cards?.length > 0 && (
                <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-rose-800">
                    <PhoneCall className="h-4 w-4" />
                    Immediate Emergency / Medical Contacts
                  </div>
                  {currentResult.emergency_cards.map((card) => (
                    <div key={card.entry_id} className="text-xs text-rose-900">
                      <span className="font-bold">{card.title}:</span> {card.contact_number} ({card.location})
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Recent Conversation History */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-stone-900">Recent Assisted Conversations</h3>
        {history.length === 0 ? (
          <div className="card-clean p-6 text-center text-sm text-stone-500">
            No conversations recorded yet in this session.
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <ChatMessage
                key={item.conversation_id}
                item={item}
                player={player}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
