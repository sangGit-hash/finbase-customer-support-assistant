import hashlib
import re
from typing import List, Dict
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config import CHUNK_SIZE, CHUNK_OVERLAP

SECTION_PATTERN = re.compile(r"^(Section\s+\d+(?:\.\d+)?[:\s].+)$", re.MULTILINE)

def _normalize_for_dedup(text: str) -> str:
    t = re.sub(r"\b(?:Q|Clause|REG|POL|SOP|RULE|SEC|PAY|CC|SAV|PL|WLT|MET|ERR)[-\w]*\d+\b", "", text)
    t = re.sub(r"\b\d+\b", "", t)
    t = re.sub(r"\s+", " ", t).strip().lower()
    return t

def chunk_documents(records: List[Dict]) -> List[Dict]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks = []
    seen_hashes = set()
    for rec in records:
        text = rec["text"]
        base_meta = rec["metadata"]
        headings = SECTION_PATTERN.findall(text)
        current_section = headings[0].strip() if headings else "General Policy"

        for piece in splitter.split_text(text):
            piece_headings = SECTION_PATTERN.findall(piece)
            if piece_headings:
                current_section = piece_headings[0].strip()
            norm = _normalize_for_dedup(piece)
            if len(norm) < 40:
                continue
            dedup_hash = hashlib.md5(f"{base_meta['source']}:{norm}".encode()).hexdigest()
            if dedup_hash in seen_hashes:
                continue
            seen_hashes.add(dedup_hash)
            chunks.append({
                "id": f"{base_meta['source']}_p{base_meta['page']}_{len(chunks)}",
                "text": f"[{base_meta['category']} | {current_section}]\n{piece}",
                "metadata": {**base_meta, "section": current_section[:120]},
            })
    return chunks
