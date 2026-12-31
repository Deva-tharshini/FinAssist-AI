from backend.app.ai.response_generator import (
    generate_candidate_response,
    contextualize_query
)

from backend.app.ai.claim_extractor import (
    extract_claims
)

from backend.app.ai.evidence_assessor import (
    assess_claims
)

from backend.app.ai.schemas import CandidateResponse

from backend.app.ai.conversation_context import (
    ConversationContext
)

from backend.app.rag.retrieval.mock_retriever import (
    retrieve_evidence
)


# Temporary in-memory conversation manager.
# A unique conversation ID must be supplied
# to maintain conversation history.
conversation_manager = ConversationContext(
    max_messages=10
)


def ask_assistant(
    query: str,
    language: str = "English",
    conversation_id: str | None = None
) -> CandidateResponse:
    """
    Complete FinAssist AI workflow.

    1. Retrieve previous conversation history.
    2. Contextualize follow-up questions.
    3. Retrieve evidence.
    4. Generate a candidate response.
    5. Extract factual claims.
    6. Assess claims against retrieved evidence.
    7. Store the successful conversation.
    """

    if not query or not query.strip():
        raise ValueError("User query cannot be empty.")

    if conversation_id is not None:
        if not conversation_id.strip():
            raise ValueError("Conversation ID cannot be empty.")

        history = conversation_manager.get_history(
            conversation_id
        )
    else:
        history = []

    # Step 1: Contextualize the current question
    if history:
        retrieval_query = contextualize_query(
            user_query=query,
            conversation_history=history
        )
    else:
        retrieval_query = query

    # Step 2: Retrieve evidence
    retrieval_result = retrieve_evidence(
        query=retrieval_query,
        top_k=5
    )

    if not isinstance(retrieval_result, dict):
        raise RuntimeError(
            "Invalid evidence retrieval response."
        )

    if retrieval_result.get("retrieval_status") != "success":
        raise RuntimeError(
            "Evidence retrieval was unsuccessful."
        )

    # Step 3: Validate retrieved evidence
    evidence_items = retrieval_result.get(
        "evidence",
        []
    )

    if not isinstance(evidence_items, list):
        raise RuntimeError(
            "Invalid evidence format received from RAG."
        )

    if not evidence_items:
        raise RuntimeError(
            "No supporting evidence was retrieved. "
            "Cannot generate a grounded response."
        )

    # Step 4: Prepare retrieved evidence context
    context_parts = []

    for item in evidence_items:

        if not isinstance(item, dict):
            raise RuntimeError(
                "Invalid evidence item received from RAG."
            )

        metadata = item.get("source_metadata", {})

        if not isinstance(metadata, dict):
            raise RuntimeError(
                "Invalid evidence metadata."
            )

        context_parts.append(
            f"""
Evidence ID: {item.get('evidence_id')}
Document: {metadata.get('document_title')}
Page: {metadata.get('page_number')}
Passage: {item.get('retrieved_text')}
"""
        )

    evidence_context = "\n".join(context_parts)

    # Step 5: Generate candidate response
    candidate_response = generate_candidate_response(
        user_query=query,
        language=language,
        context=evidence_context,
        conversation_history=history
    )

    if not isinstance(candidate_response, CandidateResponse):
        raise RuntimeError(
            "Invalid candidate response received."
        )

    # Step 6: Extract factual claims
    claims = extract_claims(
        candidate_response.answer
    )

    # Step 7: Assess claims against retrieved evidence
    evidence_assessments = assess_claims(
        claims=claims,
        evidence=evidence_items
    )

    # Step 8: Attach claim assessments
    candidate_response.claims = claims

    candidate_response.evidence_assessments = (
        evidence_assessments
    )

    # Step 9: Store only successfully processed conversations
    if conversation_id is not None:

        conversation_manager.add_message(
            conversation_id,
            "user",
            query
        )

        conversation_manager.add_message(
            conversation_id,
            "assistant",
            candidate_response.answer
        )

    return candidate_response