import os
import time
import chromadb
from dotenv import load_dotenv
from google import genai
from typing import List, Dict
from app.config import VECTOR_DB_PATH, COLLECTION_NAME

load_dotenv()

EMBEDDING_MODEL_NAME = "gemini-embedding-001"

_embedder = None
_collection = None

class GeminiEmbedder:
    def __init__(self, api_key: str, model: str = EMBEDDING_MODEL_NAME):
        self.client = genai.Client(api_key=api_key)
        self.model = model

    def encode(self, texts, batch_size: int = 32, show_progress_bar: bool = False):
        if isinstance(texts, str):
            res = self.client.models.embed_content(
                model=self.model,
                contents=texts,
            )
            return res.embeddings[0].values

        all_embeddings = []
        total = len(texts)
        for i in range(0, total, batch_size):
            batch = texts[i : i + batch_size]
            res = self.client.models.embed_content(
                model=self.model,
                contents=batch,
            )
            all_embeddings.extend([e.values for e in res.embeddings])
            done = min(i + batch_size, total)
            if show_progress_bar:
                print(f"Embedded {done}/{total} chunks...")
            if done < total:
                time.sleep(22)  # Stay under free-tier 100 req/min limit
        return all_embeddings

def get_embedder() -> GeminiEmbedder:
    global _embedder
    if _embedder is None:
        api_key = os.getenv("GEMINI_API_KEY")
        _embedder = GeminiEmbedder(api_key=api_key)
    return _embedder

def get_collection():
    global _collection
    if _collection is None:
        client = chromadb.PersistentClient(path=VECTOR_DB_PATH)
        _collection = client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )
    return _collection

def index_chunks(chunks: List[Dict], reset: bool = False) -> int:
    client = chromadb.PersistentClient(path=VECTOR_DB_PATH)
    if reset:
        try:
            client.delete_collection(COLLECTION_NAME)
        except Exception:
            pass
    collection = client.get_or_create_collection(
        name=COLLECTION_NAME,
        metadata={"hnsw:space": "cosine"},
    )
    embedder = get_embedder()
    texts = [c["text"] for c in chunks]
    ids = [c["id"] for c in chunks]
    metadatas = [c["metadata"] for c in chunks]
    embeddings = embedder.encode(texts, batch_size=32, show_progress_bar=True)
    collection.upsert(ids=ids, documents=texts, embeddings=embeddings, metadatas=metadatas)
    return collection.count()
