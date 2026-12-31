import json

import pytest

from types import SimpleNamespace

from backend.app.ai import intent_classifier

from backend.app.ai.intent_classifier import (
    IntentClassification,
    classify_intent
)


def mock_gemini_response(
    intent="greeting",
    language="English",
    explanation="The user is greeting the assistant."
):
    return SimpleNamespace(
        text=json.dumps({
            "intent": intent,
            "detected_language": language,
            "explanation": explanation
        })
    )


def test_classify_greeting(monkeypatch):

    class MockModels:

        def generate_content(self, **kwargs):
            return mock_gemini_response()

    class MockClient:
        models = MockModels()

    monkeypatch.setattr(
        intent_classifier,
        "get_gemini_client",
        lambda: MockClient()
    )

    result = classify_intent("Hello")

    assert isinstance(result, IntentClassification)
    assert result.intent == "greeting"
    assert result.detected_language == "English"


def test_classify_financial_advice_request(monkeypatch):

    class MockModels:

        def generate_content(self, **kwargs):
            return mock_gemini_response(
                intent="financial_advice_request",
                explanation="The user requests personalized investment advice."
            )

    class MockClient:
        models = MockModels()

    monkeypatch.setattr(
        intent_classifier,
        "get_gemini_client",
        lambda: MockClient()
    )

    result = classify_intent(
        "Which mutual fund should I invest in?"
    )

    assert result.intent == "financial_advice_request"


def test_classify_hindi_language(monkeypatch):

    class MockModels:

        def generate_content(self, **kwargs):
            return mock_gemini_response(
                intent="general_information",
                language="Hindi",
                explanation="The user asks a general financial question in Hindi."
            )

    class MockClient:
        models = MockModels()

    monkeypatch.setattr(
        intent_classifier,
        "get_gemini_client",
        lambda: MockClient()
    )

    result = classify_intent(
        "म्यूचुअल फंड क्या है?"
    )

    assert result.detected_language == "Hindi"
    assert result.intent == "general_information"


def test_classify_telugu_language(monkeypatch):

    class MockModels:

        def generate_content(self, **kwargs):
            return mock_gemini_response(
                intent="general_information",
                language="Telugu",
                explanation="The user asks a general financial question in Telugu."
            )

    class MockClient:
        models = MockModels()

    monkeypatch.setattr(
        intent_classifier,
        "get_gemini_client",
        lambda: MockClient()
    )

    result = classify_intent(
        "మ్యూచువల్ ఫండ్ అంటే ఏమిటి?"
    )

    assert result.detected_language == "Telugu"
    assert result.intent == "general_information"


def test_empty_query():

    with pytest.raises(ValueError):
        classify_intent("")


def test_whitespace_query():

    with pytest.raises(ValueError):
        classify_intent("   ")


def test_invalid_query_type():

    with pytest.raises(TypeError):
        classify_intent(123)


def test_invalid_intent_response():

    with pytest.raises(Exception):
        IntentClassification(
            intent="unknown_intent",
            detected_language="English",
            explanation="Invalid intent."
        )
