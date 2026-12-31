import json

from google.genai import types

from backend.app.ai.gemini_client import (
    get_gemini_client,
    GEMINI_MODEL
)

from backend.app.ai.schemas import CandidateResponse


def contextualize_query(
    user_query: str,
    conversation_history: list[dict]
) -> str:
    """
    Convert a follow-up question into a standalone
    retrieval query using conversation history.
    """

    if not conversation_history:
        return user_query

    client = get_gemini_client()

    history = json.dumps(
        conversation_history,
        ensure_ascii=False
    )

    prompt = f"""
    Convert the latest user question into a standalone
    search query using the conversation history.

    Conversation history:
    {history}

    Latest user question:
    {user_query}

    Rules:
    1. Resolve references using conversation history.
    2. Preserve the user's actual intent.
    3. Do not answer the question.
    4. Do not introduce new financial facts.
    5. Return only the standalone search query.
    """

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt
    )

    if not response.text or not response.text.strip():
        raise RuntimeError(
            "Gemini could not contextualize the query."
        )

    return response.text.strip()


def generate_candidate_response(
    user_query: str,
    language: str = "English",
    context: str = "",
    conversation_history: list[dict] | None = None
) -> CandidateResponse:
    """
    Generate a structured candidate response using Gemini.
    """

    client = get_gemini_client()

    history = json.dumps(
        conversation_history or [],
        ensure_ascii=False
    )

    prompt = f"""
    You are the AI assistant for FinAssist AI.

    User question:
    {user_query}

    Preferred language:
    {language}

    Verified retrieved evidence:
    {context if context else "No verified evidence provided."}

    Previous conversation history:
    {history}

    Instructions:
    1. Respond in the requested language.
    2. Use conversation history only for dialogue continuity.
    3. Do not treat previous AI responses as verified facts.
    4. Use supplied retrieved evidence for factual financial claims.
    5. Do not invent client information or evidence.
    6. Do not fabricate document IDs or page numbers.
    7. Separate factual claims clearly.
    8. Do not provide personalized financial product recommendations.
    9. Return only data matching the required schema.
    """

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=CandidateResponse
        )
    )

    if not response.text:
        raise RuntimeError(
            "Gemini returned an empty response."
        )

    return CandidateResponse.model_validate_json(
        response.text
    )