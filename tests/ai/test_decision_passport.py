import pytest

from backend.app.ai.schemas import (
    CandidateResponse,
    Claim,
    EvidenceAssessment
)

from backend.app.ai.decision_passport import (
    generate_decision_passport
)


def create_candidate(statuses):
    claims = [
        Claim(
            claim_id=f"C{i}",
            claim_text=f"Test claim {i}"
        )
        for i in range(1, len(statuses) + 1)
    ]

    assessments = [
        EvidenceAssessment(
            claim_id=f"C{i}",
            status=status,
            explanation="Test evidence assessment."
        )
        for i, status in enumerate(statuses, start=1)
    ]

    return CandidateResponse(
        answer="This is a test financial response.",
        language="English",
        intent="general_information",
        claims=claims,
        evidence_assessments=assessments
    )


def test_fully_supported_claims():
    candidate = create_candidate(["supported"])

    passport = generate_decision_passport(
        candidate,
        "Test question"
    )

    assert passport.overall_evidence_status == "fully_supported"


def test_partially_supported_claims():
    candidate = create_candidate([
        "supported",
        "insufficient_evidence"
    ])

    passport = generate_decision_passport(
        candidate,
        "Test question"
    )

    assert passport.overall_evidence_status == "partially_supported"


def test_contradicted_claims():
    candidate = create_candidate(["contradicted"])

    passport = generate_decision_passport(
        candidate,
        "Test question"
    )

    assert passport.overall_evidence_status == "unsupported"


def test_missing_evidence_assessment():
    candidate = CandidateResponse(
        answer="Test response.",
        language="English",
        intent="general_information",
        claims=[
            Claim(
                claim_id="C1",
                claim_text="Test claim"
            )
        ],
        evidence_assessments=[]
    )

    passport = generate_decision_passport(
        candidate,
        "Test question"
    )

    assert (
        passport.overall_evidence_status
        == "insufficient_evidence"
    )

    assert "lack sufficient evidence" in passport.explanation


def test_all_claims_have_insufficient_evidence():
    candidate = create_candidate([
        "insufficient_evidence",
        "insufficient_evidence"
    ])

    passport = generate_decision_passport(
        candidate,
        "Test question"
    )

    assert (
        passport.overall_evidence_status
        == "insufficient_evidence"
    )

    assert "No claims were confirmed as contradicted" in (
        passport.explanation
    )


def test_contradicted_and_insufficient_claims():
    candidate = create_candidate([
        "contradicted",
        "insufficient_evidence"
    ])

    passport = generate_decision_passport(
        candidate,
        "Test question"
    )

    assert passport.overall_evidence_status == "unsupported"


def test_no_claims():
    candidate = create_candidate([])

    passport = generate_decision_passport(
        candidate,
        "Test question"
    )

    assert passport.overall_evidence_status == "no_claims"


def test_advisor_review_is_mandatory():
    candidate = create_candidate(["supported"])

    passport = generate_decision_passport(
        candidate,
        "Test question"
    )

    assert passport.advisor_review_required is True


def test_original_question_is_preserved():
    candidate = create_candidate(["supported"])

    passport = generate_decision_passport(
        candidate,
        "What is my policy renewal date?"
    )

    assert passport.user_query == "What is my policy renewal date?"


def test_empty_question_is_rejected():
    candidate = create_candidate(["supported"])

    with pytest.raises(ValueError):
        generate_decision_passport(candidate, "")


def test_invalid_candidate_is_rejected():
    with pytest.raises(TypeError):
        generate_decision_passport(
            "invalid",
            "Test question"
        )