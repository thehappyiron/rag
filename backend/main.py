from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel

from backend.rag.qa import ask_question
from backend.rag.splitter import create_chunks

from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings


app = FastAPI(
    title="RAG API",
    description="Document Question Answering API",
    version="1.0.0",
)


DOCUMENTS_DIR = Path("documents")
VECTOR_DB_PATH = "chroma_db"
COLLECTION_NAME = "promptwars_documents"


class QuestionRequest(BaseModel):
    question: str


def get_embeddings():
    return HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )


def get_vector_store():
    return Chroma(
        persist_directory=VECTOR_DB_PATH,
        collection_name=COLLECTION_NAME,
        embedding_function=get_embeddings(),
    )


@app.get("/")
def root():
    return {
        "message": "RAG API is running"
    }


# -------------------------
# ASK QUESTION
# -------------------------

@app.post("/ask")
def ask(request: QuestionRequest):
    return ask_question(request.question)


# -------------------------
# UPLOAD PDF
# -------------------------

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No filename provided."
        )

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    DOCUMENTS_DIR.mkdir(exist_ok=True)

    file_path = DOCUMENTS_DIR / file.filename

    # Prevent duplicate filename
    if file_path.exists():
        return {
            "message": "This PDF already exists and was not indexed again.",
            "filename": file.filename,
            "chunks_added": 0,
        }

    contents = await file.read()

    with open(file_path, "wb") as f:
        f.write(contents)

    try:
        documents = create_chunks(str(file_path))

        if not documents:
            file_path.unlink(missing_ok=True)

            raise HTTPException(
                status_code=400,
                detail="No text could be extracted from the PDF."
            )

        vector_store = get_vector_store()

        vector_store.add_documents(documents)

        return {
            "message": "PDF uploaded and indexed successfully.",
            "filename": file.filename,
            "chunks_added": len(documents),
        }

    except HTTPException:
        raise

    except Exception as e:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# -------------------------
# LIST DOCUMENTS
# -------------------------

@app.get("/documents")
def list_documents():

    DOCUMENTS_DIR.mkdir(exist_ok=True)

    documents = []

    for file_path in DOCUMENTS_DIR.glob("*.pdf"):

        documents.append({
            "filename": file_path.name
        })

    return {
        "documents": documents
    }


# -------------------------
# DELETE DOCUMENT
# -------------------------

@app.delete("/documents/{filename}")
def delete_document(filename: str):

    vector_store = get_vector_store()

    # Delete all Chroma chunks belonging to this PDF
    vector_store.delete(
        where={
            "filename": filename
        }
    )

    # Delete physical PDF if it exists
    file_path = DOCUMENTS_DIR / filename

    if file_path.exists():
        file_path.unlink()

    return {
        "message": "Document deleted successfully.",
        "filename": filename
    }