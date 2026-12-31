import pytest
from unittest.mock import patch

from backend.app.ai.assistant import ask_assistant
from backend.app.ai.schemas import (
    CandidateResponse,
    Claim,
    EvidenceAssessment,
    EvidenceReference,
)


@patch("backend.app.ai.assistant.assess_claims")
@patch("backend.app.ai.assistant.extract_claims")
@patch("backend.app.ai.assistant.generate_candidate_response")
@patch("backend.app.ai.assistant.retrieve_evidence")
def test_ask_assistant_complete_workflow(
    mock_retrieve,
    mock_generate,
    mock_extract,
    mock_assess
):

    # 1. Mock RAG retrieval
    mock_retrieve.return_value = {
        "query": "What are the renewal conditions?",
        "retrieval_status": "success",
        "evidence": [
            {
                "evidence_id": "E001",
                "retrieved_text": (
                    "Renewal conditions are mentioned here."
                ),
                "relevance_score": 0.92,
                "source_metadata": {
                    "document_title": "Sample Insurance Policy",
                    "page_number": 5
                }
            }
        ]
    }

    # 2. Mock Gemini candidate response
    mock_generate.return_value = CandidateResponse(
        answer="The renewal period is 30 days.",
        language="English",
        intent="policy_query"
    )

    # 3. Mock claim extraction
    mock_extract.return_value = [
        Claim(
            claim_id="C1",
            claim_text="The renewal period is 30 days."
        )
    ]

    # 4. Mock evidence assessment
    mock_assess.return_value = [
        EvidenceAssessment(
            claim_id="C1",
            status="supported",
            explanation="The retrieved passage supports the claim.",
            evidence=[
                EvidenceReference(
                    evidence_id="E001",
                    retrieved_text="Renewal conditions are mentioned here.",
                    source_metadata={
                        "document_title": "Sample Insurance Policy",
                        "page_number": 5
                    }
                )
            ]
        )
    ]

    # Execute complete workflow
    result = ask_assistant(
        "What are the renewal conditions?"
    )

    # Verify final response
    assert isinstance(result, CandidateResponse)
    assert len(result.claims) == 1
    assert result.claims[0].claim_id == "C1"

    assert len(result.evidence_assessments) == 1
    assert result.evidence_assessments[0].status == "supported"

    # Verify all four operations were called
    mock_retrieve.assert_called_once()
    mock_generate.assert_called_once()
    mock_extract.assert_called_once()
    mock_assess.assert_called_once()


@patch("backend.app.ai.assistant.assess_claims")
@patch("backend.app.ai.assistant.extract_claims")
@patch("backend.app.ai.assistant.generate_candidate_response")
@patch("backend.app.ai.assistant.retrieve_evidence")
def test_assistant_stops_when_evidence_is_missing(
    mock_retrieve,
    mock_generate,
    mock_extract,
    mock_assess
):

    mock_retrieve.return_value = {
        "query": "What are the renewal conditions?",
        "retrieval_status": "success",
        "evidence": []
    }

    with pytest.raises(
        RuntimeError,
        match="No supporting evidence"
    ):
        ask_assistant("What are the renewal conditions?")

    # Later operations must not execute
    mock_generate.assert_not_called()
    mock_extract.assert_not_called()
    mock_assess.assert_not_called()


@patch("backend.app.ai.assistant.generate_candidate_response")
@patch("backend.app.ai.assistant.retrieve_evidence")
def test_assistant_stops_when_retrieval_fails(
    mock_retrieve,
    mock_generate
):

    mock_retrieve.return_value = {
        "retrieval_status": "failed",
        "evidence": []
    }

    with pytest.raises(
        RuntimeError,
        match="Evidence retrieval was unsuccessful"
    ):
        ask_assistant("Check my policy.")

    mock_generate.assert_not_called()