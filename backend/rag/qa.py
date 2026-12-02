import os

from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_groq import ChatGroq
from langchain_huggingface import HuggingFaceEmbeddings


load_dotenv()

VECTOR_DB_PATH = "chroma_db"
COLLECTION_NAME = "promptwars_documents"


def create_retriever():
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )

    vector_store = Chroma(
        persist_directory=VECTOR_DB_PATH,
        collection_name=COLLECTION_NAME,
        embedding_function=embeddings,
    )

    return vector_store.as_retriever(
        search_kwargs={"k": 3}
    )


def create_llm():
    return ChatGroq(
        model="openai/gpt-oss-20b",
        temperature=0,
        api_key=os.getenv("GROQ_API_KEY"),
    )


def ask_question(question: str):
    retriever = create_retriever()
    llm = create_llm()

    documents = retriever.invoke(question)

    if not documents:
        return {
            "answer": "I could not find this information in the uploaded documents.",
            "sources": [],
        }

    context_parts = []

    for document in documents:
        filename = document.metadata.get("filename", "Unknown")
        page = document.metadata.get("page", "Unknown")

        context_parts.append(
            f"[Document: {filename}, Page: {page}]\n"
            f"{document.page_content}"
        )

    context = "\n\n".join(context_parts)

    prompt = f"""
You are a document question-answering assistant.

Answer the user's question using ONLY the provided context.

Rules:
1. Do not use outside knowledge.
2. Do not invent information.
3. If the answer is not present in the context, say:
   "I could not find this information in the uploaded documents."
4. Give a concise and direct answer.

Context:
{context}

Question:
{question}

Answer:
"""

    response = llm.invoke(prompt)

    sources = []

    for document in documents:
        filename = document.metadata.get("filename", "Unknown")
        page = document.metadata.get("page", "Unknown")

        source_info = {
            "document": filename,
            "page": page,
        }

        if source_info not in sources:
            sources.append(source_info)

    return {
        "answer": response.content,
        "sources": sources,
    }


if __name__ == "__main__":
    question = input("\nAsk a question about the documents: ")

    result = ask_question(question)

    print("\n========== ANSWER ==========\n")
    print(result["answer"])

    print("\n========== SOURCES ==========\n")

    for source in result["sources"]:
        print(
            f"Document: {source['document']} | "
            f"Page: {source['page']}"
        )