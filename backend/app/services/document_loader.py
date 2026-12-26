import pymupdf
from pathlib import Path
from typing import List, Dict
from app.config import DATA_DIR, PDF_CATEGORIES
from app.services.preprocessing import clean_financial_text

def load_all_pdfs(data_dir: Path = DATA_DIR) -> List[Dict]:
    records = []
    for filename, category in PDF_CATEGORIES.items():
        pdf_path = data_dir / filename
        if not pdf_path.exists():
            print(f"WARNING: Missing {pdf_path}")
            continue
        doc = pymupdf.open(pdf_path)
        for page_idx, page in enumerate(doc):
            cleaned = clean_financial_text(page.get_text("text"))
            if not cleaned:
                continue
            records.append({
                "text": cleaned,
                "metadata": {
                    "source": filename,
                    "page": page_idx + 1,
                    "category": category,
                },
            })
        doc.close()
    return records
