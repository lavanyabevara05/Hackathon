# System Architecture — Pushkaralu Sahayak

```text
Pilgrim (Voice / Text in te, ta, en, hi)
   │
   ▼
React + Vite + Tailwind Frontend (frontend/)
   ├── Public Overview & Login (/login)
   ├── Volunteer Portal (/volunteer/*)
   │    ├── AI Voice Assistant (MediaRecorder + Auto Language Detection + Audio Replay)
   │    ├── Conversations & Replay
   │    ├── Helpdesk Escalation
   │    └── Shared Pushkaralu Knowledge Base
   └── Admin Command Center (/admin/*)
        ├── Overview & Analytics Charts
        ├── Helpdesk Management + Translation & Audio Publishing
        ├── Volunteer Account Provisioning
        ├── 14-Category Knowledge Base & Verification
        └── Location & Settings Management
   │
   ▼  REST API (/api/*) + WebSockets (/ws/notifications)
FastAPI Backend (backend/app/)
   ├── JWT Auth & Role RBAC Middleware (admin / volunteer)
   ├── Modular AI Pipeline (ai/)
   │    ├── speech_recognition/ -> Whisper Large V3 Turbo (HF API / OpenAI / Browser fallback)
   │    ├── language_detection/ -> Unicode script + langdetect + ASR hint (te, ta, en, hi)
   │    ├── translation/        -> NLLB-200 (HF) / Async Google GTX / deep-translator
   │    ├── knowledge_retrieval/-> Grounded retrieval + strict verified safety threshold
   │    └── text_to_speech/     -> IndicF5 endpoint / HF MMS-TTS / Edge Neural TTS / gTTS + Disk Cache
   └── MongoDB Motor (with local JSON fallback) + Static Audio Storage (backend/uploads/audio)
```
