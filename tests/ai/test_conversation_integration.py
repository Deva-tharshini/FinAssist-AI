from unittest.mock import patch

import pytest

from backend.app.ai.assistant import (
    ask_assistant,
    conversation_manager
)

from backend.app.ai.schemas import CandidateResponse


def mock_retrieval_result():
    return {
        "retrieval_status": "success",
        "evidence": [
            {
                "evidence_id": "E001",
                "retrieved_text": (
                    "Sample evidence for conversation testing."
                ),
                "relevance_score": 0.92,
                "source_metadata": {
                    "document_title": "Sample Document",
                    "page_number": 5
                }
            }
        ]
    }


def mock_candidate_response(answer):
    return CandidateResponse(
        answer=answer,
        language="English",
        intent="general_query"
    )


@patch("backend.app.ai.assistant.assess_claims")
@patch("backend.app.ai.assistant.extract_claims")
@patch("backend.app.ai.assistant.generate_candidate_response")
@patch("backend.app.ai.assistant.contextualize_query")
@patch("backend.app.ai.assistant.retrieve_evidence")
def test_follow_up_question_uses_conversation_history(
    mock_retrieve,
    mock_contextualize,
    mock_generate,
    mock_extract,
    mock_assess
):
    conversation_id = "TEST_FOLLOWUP_001"

    conversation_manager.clear_history(conversation_id)

    mock_retrieve.return_value = mock_retrieval_result()

    mock_generate.side_effect = [
        mock_candidate_response(
            "A mutual fund pools money from investors."
        ),
        mock_candidate_response(
            "Mutual funds offer several benefits."
        )
    ]

    mock_extract.return_value = []
    mock_assess.return_value = []

    mock_contextualize.return_value = (
        "What are the benefits of mutual funds?"
    )

    # First question
    ask_assistant(
        query="What is a mutual fund?",
        conversation_id=conversation_id
    )

    # Follow-up question
    ask_assistant(
        query="What are its benefits?",
        conversation_id=conversation_id
    )

    # Contextualization should happen for the follow-up
    mock_contextualize.assert_called_once()

    # RAG should receive the contextualized query
    assert (
        mock_retrieve.call_args_list[1].kwargs["query"]
        == "What are the benefits of mutual funds?"
    )

    # Gemini should receive previous conversation messages
    history = mock_generate.call_args_list[1].kwargs[
        "conversation_history"
    ]

    assert len(history) == 2
    assert history[0]["role"] == "user"
    assert history[1]["role"] == "assistant"

    # Both successful exchanges should be stored
    assert len(
        conversation_manager.get_history(conversation_id)
    ) == 4

    conversation_manager.clear_history(conversation_id)


@patch("backend.app.ai.assistant.assess_claims")
@patch("backend.app.ai.assistant.extract_claims")
@patch("backend.app.ai.assistant.generate_candidate_response")
@patch("backend.app.ai.assistant.contextualize_query")
@patch("backend.app.ai.assistant.retrieve_evidence")
def test_conversations_remain_separate(
    mock_retrieve,
    mock_contextualize,
    mock_generate,
    mock_extract,
    mock_assess
):
    id_one = "TEST_USER_001"
    id_two = "TEST_USER_002"

    conversation_manager.clear_history(id_one)
    conversation_manager.clear_history(id_two)

    mock_retrieve.return_value = mock_retrieval_result()

    mock_generate.side_effect = [
        mock_candidate_response("Answer for user one."),
        mock_candidate_response("Answer for user two."),
        mock_candidate_response("Follow-up for user one.")
    ]

    mock_extract.return_value = []
    mock_assess.return_value = []

    mock_contextualize.return_value = "Contextualized question"

    # First conversation
    ask_assistant(
        "Question from user one",
        conversation_id=id_one
    )

    # Second conversation
    ask_assistant(
        "Question from user two",
        conversation_id=id_two
    )

    # Follow-up in the first conversation
    ask_assistant(
        "Follow-up from user one",
        conversation_id=id_one
    )

    # Only the first conversation should be used
    history = mock_contextualize.call_args.kwargs[
        "conversation_history"
    ]

    assert len(history) == 2

    assert all(
        "user two" not in message["content"].lower()
        for message in history
    )

    assert len(conversation_manager.get_history(id_one)) == 4
    assert len(conversation_manager.get_history(id_two)) == 2

    conversation_manager.clear_history(id_one)
    conversation_manager.clear_history(id_two)


@patch("backend.app.ai.assistant.retrieve_evidence")
def test_failed_retrieval_does_not_store_conversation(
    mock_retrieve
):
    conversation_id = "TEST_FAILED_001"

    conversation_manager.clear_history(conversation_id)

    mock_retrieve.return_value = {
        "retrieval_status": "failed",
        "evidence": []
    }

    with pytest.raises(
        RuntimeError,
        match="Evidence retrieval was unsuccessful"
    ):
        ask_assistant(
            query="What is a mutual fund?",
            conversation_id=conversation_id
        )

    assert (
        conversation_manager.get_history(conversation_id)
        == []
    )

    conversation_manager.clear_history(conversation_id)