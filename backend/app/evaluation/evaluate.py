import json
import time
from pathlib import Path
from app.services.retriever import retrieve_context
from app.services.llm_service import generate_grounded_answer

EVAL_FILE = Path(__file__).parent / "test_questions.json"

def run_evaluation(top_k: int = 4):
    with open(EVAL_FILE, "r", encoding="utf-8-sig") as f:
        dataset = json.load(f)

    answerable = [d for d in dataset if not d["unanswerable"]]
    unanswerable = [d for d in dataset if d["unanswerable"]]

    hits_at_k = 0
    mrr_total = 0.0
    keyword_pass = 0
    abstain_pass = 0

    for item in answerable:
        q = item["question"]
        expected_src = item["expected_source"]
        retrieved = retrieve_context(q, top_k=top_k)

        sources = [r["metadata"]["source"] for r in retrieved]
        if expected_src in sources:
            hits_at_k += 1
            rank = sources.index(expected_src) + 1
            mrr_total += 1.0 / rank

        res = generate_grounded_answer(q, retrieved)
        ans_lower = res["answer"].lower()
        ok = all(kw.lower() in ans_lower for kw in item["expected_keywords"])
        if ok:
            keyword_pass += 1
        print(f"[{'PASS' if ok else 'MISS'}] {q} -> retrieved: {sources[:2]}")
        time.sleep(5)

    for item in unanswerable:
        q = item["question"]
        retrieved = retrieve_context(q, top_k=top_k)
        res = generate_grounded_answer(q, retrieved)
        ans_lower = res["answer"].lower()
        ok = (not res["grounded"]) or ("not" in ans_lower) or ("couldn't find" in ans_lower)
        if ok:
            abstain_pass += 1
        print(f"[{'PASS' if ok else 'MISS'}] (UNANSWERABLE) {q}")
        time.sleep(5)

    n_ans = len(answerable)
    n_unans = len(unanswerable)

    print("\n=== FinBase RAG Evaluation Summary ===")
    print(f"Recall@{top_k} (Source Hit Rate): {hits_at_k}/{n_ans} ({hits_at_k/n_ans:.1%})")
    print(f"MRR@{top_k}: {mrr_total/n_ans:.3f}")
    print(f"Keyword Answer Accuracy: {keyword_pass}/{n_ans} ({keyword_pass/n_ans:.1%})")
    print(f"Abstention / Exclusion Accuracy: {abstain_pass}/{n_unans} ({abstain_pass/n_unans:.1%})")

if __name__ == "__main__":
    run_evaluation()
