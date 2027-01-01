from datetime import datetime, timezone
from uuid import uuid4
from typing import Literal

from pydantic import BaseModel, Field

from backend.app.ai.schemas import (
    Claim,
    EvidenceAssessment
)


class DecisionPassport(BaseModel):
    """
    Explainable record of an AI-generated financial response.
    """

    passport_id: str = Field(
        default_factory=lambda: str(uuid4())
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    user_query: str

    ai_response: str

    language: str

    intent: str

    claims: list[Claim] = Field(
        default_factory=list
    )

    evidence_assessments: list[EvidenceAssessment] = Field(
        default_factory=list
    )

    overall_evidence_status: Literal[
        "fully_supported",
        "partially_supported",
        "unsupported",
        "insufficient_evidence",
        "no_claims"
    ]

    advisor_review_required: bool = True

    explanation: str