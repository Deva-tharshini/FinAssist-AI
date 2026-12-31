import pytest
from unittest.mock import MagicMock, patch

from backend.app.ai.evidence_assessor import assess_claims
from backend.app.ai.schemas import (
    Claim,
    EvidenceAssessment
)


# Sample claim
@pytest.fixture
def sample_claims():
    return [
        Claim(
            claim_id="C1",
            claim_text="The renewal period is 30 days."
        )
    ]


# Sample retrieved evidence
@pytest.fixture
def sample_evidence():
    return [
        {
            "evidence_id": "E001",
            "retrieved_text": (
                "The renewal period is 30 days "
                "from the policy expiry date."
            ),
            "relevance_score": 0.95,
            "source_metadata": {
                "document_title": "Sample Policy",
                "source_name": "Mock Knowledge Base",
                "page_number": 5,
                "section": "Renewal",
                "language": "English"
            }
        }
    ]


@patch("backend.app.ai.evidence_assessor.get_gemini_client")
def test_supported_claim(
    mock_get_client,
    sample_claims,
    sample_evidence
):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    [
        {
            "claim_id": "C1",
            "status": "supported",
            "explanation": "The passage confirms the 30-day renewal period.",
            "evidence_ids": ["E001"]
        }
    ]
    """

    result = assess_claims(
        sample_claims,
        sample_evidence
    )

    assert len(result) == 1
    assert isinstance(result[0], EvidenceAssessment)
    assert result[0].status == "supported"
    assert result[0].evidence[0].evidence_id == "E001"


@patch("backend.app.ai.evidence_assessor.get_gemini_client")
def test_contradicted_claim(
    mock_get_client,
    sample_claims,
    sample_evidence
):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    [
        {
            "claim_id": "C1",
            "status": "contradicted",
            "explanation": "The supplied evidence conflicts with the claim.",
            "evidence_ids": ["E001"]
        }
    ]
    """

    result = assess_claims(
        sample_claims,
        sample_evidence
    )

    assert result[0].status == "contradicted"


@patch("backend.app.ai.evidence_assessor.get_gemini_client")
def test_insufficient_evidence(
    mock_get_client,
    sample_claims,
    sample_evidence
):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    [
        {
            "claim_id": "C1",
            "status": "insufficient_evidence",
            "explanation": "The passage does not establish the claim.",
            "evidence_ids": []
        }
    ]
    """

    result = assess_claims(
        sample_claims,
        sample_evidence
    )

    assert result[0].status == "insufficient_evidence"
    assert result[0].evidence == []


def test_no_evidence_returns_insufficient_evidence(
    sample_claims
):
    result = assess_claims(
        sample_claims,
        []
    )

    assert len(result) == 1
    assert result[0].status == "insufficient_evidence"
    assert result[0].evidence == []


@patch("backend.app.ai.evidence_assessor.get_gemini_client")
def test_unknown_evidence_id_is_rejected(
    mock_get_client,
    sample_claims,
    sample_evidence
):
    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    [
        {
            "claim_id": "C1",
            "status": "supported",
            "explanation": "Evidence supports the claim.",
            "evidence_ids": ["E999"]
        }
    ]
    """

    with pytest.raises(
        RuntimeError,
        match="unknown evidence ID"
    ):
        assess_claims(
            sample_claims,
            sample_evidence
        )