from typing import Literal
from pydantic import BaseModel, Field, field_validator

Status = Literal["confirmed", "unclear", "missing"]
Priority = Literal["critical", "important", "optional"]


class Requirement(BaseModel):
    id: str
    category: str
    text: str
    status: Status
    evidence: str = ""
    reason: str
    priority: Priority = "important"


class VagueTerm(BaseModel):
    term: str
    evidence: str
    why_unclear: str
    clarification_hint: str


class MissingDecision(BaseModel):
    decision: str
    why_it_matters: str
    priority: Priority


class ClientQuestion(BaseModel):
    question: str
    priority: Priority
    why_it_matters: str
    related_to: str


class BriefDraft(BaseModel):
    project_title: str
    objective: str
    confirmed_deliverables: list[str]
    confirmed_constraints: list[str]
    responsibilities: list[str]
    unresolved_items: list[str]
    scope_exclusions: list[str]


class AnalysisResult(BaseModel):
    project_title: str
    executive_summary: str
    requirements: list[Requirement]
    vague_terms: list[VagueTerm]
    missing_decisions: list[MissingDecision]
    client_questions: list[ClientQuestion]
    brief: BriefDraft


class AnalyzeRequest(BaseModel):
    project_text: str = Field(min_length=8, max_length=12000)

    @field_validator("project_text")
    @classmethod
    def non_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Please enter a project request.")
        return value.strip()


class ProjectSaveRequest(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    original_request: str = Field(min_length=1, max_length=12000)
    analysis: AnalysisResult


class ProjectUpdateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    analysis: AnalysisResult


class ComparisonRequest(BaseModel):
    original_request: str = Field(min_length=1, max_length=12000)
    updated_request: str = Field(min_length=1, max_length=12000)


class AnalysisComparisonRequest(BaseModel):
    old_analysis: AnalysisResult
    new_analysis: AnalysisResult


class ClientMessageRequest(BaseModel):
    analysis: AnalysisResult
    tone: Literal["professional", "friendly", "formal"] = "professional"