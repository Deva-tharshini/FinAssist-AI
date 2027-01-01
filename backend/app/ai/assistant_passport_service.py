from pydantic import BaseModel

from backend.app.ai.assistant import ask_assistant
from backend.app.ai.schemas import CandidateResponse
from backend.app.ai.decision_passport import (
    generate_decision_passport
)
from backend.app.ai.decision_passport_schemas import (
    DecisionPassport
)


class AssistantPassportResult(BaseModel):
    candidate_response: CandidateResponse
    decision_passport: DecisionPassport


def ask_assistant_with_passport(
    query: str,
    language: str = "English",
    conversation_id: str | None = None
) -> AssistantPassportResult:
    """
    Generate an AI response together with its
    Financial Decision Passport.
    """

    candidate = ask_assistant(
        query=query,
        language=language,
        conversation_id=conversation_id
    )

    passport = generate_decision_passport(
        candidate=candidate,
        user_query=query
    )

    return AssistantPassportResult(
        candidate_response=candidate,
        decision_passport=passport
    )