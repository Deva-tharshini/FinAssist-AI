
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class EvidenceMetadata(BaseModel):
    document_id: str
    source_name: str
    document_title: str
    source_type: str
    language: str
    page_number: int | None = Field(default=None, ge=1)
    section: str | None = None
    published_at: date | None = None
    effective_from: date | None = None
    effective_to: date | None = None
    source_url: str | None = None


class EvidenceItem(BaseModel):
    evidence_id: str
    text: str
    relevance_score: float = Field(ge=0.0, le=1.0)
    metadata: EvidenceMetadata


class EvidenceRetrievalRequest(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)
    filters: dict[str, str] | None = None


class EvidenceRetrievalResponse(BaseModel):
    query: str
    retrieval_status: Literal["success", "no_results", "error"]
    evidence: list[EvidenceItem] = Field(default_factory=list)
    message: str | None = None
