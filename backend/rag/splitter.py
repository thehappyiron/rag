from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter


def create_chunks(pdf_path: str):
    reader = PdfReader(pdf_path)

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["\n\n", "\n", ". ", " ", ""],
    )

    documents = []

    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text()

        if not text or not text.strip():
            continue

        page_documents = splitter.create_documents(
            [text],
            metadatas=[
                {
                    "source": pdf_path,
                    "filename": pdf_path.split("/")[-1].split("\\")[-1],
                    "page": page_number,
                }
            ],
        )

        documents.extend(page_documents)

    return documents