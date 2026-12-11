import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Square,
  Sparkles,
  Globe,
  MessageSquare,
  AudioLines,
  Info,
} from 'lucide-react';
import { LANGUAGES } from '../data/translations';
import { AI_DEMO_RESPONSES } from '../data/mockData';

function matchDemoAnswer(question, lang) {
  const q = question.toLowerCase();
  if (
    q.includes('ghat') ||
    q.includes('bath') ||
    q.includes('snanam') ||
    q.includes('స్నాన') ||
    q.includes('ఘాట్') ||
    q.includes('स्नान') ||
    q.includes('घाट')
  ) {
    return AI_DEMO_RESPONSES.ghats[lang];
  }
  if (
    q.includes('medical') ||
    q.includes('doctor') ||
    q.includes('hospital') ||
    q.includes('health') ||
    q.includes('aid') ||
    q.includes('వైద్య') ||
    q.includes('ఆసుపత్రి') ||
    q.includes('चिकित्सा') ||
    q.includes('अस्पताल') ||
    q.includes('डॉक्टर')
  ) {
    return AI_DEMO_RESPONSES.medical[lang];
  }
  if (
    q.includes('water') ||
    q.includes('drink') ||
    q.includes('thirst') ||
    q.includes('తాగునీరు') ||
    q.includes('తాగునీటి') ||
    q.includes('నీరు') ||
    q.includes('पेयजल') ||
    q.includes('पानी')
  ) {
    return AI_DEMO_RESPONSES.water[lang];
  }
  if (
    q.includes('bus') ||
    q.includes('train') ||
    q.includes('station') ||
    q.includes('transport') ||
    q.includes('reach') ||
    q.includes('బస్') ||
    q.includes('రవాణా') ||
    q.includes('बस') ||
    q.includes('स्टेशन') ||
    q.includes('परिवहन')
  ) {
    return AI_DEMO_RESPONSES.bus[lang];
  }
  if (
    q.includes('park') ||
    q.includes('car') ||
    q.includes('vehicle') ||
    q.includes('పార్కింగ్') ||
    q.includes('पार्किंग') ||
    q.includes('वाहन')
  ) {
    return AI_DEMO_RESPONSES.parking[lang];
  }
  return AI_DEMO_RESPONSES.escalate[lang];
}

