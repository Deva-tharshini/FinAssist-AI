import pytest

from backend.app.ai.conversation_context import ConversationContext


def test_add_user_message():
    context = ConversationContext()

    context.add_message(
        "USER001",
        "user",
        "What is a mutual fund?"
    )

    history = context.get_history("USER001")

    assert len(history) == 1
    assert history[0]["role"] == "user"
    assert history[0]["content"] == "What is a mutual fund?"


def test_add_assistant_message():
    context = ConversationContext()

    context.add_message(
        "USER001",
        "assistant",
        "A mutual fund pools money from investors."
    )

    history = context.get_history("USER001")

    assert len(history) == 1
    assert history[0]["role"] == "assistant"


def test_separate_conversations():
    context = ConversationContext()

    context.add_message("USER001", "user", "Hello")
    context.add_message("USER002", "user", "Hi")

    assert len(context.get_history("USER001")) == 1
    assert len(context.get_history("USER002")) == 1


def test_maximum_message_limit():
    context = ConversationContext(max_messages=3)

    for number in range(5):
        context.add_message(
            "USER001",
            "user",
            f"Message {number}"
        )

    history = context.get_history("USER001")

    assert len(history) == 3
    assert history[0]["content"] == "Message 2"
    assert history[-1]["content"] == "Message 4"


def test_clear_history():
    context = ConversationContext()

    context.add_message("USER001", "user", "Hello")
    context.clear_history("USER001")

    assert context.get_history("USER001") == []


def test_invalid_role():
    context = ConversationContext()

    with pytest.raises(ValueError):
        context.add_message(
            "USER001",
            "invalid",
            "Hello"
        )


def test_empty_content():
    context = ConversationContext()

    with pytest.raises(ValueError):
        context.add_message(
            "USER001",
            "user",
            ""
        )


def test_history_snapshot_does_not_change():
    context = ConversationContext()

    context.add_message(
        "USER001",
        "user",
        "What is a mutual fund?"
    )

    history_snapshot = context.get_history("USER001")

    context.add_message(
        "USER001",
        "assistant",
        "A mutual fund pools money from investors."
    )

    assert len(history_snapshot) == 1
    assert len(context.get_history("USER001")) == 2
