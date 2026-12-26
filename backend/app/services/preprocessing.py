import re

def clean_financial_text(text: str) -> str:
    text = text.replace("■", "₹")
    text = re.sub(r"\\mathbb\{[IZ]\}\s*", "₹", text)
    text = re.sub(r"\$?\\pi(\d+)", r"₹\1", text)
    text = re.sub(r"\$\{?\^\{\s*k\*\s*\}\}?", "", text)
    text = text.replace("$", "")
    text = text.replace("5,00,0", "5,000").replace("1,00,0", "1,000")
    text = re.sub(r"\b25\.000\b", "25,000", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"-\n(\w)", r"\1", text)
    return text.strip()
