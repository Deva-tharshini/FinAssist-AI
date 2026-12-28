
from pathlib import Path

import pymupdf


def extract_pdf_pages(pdf_path: str | Path) -> list[dict]:
    """
    Extract text from each page of a PDF.

    Returns page numbers and extracted text.
    """
    file_path = Path(pdf_path)

    if not file_path.is_file():
        raise FileNotFoundError(
            f"PDF file not found: {file_path}"
        )

    extracted_pages = []

    with pymupdf.open(file_path) as document:
        if document.is_encrypted:
            raise ValueError("Encrypted PDFs are not supported.")

        for page_number, page in enumerate(document, start=1):
            text = page.get_text("text").strip()

            if text:
                extracted_pages.append({
                    "page_number": page_number,
                    "text": text
                })

    if not extracted_pages:
        raise ValueError("No readable text found in the PDF.")

    return extracted_pages
