import json
from typing import Literal

from pydantic import BaseModel, Field
from google.genai import types

from backend.app.ai.gemini_client import (
    get_gemini_client,
    GEMINI_MODEL
)

from backend.app.ai.schemas import (
    Claim,
    EvidenceReference,
    EvidenceAssessment
)


class ClaimJudgment(BaseModel):
    claim_id: str

    status: Literal[
        "supported",
        "contradicted",
        "insufficient_evidence"
    ]

    explanation: str

    evidence_ids: list[str] = Field(default_factory=list)


def assess_claims(
    claims: list[Claim],
    evidence: list[dict]
) -> list[EvidenceAssessment]:
    """
    Assess factual claims using only retrieved evidence.

    Gemini evaluates the claims.
    Evidence references are attached using the original
    retrieved evidence to prevent invented references.
    """

    if not claims:
        return []

    # No evidence means no claim can be verified.
    if not evidence:
        return [
            EvidenceAssessment(
                claim_id=claim.claim_id,
                status="insufficient_evidence",
                explanation="No retrieved evidence is available.",
                evidence=[]
            )
            for claim in claims
        ]

    # Validate claims.
    expected_ids = [claim.claim_id for claim in claims]

    if len(expected_ids) != len(set(expected_ids)):
        raise ValueError("Duplicate claim IDs were supplied.")

    # Validate and index retrieved evidence.
    evidence_lookup = {}

    for item in evidence:
        evidence_id = item.get("evidence_id")
        retrieved_text = item.get("retrieved_text")
        metadata = item.get("source_metadata", {})

        if not evidence_id or not retrieved_text:
            raise ValueError(
                "Retrieved evidence must contain "
                "evidence_id and retrieved_text."
            )

        if not isinstance(metadata, dict):
            raise ValueError(
                "source_metadata must be a dictionary."
            )

        if evidence_id in evidence_lookup:
            raise ValueError(
                f"Duplicate evidence ID: {evidence_id}"
            )

        evidence_lookup[evidence_id] = item

    # Prepare Gemini input.
    assessment_input = {
        "claims": [
            claim.model_dump()
            for claim in claims
        ],
        "evidence": evidence
    }

    prompt = f"""
You are an evidence assessment component
for FinAssist AI.

Your task is to evaluate every factual claim
using ONLY the supplied retrieved evidence.

ASSESSMENT RULES:

1. Use "supported" only when the supplied evidence
   clearly supports the claim.

2. Use "contradicted" when reliable supplied evidence
   directly conflicts with the claim.

3. Use "insufficient_evidence" when the evidence
   does not establish whether the claim is true.

4. Never use outside knowledge.

5. Never invent evidence IDs.

6. Include only evidence IDs that are relevant
   to the assessment.

7. Assess every supplied claim exactly once.

8. Carefully compare ALL supplied evidence passages
   before deciding the assessment status.

9. If two or more evidence passages provide
   incompatible factual values for the same claim,
   identify the conflict.

10. Do not arbitrarily select one conflicting value.

11. If the conflict cannot be resolved using
    reliable source authority, applicable dates,
    or policy versions, return
    "insufficient_evidence".

12. Explain the conflicting information and include
    the relevant evidence IDs.

13. A disagreement between sources must not be
    treated as proof that either source is correct.

14. Do not treat unrelated numbers or statements
    as conflicting evidence.

15. Do not assume that one source is more reliable
    unless the supplied evidence establishes why.

16. If evidence is incomplete, ambiguous, outdated,
    or inconsistent, prefer "insufficient_evidence"
    rather than making an unsupported conclusion.

INPUT DATA:

{json.dumps(assessment_input, ensure_ascii=False, indent=2)}
"""

    client = get_gemini_client()

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=list[ClaimJudgment]
        )
    )

    if not response.text:
        raise RuntimeError(
            "Gemini returned an empty evidence assessment."
        )

    try:
        raw_judgments = json.loads(response.text)

        if not isinstance(raw_judgments, list):
            raise ValueError(
                "Gemini response must contain a JSON list."
            )

        judgments = [
            ClaimJudgment.model_validate(item)
            for item in raw_judgments
        ]

    except (json.JSONDecodeError, ValueError) as error:
        raise RuntimeError(
            f"Invalid Gemini assessment response: {error}"
        ) from error

    # Validate that every claim was assessed exactly once.
    actual_ids = [
        judgment.claim_id
        for judgment in judgments
    ]

    if (
        len(actual_ids) != len(set(actual_ids))
        or set(actual_ids) != set(expected_ids)
    ):
        raise RuntimeError(
            "Gemini did not return exactly one assessment "
            "for every supplied claim."
        )

    # Attach references from the original evidence.
    final_assessments = []

    for judgment in judgments:

        references = []

        for evidence_id in judgment.evidence_ids:

            if evidence_id not in evidence_lookup:
                raise RuntimeError(
                    f"Gemini returned an unknown evidence ID: "
                    f"{evidence_id}"
                )

            item = evidence_lookup[evidence_id]

            references.append(
                EvidenceReference(
                    evidence_id=evidence_id,
                    retrieved_text=item["retrieved_text"],
                    relevance_score=item.get("relevance_score"),
                    source_metadata=item.get("source_metadata", {})
                )
            )

        final_assessments.append(
            EvidenceAssessment(
                claim_id=judgment.claim_id,
                status=judgment.status,
                explanation=judgment.explanation,
                evidence=references
            )
        )

    return final_assessments