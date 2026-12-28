
import re


def chunk_extracted_pages(
    extracted_pages: list[dict],
    chunk_size: int = 500,
    overlap: int = 80
) -> list[dict]:
    """
    Split PDF text into sentence-aware chunks.
    Preserve page numbers and avoid cutting sentences
    whenever possible.
    """

    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than zero.")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError(
            "overlap must be non-negative and smaller than chunk_size."
        )

    chunks = []

    for page in extracted_pages:
        text = re.sub(r"\s+", " ", page["text"]).strip()
        page_number = page["page_number"]

        if not text:
            continue

        sentences = re.split(r"(?<=[.!?])\s+", text)

        current_chunk = ""
        chunk_index = 1

        for sentence in sentences:
            if not sentence:
                continue

            candidate = (
                f"{current_chunk} {sentence}".strip()
                if current_chunk else sentence
            )

            if len(candidate) <= chunk_size:
                current_chunk = candidate
                continue

            if current_chunk:
                chunks.append({
                    "page_number": page_number,
                    "chunk_index": chunk_index,
                    "text": current_chunk
                })
                chunk_index += 1

            # Keep some previous context as overlap.
            words = current_chunk.split()
            overlap_text = ""

            for word in reversed(words):
                candidate_overlap = f"{word} {overlap_text}".strip()

                if len(candidate_overlap) > overlap:
                    break

                overlap_text = candidate_overlap

            current_chunk = f"{overlap_text} {sentence}".strip()

        if current_chunk:
            chunks.append({
                "page_number": page_number,
                "chunk_index": chunk_index,
                "text": current_chunk
            })

    return chunks
