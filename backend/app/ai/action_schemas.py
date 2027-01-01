from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class ConversationAction(BaseModel):
    """One action identified from a client conversation."""

    action_id: str = Field(
        description="Unique action ID, such as A1."
    )

    task: str = Field(
        description="Clear description of the action."
    )

    action_type: Literal[
        "follow_up",
        "document_collection",
        "client_communication",
        "renewal",
        "review",
        "other"
    ]

    priority: Literal["high", "medium", "low"]

    status: Literal["confirmed", "suggested"]

    client_name: str | None = None

    assigned_to: str | None = None

    deadline_text: str | None = Field(
        default=None,
        description="Original deadline wording from the conversation."
    )

    due_date: str | None = Field(
        default=None,
        description="Explicit calendar date in YYYY-MM-DD format."
    )

    source_excerpt: str = Field(
        description="Supporting text copied from the conversation."
    )

    approval_required: bool = True

    @field_validator("due_date")
    @classmethod
    def validate_due_date(cls, value):
        if value is None:
            return None

        try:
            parsed_date = date.fromisoformat(value)
        except ValueError:
            raise ValueError(
                "due_date must use YYYY-MM-DD format."
            )

        if parsed_date.isoformat() != value:
            raise ValueError(
                "due_date must use YYYY-MM-DD format."
            )

        return value


class ConversationActionResult(BaseModel):
    """Structured action extraction result."""

    actions: list[ConversationAction] = Field(
        default_factory=list
    )

    summary: str = ""

    requires_advisor_review: bool = True