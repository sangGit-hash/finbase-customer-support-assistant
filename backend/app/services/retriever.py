from typing import List, Dict, Optional
from app.config import TOP_K, MAX_DISTANCE_THRESHOLD
from app.services.vector_store import get_embedder, get_collection

def retrieve_context(
    query: str,
    top_k: int = TOP_K,
    category: Optional[str] = None,
    max_distance: float = MAX_DISTANCE_THRESHOLD,
) -> List[Dict]:
    embedder = get_embedder()
    collection = get_collection()
    query_embedding = embedder.encode([query]).tolist()
    where_filter = {"category": category} if category else None
    results = collection.query(
        query_embeddings=query_embedding,
        n_results=top_k,
        where=where_filter,
        include=["documents", "metadatas", "distances"],
    )
    hits = []
    docs = results.get("documents", [[]])[0]
    metas = results.get("metadatas", [[]])[0]
    dists = results.get("distances", [[]])[0]
    for doc, meta, dist in zip(docs, metas, dists):
        if dist <= max_distance:
            hits.append({"text": doc, "metadata": meta, "distance": round(float(dist), 4)})
    return hits
