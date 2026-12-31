import pytest
from unittest.mock import MagicMock, patch

from backend.app.ai.response_generator import generate_candidate_response
from backend.app.ai.schemas import CandidateResponse


@patch("backend.app.ai.response_generator.get_gemini_client")
def test_generate_candidate_response(mock_get_client):

    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    {
        "answer": "I can help check the policy details.",
        "language": "English",
        "intent": "policy_query",
        "claims": [],
        "evidence_assessments": []
    }
    """

    result = generate_candidate_response(
        user_query="Check my policy details"
    )

    assert isinstance(result, CandidateResponse)
    assert result.language == "English"
    assert result.intent == "policy_query"