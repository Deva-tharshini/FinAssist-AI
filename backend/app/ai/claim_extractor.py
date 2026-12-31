from google.genai import types

from backend.app.ai.gemini_client import (
    get_gemini_client,
    GEMINI_MODEL
)

from backend.app.ai.schemas import Claim


def extract_claims(answer: str) -> list[Claim]:
    """
    Extract individual factual claims from an AI-generated answer.
    """

    if not answer or not answer.strip():
        return []

    client = get_gemini_client()

    prompt = f"""
    Extract all individual factual claims from the following answer.

    Rules:
    1. Split multiple factual statements into separate claims.
    2. Preserve the original meaning.
    3. Do not add new information.
    4. Give each claim a unique ID starting from C1.
    5. Return an empty claims list if there are no factual claims.

    Answer:
    {answer}
    """

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=list[Claim]
        )
    )

    if not response.text:
        raise RuntimeError(
            "Gemini returned an empty claim extraction response."
        )

    return [
        Claim.model_validate(item)
        for item in __import__("json").loads(response.text)
    ]