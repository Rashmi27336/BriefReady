import os

from pathlib import Path
from contextlib import asynccontextmanager

from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

BASE_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BASE_DIR / ".env")

from . import storage

from .analyzer import analyse_with_gemini

from .schemas import (
    AnalyzeRequest,
    ProjectSaveRequest,
    ProjectUpdateRequest,
    ComparisonRequest,
    AnalysisComparisonRequest,
    ClientMessageRequest,
)

from .services.readiness import calculate_readiness
from .services.risk_analyzer import analyze_risks
from .services.scope_detector import detect_scope_changes
from .services.comparison import compare_analyses
from .services.message_generator import generate_client_message


# --------------------------------------------------
# APPLICATION LIFESPAN
# --------------------------------------------------

@asynccontextmanager
async def lifespan(_: FastAPI):

    storage.initialize()

    yield


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="BriefReady API",
    version="2.0.0",
    description=(
        "Advanced evidence-based project "
        "requirement analysis platform."
    ),
    lifespan=lifespan,
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

allowed_origins = [
    "https://rashmi27336.github.io",
    "http://localhost:5173",
]

extra_origins = os.getenv("FRONTEND_ORIGIN", "")

allowed_origins.extend(
    item.strip()
    for item in extra_origins.split(",")
    if item.strip()
)

allowed_origins = list(set(allowed_origins))


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=["*"],
)


# --------------------------------------------------
# HOME ROUTE
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to BriefReady 2.0",
        "status": "running",
        "version": "2.0.0",
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/api/health")
def health():

    api_ready = bool(
        os.getenv("GEMINI_API_KEY", "").strip()
    )

    return {
        "status": "ok",
        "service": "BriefReady API",
        "version": "2.0.0",
        "ai_mode": (
            "gemini" if api_ready else "demo"
        ),
        "model": (
            os.getenv("GEMINI_MODEL")
            if api_ready else None
        ),
    }


# --------------------------------------------------
# AI PROJECT ANALYSIS
# --------------------------------------------------

@app.post("/api/analyze")
def analyze(payload: AnalyzeRequest):

    try:

        result = analyse_with_gemini(
            payload.project_text
        )

        analysis = result.model_dump()

        return {
            "analysis": analysis,
            "engine": (
                "gemini"
                if os.getenv("GEMINI_API_KEY", "").strip()
                else "demo"
            ),
            "readiness": calculate_readiness(analysis),
            "risks": analyze_risks(analysis),
        }

    except Exception as exc:

        raise HTTPException(
            status_code=502,
            detail=f"Analysis failed: {str(exc)[:350]}",
        ) from exc


# --------------------------------------------------
# PROJECT READINESS
# --------------------------------------------------

@app.post("/api/readiness")
def readiness(payload: AnalyzeRequest):

    result = analyse_with_gemini(
        payload.project_text
    )

    return calculate_readiness(
        result.model_dump()
    )


# --------------------------------------------------
# RISK ANALYSIS
# --------------------------------------------------

@app.post("/api/risks")
def risks(payload: AnalyzeRequest):

    result = analyse_with_gemini(
        payload.project_text
    )

    return analyze_risks(
        result.model_dump()
    )


# --------------------------------------------------
# SCOPE COMPARISON
# --------------------------------------------------

@app.post("/api/scope/compare")
def scope_compare(payload: ComparisonRequest):

    result = detect_scope_changes(
        payload.original_request,
        payload.updated_request,
    )

    return result


# --------------------------------------------------
# ANALYSIS COMPARISON
# --------------------------------------------------

@app.post("/api/analysis/compare")
def analysis_compare(
    payload: AnalysisComparisonRequest
):

    return compare_analyses(
        payload.old_analysis.model_dump(),
        payload.new_analysis.model_dump(),
    )


# --------------------------------------------------
# CLIENT MESSAGE GENERATOR
# --------------------------------------------------

@app.post("/api/client-message")
def client_message(
    payload: ClientMessageRequest
):

    analysis = payload.analysis.model_dump()

    message = generate_client_message(
        analysis
    )

    return {
        "message": message,
        "tone": payload.tone,
    }


# --------------------------------------------------
# PROJECT MANAGEMENT
# --------------------------------------------------

@app.get("/api/projects")
def projects_list():

    return {
        "projects": storage.list_projects()
    }


@app.post("/api/projects", status_code=201)
def projects_create(payload: ProjectSaveRequest):

    project = storage.save_project(
        payload.title,
        payload.original_request,
        payload.analysis.model_dump(),
    )

    return {
        "project": project
    }


@app.get("/api/projects/{project_id}")
def projects_get(project_id: int):

    project = storage.get_project(project_id)

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    return {
        "project": project
    }


@app.put("/api/projects/{project_id}")
def projects_update(
    project_id: int,
    payload: ProjectUpdateRequest
):

    project = storage.update_project(
        project_id,
        payload.title,
        payload.analysis.model_dump(),
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    return {
        "project": project
    }


@app.get("/api/projects/{project_id}/versions")
def project_versions(project_id: int):

    if not storage.get_project(project_id):

        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    return {
        "versions": storage.get_versions(project_id)
    }


@app.delete("/api/projects/{project_id}")
def projects_delete(project_id: int):

    if not storage.delete_project(project_id):

        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    return {
        "deleted": True
    }