export default function VoiceAssistant({ t, lang, setLang, externalQuestion, clearExternalQuestion }) {
  const va = t.voiceAssistant;
  const activeLangObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  const [mode, setMode] = useState('speak'); // 'speak' | 'chat'
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: va.welcomeMessage,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [speechNotice, setSpeechNotice] = useState('');

  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const speechRecognitionSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const speechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Keep welcome message synced when user changes portal language (if still only welcome or add indicator)
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome' ? { ...m, text: va.welcomeMessage } : m
      )
    );
  }, [va.welcomeMessage]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  useEffect(() => {
    if (externalQuestion) {
      handleSendQuestion(externalQuestion);
      clearExternalQuestion?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalQuestion]);

  const stopSpeaking = () => {
    if (speechSynthesisSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  };

  const handleSpeakMessage = (msg) => {
    if (!speechSynthesisSupported) {
      setSpeechNotice('Audio playback (SpeechSynthesis) is not supported in this browser.');
      return;
    }
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(msg.text);
    utterance.lang = activeLangObj.speechLang;
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleSendQuestion = (textToSend) => {
    const trimmed = (textToSend ?? inputText).trim();
    if (!trimmed) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const replyText = matchDemoAnswer(trimmed, lang);
    const botMsg = {
      id: `bot-${Date.now() + 1}`,
      sender: 'assistant',
      text: replyText,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInputText('');
    setMode('chat');
  };

  const handleToggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (!speechRecognitionSupported) {
      setSpeechNotice(va.speechUnavailable);
      return;
    }

    setSpeechNotice('');
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = activeLangObj.speechLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInputText(transcript);
        handleSendQuestion(transcript);
      }
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setSpeechNotice(
        'Microphone access was blocked or unavailable. You can still type below or try a sample voice query.'
      );
    };
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleSimulateVoiceDemo = () => {
    setSpeechNotice('');
    setIsListening(true);
    const sampleQ = va.examples[0];
    setTimeout(() => {
      setIsListening(false);
      handleSendQuestion(sampleQ);
    }, 1100);
  };

  return (
    <section
      id="voice-assistant"
      className="py-14 sm:py-18 bg-gradient-to-br from-saffron-100/60 via-sandstone-100 to-indigo-50/70 border-y border-sandstone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-saffron-200 text-saffron-800 text-xs font-bold uppercase tracking-wide shadow-sm mb-3">
            <AudioLines className="w-3.5 h-3.5 text-saffron-600" />
            {va.eyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">
            {va.title}
          </h2>
          <p className="text-espresso-700 mt-2.5 text-base sm:text-lg">
            {va.subtitle}
          </p>
        </div>

        {/* Reference-2 Inspired Centered Card + Side Conversational Panel */}
        <div className="max-w-5xl mx-auto bg-white rounded-[32px] border border-sandstone-200 shadow-soft overflow-hidden">
          {/* Top Bar inside Assistant */}
          <div className="px-5 sm:px-8 py-4 border-b border-sandstone-200 bg-sandstone-50/80 flex flex-wrap items-center justify-between gap-3">
            {/* Speak / Chat Tabs (Reference 2 motif) */}
            <div className="inline-flex items-center rounded-xl bg-sandstone-200/70 p-1">
              <button
                type="button"
                onClick={() => setMode('speak')}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all inline-flex items-center gap-1.5 ${
                  mode === 'speak'
                    ? 'bg-white text-espresso-900 shadow-sm'
                    : 'text-espresso-700 hover:text-espresso-900'
                }`}
              >
                <Mic className="w-4 h-4 text-saffron-600" />
                {va.speakTab}
              </button>
              <button
                type="button"
                onClick={() => setMode('chat')}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all inline-flex items-center gap-1.5 ${
                  mode === 'chat'
                    ? 'bg-white text-espresso-900 shadow-sm'
                    : 'text-espresso-700 hover:text-espresso-900'
                }`}
              >
                <MessageSquare className="w-4 h-4 text-godavari-700" />
                {va.chatTab}
              </button>
            </div>

            {/* Selected Language Indicator + Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-espresso-700 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-saffron-600" />
                {va.selectedLangLabel}:
              </span>
              <div className="inline-flex rounded-xl border border-sandstone-200 bg-white p-0.5">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      lang === l.code
                        ? 'bg-saffron-600 text-white'
                        : 'text-espresso-700 hover:bg-sandstone-100'
                    }`}
                  >
                    {l.nativeLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Demo Indicator */}
          <div className="px-5 sm:px-8 py-2.5 bg-amber-50/70 border-b border-amber-100 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-saffron-600" />
              {va.demoBadge}
            </span>
            <span className="font-bold text-saffron-800">
              Active Voice: {activeLangObj.nativeLabel} ({activeLangObj.speechLang})
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Voice & Quick Questions Stage (Inspired by Reference 2) */}
            <div className="lg:col-span-5 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-sandstone-200 flex flex-col items-center justify-between text-center bg-gradient-to-b from-white to-sandstone-50/70">
              <div className="w-full">
                {/* Glowing Voice Orb + Large Microphone Button */}
                <div className="relative inline-flex items-center justify-center my-4">
                  {isListening && (
                    <>
                      <span className="absolute w-28 h-28 rounded-full bg-saffron-400/40 animate-pulse-ring" />
                      <span className="absolute w-32 h-32 rounded-full bg-marigold-400/30 animate-ping" />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label="Toggle microphone voice input"
                    className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-glow transition-all ${
                      isListening
                        ? 'bg-gradient-to-br from-rose-500 to-saffron-600 text-white scale-105'
                        : 'bg-gradient-to-br from-saffron-500 via-marigold-500 to-indigo-600 text-white hover:scale-105'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-10 h-10" />
                    ) : (
                      <Mic className="w-10 h-10" />
                    )}
                  </button>
                </div>

                <h3 className="font-serif text-2xl font-bold text-espresso-900 mt-1">
                  {va.welcomeHeading}
                </h3>
                <p
                  className={`text-sm font-semibold mt-1.5 ${
                    isListening ? 'text-rose-600 animate-pulse' : 'text-saffron-700'
                  }`}
                >
                  {isListening ? va.listeningText : va.tapMicHint}
                </p>

                {/* Bottom Voice Controls Row (Mic, Stop Audio, Sample Voice Demo) */}
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    disabled={!speakingMsgId}
                    className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
                      speakingMsgId
                        ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                        : 'bg-sandstone-100 border-sandstone-200 text-espresso-700/40 cursor-not-allowed'
                    }`}
                    title="Stop Audio Playback"
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSimulateVoiceDemo}
                    className="px-3.5 py-2 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-bold transition-colors"
                  >
                    {va.simulateVoiceBtn}
                  </button>
                </div>

                {/* Friendly Speech Recognition Unavailable Notice */}
                {(!speechRecognitionSupported || speechNotice) && (
                  <div className="mt-4 rounded-2xl bg-sandstone-100 border border-sandstone-200 px-3.5 py-2.5 text-xs text-espresso-800 flex items-start gap-2 text-left">
                    <Info className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                    <span>{speechNotice || va.speechUnavailable}</span>
                  </div>
                )}
              </div>

              {/* Example Question Pills */}
              <div className="w-full mt-6 pt-5 border-t border-sandstone-200">
                <div className="text-xs font-bold uppercase tracking-wider text-espresso-700 mb-3">
                  {va.exampleHeading}
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {va.examples.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => handleSendQuestion(ex)}
                      className="px-3.5 py-2 rounded-full border border-sandstone-300 bg-white hover:border-saffron-400 hover:bg-saffron-50 text-xs sm:text-sm font-medium text-espresso-800 transition-all text-left shadow-sm"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Conversation & Text Input Area */}
            <div className="lg:col-span-7 flex flex-col h-[490px] sm:h-[520px] bg-sandstone-50/40">
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-4">
                {messages.map((msg) => {
                  const isBot = msg.sender === 'assistant';
                  const isPlaying = speakingMsgId === msg.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isBot ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3.5 shadow-sm ${
                          isBot
                            ? 'bg-white border border-sandstone-200 text-espresso-900 rounded-tl-sm'
                            : 'bg-gradient-to-r from-saffron-600 to-saffron-500 text-white rounded-tr-sm'
                        }`}
                      >
                        <p className="text-sm sm:text-base leading-relaxed">
                          {msg.text}
                        </p>
                        {isBot && (
                          <div className="mt-2.5 pt-2 border-t border-sandstone-100 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-espresso-700/70">
                              Pushkara Mitra • {activeLangObj.nativeLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSpeakMessage(msg)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                                isPlaying
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-saffron-50 hover:bg-saffron-100 text-saffron-800'
                              }`}
                            >
                              {isPlaying ? (
                                <>
                                  <Square className="w-3 h-3 fill-current" />
                                  {va.stopAudio}
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" />
                                  {va.playAudio}
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Text Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendQuestion();
                }}
                className="p-4 sm:p-5 bg-white border-t border-sandstone-200 flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={va.inputPlaceholder}
                  className="flex-1 px-4 py-3 rounded-2xl border border-sandstone-300 bg-sandstone-50 text-sm sm:text-base text-espresso-900 placeholder:text-espresso-700/60 focus:outline-none focus:ring-2 focus:ring-saffron-400"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-sm sm:text-base shadow-sm transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">{va.sendBtn}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
