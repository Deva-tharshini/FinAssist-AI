from unittest.mock import MagicMock, patch

import pytest
from pydantic import ValidationError

from backend.app.ai.action_extractor import (
    extract_conversation_actions
)

from backend.app.ai.action_schemas import (
    ConversationActionResult,
    ConversationAction
)


@patch("backend.app.ai.action_extractor.get_gemini_client")
def test_extract_conversation_actions(mock_get_client):

    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    {
        "actions": [
            {
                "action_id": "A1",
                "task": "Collect pending policy documents",
                "action_type": "document_collection",
                "priority": "high",
                "status": "confirmed",
                "client_name": "Ravi",
                "assigned_to": "Advisor",
                "deadline_text": "by 15 January 2027",
                "due_date": "2027-01-15",
                "source_excerpt": "Please collect the pending policy documents by 15 January 2027.",
                "approval_required": true
            }
        ],
        "summary": "One document collection task was identified.",
        "requires_advisor_review": true
    }
    """

    result = extract_conversation_actions(
        "Client Ravi: Please collect the pending policy documents "
        "by 15 January 2027."
    )

    assert isinstance(result, ConversationActionResult)
    assert len(result.actions) == 1

    action = result.actions[0]

    assert isinstance(action, ConversationAction)
    assert action.action_id == "A1"
    assert action.client_name == "Ravi"
    assert action.priority == "high"
    assert action.due_date == "2027-01-15"
    assert action.approval_required is True

    assert result.requires_advisor_review is True


@patch("backend.app.ai.action_extractor.get_gemini_client")
def test_empty_conversation(mock_get_client):

    result = extract_conversation_actions("")

    assert result.actions == []
    assert result.requires_advisor_review is True

    mock_get_client.assert_not_called()


@patch("backend.app.ai.action_extractor.get_gemini_client")
def test_conversation_without_actions(mock_get_client):

    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    {
        "actions": [],
        "summary": "No actionable items found.",
        "requires_advisor_review": true
    }
    """

    result = extract_conversation_actions(
        "Hello, how are you today?"
    )

    assert result.actions == []
    assert result.summary == "No actionable items found."


@patch("backend.app.ai.action_extractor.get_gemini_client")
def test_invalid_response_raises_error(mock_get_client):

    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    Invalid JSON
    """

    with pytest.raises(ValueError):

        extract_conversation_actions(
            "Please call the client tomorrow."
        )


def test_invalid_conversation_type():

    with pytest.raises(TypeError):

        extract_conversation_actions(123)


# NEW SAFETY TESTS


def test_invalid_due_date_rejected():

    with pytest.raises(ValidationError):

        ConversationAction(
            action_id="A1",
            task="Collect documents",
            action_type="document_collection",
            priority="high",
            status="confirmed",
            due_date="2027-02-30",
            source_excerpt="Please collect documents."
        )


@patch("backend.app.ai.action_extractor.get_gemini_client")
def test_fabricated_source_excerpt_rejected(mock_get_client):

    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    {
        "actions": [
            {
                "action_id": "A1",
                "task": "Collect documents",
                "action_type": "document_collection",
                "priority": "medium",
                "status": "confirmed",
                "source_excerpt": "Send the documents immediately.",
                "approval_required": true
            }
        ],
        "summary": "One action found.",
        "requires_advisor_review": true
    }
    """

    with pytest.raises(ValueError, match="source excerpt"):

        extract_conversation_actions(
            "Please review the client account."
        )


@patch("backend.app.ai.action_extractor.get_gemini_client")
def test_duplicate_action_ids_rejected(mock_get_client):

    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    {
        "actions": [
            {
                "action_id": "A1",
                "task": "Call the client",
                "action_type": "follow_up",
                "priority": "medium",
                "status": "confirmed",
                "source_excerpt": "Please call the client."
            },
            {
                "action_id": "A1",
                "task": "Review the account",
                "action_type": "review",
                "priority": "low",
                "status": "confirmed",
                "source_excerpt": "Please review the account."
            }
        ],
        "summary": "Two actions found.",
        "requires_advisor_review": true
    }
    """

    with pytest.raises(ValueError, match="Duplicate action IDs"):

        extract_conversation_actions(
            "Please call the client. Please review the account."
        )


@patch("backend.app.ai.action_extractor.get_gemini_client")
def test_advisor_approval_always_required(mock_get_client):

    mock_client = MagicMock()
    mock_get_client.return_value = mock_client

    mock_client.models.generate_content.return_value.text = """
    {
        "actions": [
            {
                "action_id": "A1",
                "task": "Call the client",
                "action_type": "follow_up",
                "priority": "medium",
                "status": "confirmed",
                "source_excerpt": "Please call the client.",
                "approval_required": false
            }
        ],
        "summary": "One action found.",
        "requires_advisor_review": false
    }
    """

    result = extract_conversation_actions(
        "Please call the client."
    )

    assert result.actions[0].approval_required is True
    assert result.requires_advisor_review is True