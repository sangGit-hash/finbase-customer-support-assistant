\# FinBase AI Customer Support Assistant (RAG)



An AI-powered FinTech customer support assistant built with \*\*Retrieval-Augmented Generation (RAG)\*\* over six official FinBase product policy PDFs (`sample\_1.pdf` – `sample\_6.pdf`). Answers are grounded strictly in retrieved context, include backend-verified source citations, and safely abstain on out-of-scope questions.



\## Features

\- \*\*Document Ingestion \& Cleaning:\*\* Extracts text from 6 FinBase PDFs (152 pages) using PyMuPDF, repairs corrupted currency glyphs (`₹`) and formatting artifacts, and deduplicates repeated FAQ/clause templates into \*\*412 unique chunks\*\*.

\- \*\*Semantic Retrieval:\*\* Embeds chunks with `all-MiniLM-L6-v2` into a persistent \*\*ChromaDB\*\* cosine-space vector store with section metadata and a distance threshold (`0.65`) to filter out irrelevant context.

\- \*\*Grounded Generation \& Citations:\*\* Uses the `google-genai` SDK (`gemini-2.5-flash`, temperature `0.1`) with strict grounding rules. Citations (`document`, `page`, `section`) are constructed strictly from retrieved metadata on the backend.

\- \*\*Conversation Memory:\*\* Maintains per-session chat history for follow-up questions.

\- \*\*Safe Abstention:\*\* Clearly refuses out-of-scope queries (e.g., 30-year home loans, crypto trading).



\## Architecture

Offline Ingestion (`backend/ingest.py`):

6 FinBase PDFs -> PyMuPDF -> Cleaning -> Section-Aware Chunking + Deduplication -> all-MiniLM-L6-v2 -> ChromaDB (persistent)



Online Query (`POST /api/chat`):

React (Vite) UI -> FastAPI -> Query Embedding -> ChromaDB Top-4 + Distance Threshold -> Grounded Prompt + Gemini -> Answer + Metadata Citations



\## Knowledge Base

| File | Category |

|---|---|

| `sample\_1.pdf` | Fixed Deposits \& Wealth Products |

| `sample\_2.pdf` | Payments, UPI \& Refund Settlement |

| `sample\_3.pdf` | Credit Cards (Neo, Luxe, Metal) |

| `sample\_4.pdf` | Digital Savings Accounts \& Banking |

| `sample\_5.pdf` | Personal Loans |

| `sample\_6.pdf` | KYC, Compliance \& Security |



\## Evaluation Results

Evaluated on 18 questions (16 answerable across all 6 PDFs + 2 unanswerable/excluded) via `python -m app.evaluation.evaluate`:



| Metric | Score |

|---|---|

| \*\*Recall@4 (Source Hit Rate)\*\* | \*\*16/16 (100.0%)\*\* |

| \*\*MRR@4\*\* | \*\*1.000\*\* |

| \*\*Keyword Answer Accuracy\*\* | \*\*15/16 (93.8%)\*\* |

| \*\*Abstention / Exclusion Accuracy\*\* | \*\*2/2 (100.0%)\*\* |



\*(Note: The single keyword miss on the FD min/max question is typically formatting equivalence, such as writing "50 Lakhs" instead of "50,00,000".)\*



\## Setup Instructions



\### Backend

\- `cd backend`

\- `python -m venv venv`

\- Windows: `.\\venv\\Scripts\\Activate.ps1` | Mac/Linux: `source venv/bin/activate`

\- `pip install -r requirements.txt`

\- `cp .env.example .env` (Add your `GEMINI\_API\_KEY`)

\- `python ingest.py` (Builds `backend/vector\_store/` with 412 unique chunks)

\- `uvicorn app.main:app --reload`



\### Frontend

\- `cd frontend`

\- `npm install`

\- `npm run dev`



\## API Endpoints

\- `GET /health` – Returns API status and indexed chunk count.

\- `POST /api/chat` – Body: `{"question": "...", "conversation\_id": "sess\_1"}`. Returns `{answer, grounded, sources}`.



\## Limitations \& Future Improvements

\- Add hybrid search (BM25 + dense vector) and a cross-encoder reranker for exact error-code/number queries.

\- Replace in-memory conversation storage with Redis/PostgreSQL for multi-instance production use.

\- Add semantic LLM-as-a-judge evaluation to complement exact keyword checks.



