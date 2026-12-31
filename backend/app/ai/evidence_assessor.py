import json

from pydantic import BaseModel, Field
from typing import Literal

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


# Gemini's assessment before attaching verified evidence references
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
    Assess whether retrieved evidence supports each claim.

    Gemini evaluates the evidence.
    This function attaches references from the actual
    retrieved evidence rather than trusting Gemini to
    generate document references.
    """

    if not claims:
        return []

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

    # Prepare and validate retrieved evidence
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

    # Prepare input for Gemini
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

    Your task is to evaluate each factual claim
    using ONLY the supplied retrieved evidence.

    Assessment rules:

    1. Use "supported" only when the evidence
       supports the claim.

    2. Use "contradicted" when the evidence
       directly conflicts with the claim.

    3. Use "insufficient_evidence" when the
       evidence does not establish the claim.

    4. Do not use outside knowledge.

    5. Do not invent evidence IDs.

    6. Include only evidence IDs that genuinely
       support your assessment.

    7. Assess every supplied claim exactly once.

    Input data:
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

    judgments = [
        ClaimJudgment.model_validate(item)
        for item in json.loads(response.text)
    ]

    # Validate that Gemini assessed every claim exactly once
    expected_ids = [claim.claim_id for claim in claims]
    actual_ids = [item.claim_id for item in judgments]

    if len(expected_ids) != len(set(expected_ids)):
        raise ValueError("Duplicate claim IDs were supplied.")

    if (
        len(actual_ids) != len(set(actual_ids))
        or set(actual_ids) != set(expected_ids)
    ):
        raise RuntimeError(
            "Gemini did not return exactly one assessment "
            "for every supplied claim."
        )

    # Attach references using the original retrieved evidence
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