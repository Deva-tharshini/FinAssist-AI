from backend.app.ai.schemas import CandidateResponse
from backend.app.ai.decision_passport_schemas import DecisionPassport


def generate_decision_passport(
    candidate: CandidateResponse,
    user_query: str
) -> DecisionPassport:
    """
    Generate an explainable Financial Decision Passport
    from an AI candidate response.
    """

    if not isinstance(candidate, CandidateResponse):
        raise TypeError(
            "Expected a CandidateResponse object."
        )

    if not user_query or not user_query.strip():
        raise ValueError(
            "User query cannot be empty."
        )

    if not candidate.answer or not candidate.answer.strip():
        raise ValueError(
            "AI response cannot be empty."
        )

    claims = candidate.claims
    assessments = candidate.evidence_assessments

    if not claims:
        overall_status = "no_claims"

        explanation = (
            "No factual claims were identified "
            "for evidence assessment."
        )

    else:
        assessment_map = {
            item.claim_id: item
            for item in assessments
        }

        statuses = [
            assessment_map[claim.claim_id].status
            if claim.claim_id in assessment_map
            else "insufficient_evidence"
            for claim in claims
        ]

        supported = statuses.count("supported")
        contradicted = statuses.count("contradicted")
        insufficient = statuses.count("insufficient_evidence")

        if supported == len(claims):
            overall_status = "fully_supported"

            explanation = (
                "All identified factual claims have "
                "supporting evidence."
            )

        elif supported > 0:
            overall_status = "partially_supported"

            explanation = (
                f"{supported} claims are supported, "
                f"{contradicted} are contradicted, and "
                f"{insufficient} lack sufficient evidence."
            )

        elif contradicted > 0:
            overall_status = "unsupported"

            explanation = (
                f"No claims are verified as supported. "
                f"{contradicted} claims are contradicted, "
                f"and {insufficient} lack sufficient evidence."
            )

        else:
            overall_status = "insufficient_evidence"

            explanation = (
                f"All {len(claims)} identified claims lack "
                "sufficient evidence. "
                "No claims were confirmed as contradicted."
            )

    return DecisionPassport(
        user_query=user_query.strip(),
        ai_response=candidate.answer,
        language=candidate.language,
        intent=candidate.intent,
        claims=claims,
        evidence_assessments=assessments,
        overall_evidence_status=overall_status,
        advisor_review_required=True,
        explanation=explanation
    )