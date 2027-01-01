from unittest.mock import patch

from backend.app.ai.schemas import (
    CandidateResponse,
    Claim,
    EvidenceAssessment
)

from backend.app.ai.assistant_passport_service import (
    ask_assistant_with_passport
)


def create_candidate():
    return CandidateResponse(
        answer="The policy renewal period is 30 days.",
        language="English",
        intent="renewal_query",
        claims=[
            Claim(
                claim_id="C1",
                claim_text="The policy renewal period is 30 days."
            )
        ],
        evidence_assessments=[
            EvidenceAssessment(
                claim_id="C1",
                status="supported",
                explanation="Supported by policy evidence."
            )
        ]
    )


@patch(
    "backend.app.ai.assistant_passport_service.ask_assistant"
)
def test_assistant_returns_response_and_passport(
    mock_assistant
):
    mock_assistant.return_value = create_candidate()

    result = ask_assistant_with_passport(
        query="What is the policy renewal period?"
    )

    assert result.candidate_response.answer == (
        "The policy renewal period is 30 days."
    )

    assert result.decision_passport.user_query == (
        "What is the policy renewal period?"
    )

    assert result.decision_passport.overall_evidence_status == (
        "fully_supported"
    )

    assert result.decision_passport.advisor_review_required is True


@patch(
    "backend.app.ai.assistant_passport_service.ask_assistant"
)
def test_conversation_details_are_forwarded(mock_assistant):
    mock_assistant.return_value = create_candidate()

    ask_assistant_with_passport(
        query="Check my renewal.",
        language="English",
        conversation_id="conversation-123"
    )

    mock_assistant.assert_called_once_with(
        query="Check my renewal.",
        language="English",
        conversation_id="conversation-123"
    )


@patch(
    "backend.app.ai.assistant_passport_service.ask_assistant"
)
def test_passport_preserves_claim_assessments(mock_assistant):
    mock_assistant.return_value = create_candidate()

    result = ask_assistant_with_passport(
        query="Check renewal."
    )

    passport = result.decision_passport

    assert len(passport.claims) == 1
    assert len(passport.evidence_assessments) == 1
    assert passport.evidence_assessments[0].status == "supported"