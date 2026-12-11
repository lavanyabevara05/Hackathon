import React, { useState } from 'react';
import { translations } from './data/translations';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import FestivalIntroduction from './components/FestivalIntroduction';
import AssistanceChannels from './components/AssistanceChannels';
import VoiceAssistant from './components/VoiceAssistant';
import PilgrimInformation from './components/PilgrimInformation';
import SystemWorkflow from './components/SystemWorkflow';
import HelpdeskBridge from './components/HelpdeskBridge';
import Footer from './components/Footer';

export default function App() {
  const [lang, setLang] = useState('en');
  const [externalQuestion, setExternalQuestion] = useState('');
  const t = translations[lang];

  const handleAskAssistant = (topic) => {
    const prompt =
      lang === 'te'
        ? `${topic} గురించి వివరాలు చెప్పండి`
        : lang === 'hi'
        ? `${topic} के बारे में जानकारी दें`
        : `Where can I find ${topic}?`;
    setExternalQuestion(prompt);
    const el = document.getElementById('voice-assistant');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-sandstone-50 bg-sacred-pattern">
      <Navbar t={t} lang={lang} setLang={setLang} />

      <main className="flex-1">
        <HeroSection t={t} />
        <FestivalIntroduction t={t} />
        <AssistanceChannels t={t} lang={lang} setLang={setLang} />
        <VoiceAssistant
          t={t}
          lang={lang}
          setLang={setLang}
          externalQuestion={externalQuestion}
          clearExternalQuestion={() => setExternalQuestion('')}
        />
        <PilgrimInformation
          t={t}
          lang={lang}
          onAskAssistant={handleAskAssistant}
        />
        <SystemWorkflow t={t} />
        <HelpdeskBridge lang={lang} />
      </main>

      <Footer t={t} />
    </div>
  );
}
