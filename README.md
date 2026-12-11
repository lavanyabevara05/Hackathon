# Pushkaralu Sahayak – Multilingual AI Pilgrim Assistance System

A complete, end-to-end multilingual AI voice assistant, volunteer workspace, and admin command center built for **Godavari Pushkaralu**.

Supports **four languages** with **automatic language detection** (no manual language selection required before speaking):
- **Telugu** (`te`)
- **Tamil** (`ta`)
- **English** (`en`)
- **Hindi** (`hi`)

---

## Key Capabilities

1. **Automatic Language Detection & Voice Pipeline (`ai/`):**
   - Captures audio via browser `MediaRecorder` API and sends to FastAPI `/api/assistant/voice`.
   - Modular ASR (`openai/whisper-large-v3-turbo` via Hugging Face Inference API, OpenAI/Groq Whisper compatible, local `faster-whisper`, or browser speech fallback when `HUGGINGFACE_API_KEY` is unset).
   - Automatic script & speech language detection across `te`, `ta`, `en`, `hi` (`ai/language_detection/language_detector.py`).
   - Dual display for volunteers: **Original Transcription** (native script) + **English Transcription**.
   - **Grounded Knowledge Retrieval** across 14 Pushkaralu categories; strictly answers only from `verified` records and automatically escalates unverified, ambiguous, or missing queries to the Admin Helpdesk.
   - **Multilingual TTS & Audio Caching** (`ai/text_to_speech/tts_service.py`): caches generated audio in `backend/uploads/audio/` for instant zero-cost Replay without re-calling AI models. Supports `AI4Bharat IndicF5` (`INDIC_TTS_URL`), Hugging Face `facebook/mms-tts-*`, plus `edge-tts` / `gTTS` for `te`, `ta`, `hi`, `en`.
2. **Role-Based Portals & JWT Authentication:**
   - **Admin Role:** Manage volunteers (create, edit, activate/deactivate, reset passwords, view activity), resolve helpdesk tickets (enter English solution -> translate to pilgrim's stored detected language -> edit -> generate native audio -> publish & notify volunteer in real time), manage 14-category Knowledge Base & Locations, view Reports & Analytics, broadcast announcements.
   - **Volunteer Role:** Dashboard stats, AI Voice Assistant, Conversation history with audio replay, Manual escalation (`Escalate to Admin`), Pushkaralu Information directory, Profile & password management.
3. **Real-Time WebSockets (`/ws/notifications`):**
   - Live alerts for `new_ticket`, `ticket_updated`, `solution_published`, and `notification_received`.
4. **Offline & Safety Guardrails:**
   - Never invents official ghat timings, medical camps, or phone numbers; demonstration placeholders are explicitly labeled `SAMPLE / UNVERIFIED`.
   - Offline unsent text queries are preserved locally in `localStorage` as **Pending Synchronization** without fabricating offline AI responses.

---

## Project Structure

```text
pushkaralu-sahayak/
├── frontend/          # React 18 + Vite + Tailwind CSS + Axios + WebSockets
├── backend/           # FastAPI + JWT + Motor MongoDB + WebSockets + Audio Storage
├── ai/                # Modular ASR, Language Detection, Translation, TTS, Knowledge Retrieval
├── scripts/           # seed_database.py, create_admin.py, test_ai.py
├── docs/              # API_DOCUMENTATION.md, DATABASE_SCHEMA.md, SYSTEM_ARCHITECTURE.md
├── tests/             # Pytest integration suite
└── docker-compose.yml # MongoDB + FastAPI Backend + Vite Frontend
```

---

## Local Setup & Execution

### 1. Environment Variables

Create `backend/.env` from `backend/.env.example` and `frontend/.env` from `frontend/.env.example`:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Key `backend/.env` variables:
- `MONGODB_URI`: MongoDB connection string (default `mongodb://localhost:27017`; if MongoDB is not running locally and `USE_LOCAL_DB_FALLBACK=true`, the backend automatically uses `backend/data/local_db.json`).
- `JWT_SECRET_KEY`: Strong secret for JWT signing.
- `HUGGINGFACE_API_KEY`: Hugging Face token for live `openai/whisper-large-v3-turbo`, `facebook/nllb-200-distilled-600M`, and `facebook/mms-tts-*`.
- `INDIC_TTS_URL`: Optional external Colab/GPU endpoint for AI4Bharat IndicF5 TTS.

### 2. Install & Seed Backend

```powershell
pip install -r backend/requirements.txt
python scripts/seed_database.py
```

### 3. Run FastAPI Backend

```powershell
uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

Verify health: `GET http://localhost:8000/api/health`

### 4. Run React Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` (Staff Login at `http://localhost:5173/login`).

---

## Demo Login Credentials (Seeded via `.env` / `seed_database.py`)

Default values in `backend/.env.example`:
- **Admin:** username `admin` (or `admin@pushkaralusahayak.org`) / password `Admin@Pushkaralu2027`
- **Volunteer:** username `volunteer1` (or `volunteer@pushkaralusahayak.org`) / password `Volunteer@2027`

---

## Running Tests

```powershell
pytest tests/test_pushkaralu_sahayak.py -v
python scripts/test_ai.py
```

## Docker Compose

```powershell
docker compose up --build
```
