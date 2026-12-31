from collections import defaultdict


class ConversationContext:
    """
    Manage conversation history for FinAssist AI.

    Each conversation is stored separately
    using its unique conversation ID.
    """

    def __init__(self, max_messages: int = 10):

        if not isinstance(max_messages, int) or isinstance(max_messages, bool):
            raise TypeError("max_messages must be an integer.")

        if max_messages <= 0:
            raise ValueError("max_messages must be greater than zero.")

        self.max_messages = max_messages
        self.conversations = defaultdict(list)

    def add_message(
        self,
        conversation_id: str,
        role: str,
        content: str
    ):
        """Add a user or assistant message."""

        if not isinstance(conversation_id, str) or not conversation_id.strip():
            raise ValueError("Conversation ID cannot be empty.")

        if role not in ["user", "assistant"]:
            raise ValueError("Invalid message role.")

        if not isinstance(content, str) or not content.strip():
            raise ValueError("Message content cannot be empty.")

        self.conversations[conversation_id].append({
            "role": role,
            "content": content
        })

        self.conversations[conversation_id] = (
            self.conversations[conversation_id][-self.max_messages:]
        )

    def get_history(self, conversation_id: str) -> list:
        """
        Return a copy of conversation history.

        Changes to stored history will not modify
        previously retrieved history snapshots.
        """

        return [
            message.copy()
            for message in self.conversations.get(
                conversation_id,
                []
            )
        ]

    def clear_history(self, conversation_id: str):
        """Clear a particular conversation."""

        self.conversations.pop(conversation_id, None)