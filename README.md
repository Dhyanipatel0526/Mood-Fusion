# Mood Fusion — Live Emotion Recognition + Mood Tracker (React + FastAPI + SQLite)

A full-stack **live** mood tracking project:
- **Frontend (React/Vite):** login, analyze text emotion in real-time, save mood entries, view analytics charts.
- **Backend (FastAPI):** auth (JWT), emotion detection endpoint, CRUD for mood entries.
- **Database (SQLite):** stores users + mood entries (with detected emotion + confidence + timestamps).

> Emotion detection uses a HuggingFace Transformers pipeline (downloads the model on first run and caches it locally).

## 1) Project Structure
```
mood-fusion/
  backend/   # FastAPI API + SQLite DB
  frontend/  # React UI
```

## 2) Requirements
- Python 3.10+ (recommended)
- Node.js 18+ (recommended)

## 3) Quick Start (Local)

### A) Backend
```bash
cd backend
python -m venv .venv
# mac/linux
source .venv/bin/activate
# windows
# .venv\Scripts\activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Backend will start at: `http://localhost:8000`

### B) Frontend
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend will start at: `http://localhost:5173`

## 4) First Run Notes (Model Download)
The first time you call **Analyze**, the backend will download a small emotion model from HuggingFace.
- It is automatically cached (so next runs are fast).
- If you are offline, run once while online to cache it.

## 5) Demo Flow
1. Register a user
2. Login
3. Type a sentence like:
   - "I feel amazing today!"
   - "I'm stressed and tired"
4. Click **Analyze & Save**
5. View the **Analytics** tab for charts

## 6) API Docs
FastAPI provides swagger docs at:
- `http://localhost:8000/docs`

## 7) Make a GitHub Repo
1. Create an empty repo on GitHub
2. Upload this folder (or push with git)
3. Share your repo link like:
`https://github.com/<username>/mood-fusion`

---

### Author
Dhyani Snehal Patel (LIU)
