@echo off
cd /d "%~dp0..\backend"
if not exist .venv (
  py -m venv .venv
  call .venv\Scripts\activate
  pip install -r requirements.txt
) else (
  call .venv\Scripts\activate
)
if not exist .env copy .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
