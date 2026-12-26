import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
VECTOR_DB_PATH = str(BASE_DIR / "vector_store")

EMBEDDING_MODEL = "all-MiniLM-L6-v2"
COLLECTION_NAME = "finbase_knowledge_base"

CHUNK_SIZE = 700
CHUNK_OVERLAP = 100
TOP_K = 4
MAX_DISTANCE_THRESHOLD = 0.65

LLM_API_KEY = os.getenv("GEMINI_API_KEY", "")
LLM_MODEL = os.getenv("LLM_MODEL", "gemini-2.5-flash")

PDF_CATEGORIES = {
    "sample_1.pdf": "fixed_deposits_wealth",
    "sample_2.pdf": "payments_upi",
    "sample_3.pdf": "credit_cards",
    "sample_4.pdf": "savings_banking",
    "sample_5.pdf": "personal_loans",
    "sample_6.pdf": "kyc_security",
}
