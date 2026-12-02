from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

from backend.rag.splitter import create_chunks


PDF_PATH = "documents/Guidelines-PromptWars26.pdf"
VECTOR_DB_PATH = "chroma_db"


def create_vector_store():
    print("Creating chunks...")

    documents = create_chunks(PDF_PATH)

    print(f"Created {len(documents)} chunks.")

    print("Loading embedding model...")

    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )

    print("Creating Chroma vector store...")

    vector_store = Chroma.from_documents(
        documents=documents,
        embedding=embeddings,
        persist_directory=VECTOR_DB_PATH,
        collection_name="promptwars_documents",
    )

    print("Vector store created successfully.")

    return vector_store


if __name__ == "__main__":
    create_vector_store()