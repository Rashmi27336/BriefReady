# BuildReady — AI Project Brief Intelligence

A React + FastAPI MVP for turning vague client project requests into clear, evidence-linked project briefs.

## What is included

- Cinematic dark interface: animated aurora glows, floating interface cards, subtle grid/noise texture, glass panels, responsive layout, and reduced-motion support.
- Project request analysis using Gemini structured output when an API key is configured.
- Honest offline demo mode when no Gemini key is configured.
- Confirmed / Unclear / Missing classification.
- Evidence-linked requirements: the backend checks that quoted source text exists in the original request. Ungrounded AI requirement items are discarded.
- Vague-language detection and clarification hints.
- Prioritised client questions and missing decisions.
- Human review: edit requirement text/status/priority, add or remove requirements, edit brief sections.
- SQLite project history: create, open, update and delete saved projects.
- Export brief text; use browser Print → Save as PDF for a PDF copy.

## Requirements

- Node.js 20.19+ or 22.12+ recommended for the current Vite release.
- Python 3.10+.
- Internet connection for installing packages and using Gemini.

## Setup — Windows

### 1. Backend

Open a terminal in the `BuildReady` folder:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and add your Gemini API key:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-3.8-flash
DATABASE_PATH=./data/buildready.db
FRONTEND_ORIGIN=http://localhost:5173
```

Keep `.env` private. Do not paste the API key into React files or commit it to GitHub.

Start the backend:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend health: http://127.0.0.1:8000/api/health
API docs: http://127.0.0.1:8000/docs

### 2. Frontend — open a second terminal

From the `BuildReady` folder:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173.

## Setup — macOS / Linux

Terminal 1:

```bash
cd BuildReady/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add GEMINI_API_KEY
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Terminal 2:

```bash
cd BuildReady/frontend
npm install
npm run dev
```

## Demo mode

If `GEMINI_API_KEY` is blank, BuildReady uses a clearly labelled local heuristic demo analyser. It is useful for checking the UI and basic flow, but it is not equivalent to Gemini AI. For the hackathon demonstration, configure a working Gemini API key and confirm the sidebar reports **AI engine connected**.

## Important product rules

1. Keep the original client request unchanged.
2. Never call an inferred detail confirmed.
3. A requirement should have source evidence. The API verifies evidence phrases against the original text before returning them.
4. Missing items must be presented as questions or decisions to confirm, not as facts.
5. Human edits should be reviewed and saved before presenting the brief to a client.

## Main folder structure

```text
BuildReady/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── __init__.py
│       ├── main.py
│       ├── schemas.py
│       ├── analyzer.py
│       └── storage.py
├── frontend/
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       └── styles.css
└── scripts/
    ├── start-backend-windows.bat
    └── start-frontend-windows.bat
```

## Quick test request

```text
Build a modern website quickly for our local fitness studio. It should include member login, class information and a contact form. Make it simple and professional. We need it soon. The client will provide the logo and studio photos.
```

## Before deployment

- Set `GEMINI_API_KEY` as a secret environment variable on the backend host.
- Set `FRONTEND_ORIGIN` to the actual deployed frontend origin.
- Set the frontend build variable `VITE_API_BASE_URL` to the public backend origin (for example, `https://your-api.example.com`). Leave it blank for local development.
- Use HTTPS.
- Do not expose API keys or private client requests in public logs or screenshots.
- Test empty input, vague input, long input, API timeouts, invalid AI output, edits, save/update/delete and export.
- The included SQLite database is suitable for a small MVP/demo. For production multi-user use, add authentication, access controls, backups and a managed database.

## Build and verification

Frontend production build:

```bash
cd frontend
npm run build
```

Backend import check:

```bash
cd backend
python -m compileall app
```

## Honest disclosure

The no-key analyser is a heuristic demonstration. AI-powered analysis requires a valid Gemini API key and network access. The app does not include authentication, collaborative editing, file upload, or WhatsApp integration in this MVP.

Run the included backend unit tests (from `backend/` after dependencies are installed):

```bash
python -m unittest discover -s tests -v
```
