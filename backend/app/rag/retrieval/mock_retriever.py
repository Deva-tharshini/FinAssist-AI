import json
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[4]

MOCK_RESPONSE_FILE = (
    PROJECT_ROOT
    / "datasets"
    / "evaluation"
    / "mock_retrieval_response.json"
)


def retrieve_evidence(
    query: str,
    top_k: int = 5,
    filters: dict | None = None
) -> dict:
    """
    Mock implementation of Nithila's retrieval interface.
    """

    with open(MOCK_RESPONSE_FILE, "r", encoding="utf-8") as file:
        response = json.load(file)

    response["query"] = query
    response["evidence"] = response["evidence"][:top_k]

    return response