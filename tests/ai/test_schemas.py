import pytest
from pydantic import ValidationError

from backend.app.ai.schemas import (
    Claim,
    EvidenceReference,
    EvidenceAssessment,
    CandidateResponse,
)


def test_valid_claim():
    claim = Claim(
        claim_id="C1",
        claim_text="Policy expires on 15 March 2027"
    )

    assert claim.claim_id == "C1"


def test_invalid_evidence_status():
    with pytest.raises(ValidationError):
        EvidenceAssessment(
            claim_id="C1",
            status="maybe",
            explanation="Uncertain"
        )


def test_valid_candidate_response():
    response = CandidateResponse(
        answer="Your policy expires on 15 March 2027.",
        language="English",
        intent="policy_expiry"
    )

    assert response.language == "English"