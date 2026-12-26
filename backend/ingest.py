from app.services.document_loader import load_all_pdfs
from app.services.chunking import chunk_documents
from app.services.vector_store import index_chunks

if __name__ == "__main__":
    print("Loading FinBase PDFs...")
    records = load_all_pdfs()
    print(f"Loaded {len(records)} pages.")
    print("Chunking & deduplicating...")
    chunks = chunk_documents(records)
    print(f"Created {len(chunks)} unique chunks.")
    print("Indexing into ChromaDB...")
    total = index_chunks(chunks, reset=True)
    print(f"Done! Stored {total} chunks in ChromaDB.")
