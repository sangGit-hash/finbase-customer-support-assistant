from typing import Dict, List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.services.retriever import retrieve_context
from app.services.llm_service import generate_grounded_answer
from app.services.vector_store import get_collection

app = FastAPI(title="FinBase AI Customer Support Assistant", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CONVERSATIONS: Dict[str, List[Dict]] = {}

class ChatRequest(BaseModel):
    question: str
    conversation_id: Optional[str] = "default"
    category: Optional[str] = None

@app.get("/health")
def health():
    return {"status": "ok", "indexed_chunks": get_collection().count()}

@app.post("/api/chat")
def chat(req: ChatRequest):
    question = req.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    session_id = req.conversation_id or "default"
    history = CONVERSATIONS.setdefault(session_id, [])
    try:
        hits = retrieve_context(query=question, category=req.category)
        result = generate_grounded_answer(question=question, retrieved_chunks=hits, history=history)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"RAG pipeline error: {str(e)}")
    history.append({"role": "user", "content": question})
    history.append({"role": "assistant", "content": result["answer"]})
    return result
