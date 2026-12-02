from pathlib import Path
from pypdf import PdfReader


def load_pdf(file_path: str) -> str:
    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(f"PDF not found: {path}")

    reader = PdfReader(str(path))

    pages = []

    for page in reader.pages:
        text = page.extract_text()

        if text:
            pages.append(text)

    full_text = "\n\n".join(pages)

    if not full_text.strip():
        raise ValueError("No text could be extracted from the PDF.")

    return full_text


if __name__ == "__main__":
    pdf_path = "documents/Guidelines-PromptWars26.pdf"

    text = load_pdf(pdf_path)

    print("PDF loaded successfully.")
    print(f"Characters extracted: {len(text)}")
    print("\n--- FIRST 2000 CHARACTERS ---\n")
    print(text[:2000])