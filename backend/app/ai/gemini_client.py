import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai


# Find the project root directory
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Load environment variables
load_dotenv(PROJECT_ROOT / ".env")


# Gemini configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.8-flash"
)


def get_gemini_client():
    """Create and return a Gemini API client."""

    if not GEMINI_API_KEY:
        raise RuntimeError(
            "Gemini API key is missing. Check your .env file."
        )

    return genai.Client(api_key=GEMINI_API_KEY)


def generate_response(prompt: str) -> str:
    """Send a prompt to Gemini and return its response."""

    client = get_gemini_client()

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return response.text