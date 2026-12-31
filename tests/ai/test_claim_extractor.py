from unittest.mock import MagicMock, patch

from backend.app.ai.claim_extractor import extract_claims
from backend.app.ai.schemas import Claim


@patch("backend.app.ai.claim_extractor.get_gemini_client")
def test_extract_claims(mock_get_client):

    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    [
        {
            "claim_id": "C1",
            "claim_text": "The policy expires on 15 March 2027."
        },
        {
            "claim_id": "C2",
            "claim_text": "The renewal period is 30 days."
        }
    ]
    """

    result = extract_claims(
        "Your policy expires on 15 March 2027. "
        "The renewal period is 30 days."
    )

    assert len(result) == 2
    assert isinstance(result[0], Claim)
    assert result[0].claim_id == "C1"
    assert result[1].claim_id == "C2"


@patch("backend.app.ai.claim_extractor.get_gemini_client")
def test_extract_claims_from_empty_answer(mock_get_client):

    result = extract_claims("")

    assert result == []
    mock_get_client.assert_not_called()