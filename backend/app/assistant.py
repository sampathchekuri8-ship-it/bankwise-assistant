import json
import os
import re

from .data import TRANSACTIONS


def select_evidence(question: str) -> list[dict]:
    q = question.casefold()
    if any(word in q for word in ("subscription", "recurring", "monthly charge", "renewal")):
        return [row for row in TRANSACTIONS if row["category"] == "Subscriptions"]

    words = {w for w in re.findall(r"[a-z0-9]+", q) if len(w) > 2}
    scored = []
    for row in TRANSACTIONS:
        searchable = " ".join((row["merchant"], row["category"], row["note"], row["date"])).casefold()
        score = sum(1 for word in words if word in searchable)
        if score:
            scored.append((score, row))

    if scored:
        return [row for _, row in sorted(scored, key=lambda item: (-item[0], item[1]["date"]))[:5]]
    return TRANSACTIONS[:5]


def demo_answer(question: str, evidence: list[dict]) -> str:
    q = question.casefold()
    if not evidence:
        return "I couldn't find matching transactions in this demo account. Try a merchant or category name."
    if any(word in q for word in ("subscription", "recurring", "monthly charge", "renewal")):
        total = sum(abs(row["amount"]) for row in evidence)
        items = ", ".join(f'{row["merchant"]} (£{abs(row["amount"]):.2f})' for row in evidence)
        return f"I found {len(evidence)} subscription transactions totalling £{total:.2f} in the records shown: {items}. This is a review of the sample transactions, not a prediction of future charges."
    names = ", ".join(f'{row["merchant"]} ({row["date"]})' for row in evidence[:3])
    return f"Here are the closest matching records in this sample account: {names}. I can only explain what appears in these transactions."


def answer(question: str, provider: str) -> dict:
    evidence = select_evidence(question)
    active_provider = provider

    if provider == "openai" and os.getenv("OPENAI_API_KEY"):
        from openai import OpenAI

        client = OpenAI()
        response = client.responses.create(
            model=os.getenv("OPENAI_MODEL", "gpt-6-luna"),
            instructions=(
                "You explain fictional banking transactions. Use only the supplied records. "
                "Never infer future activity, give financial advice, or claim actions were taken. "
                "Return JSON with keys answer and evidence_ids. evidence_ids must be IDs from the records."
            ),
            input=json.dumps({"question": question, "records": evidence}),
        )
        payload = json.loads(response.output_text)
        allowed = {row["id"] for row in evidence}
        cited = [item for item in payload.get("evidence_ids", []) if item in allowed]
        return {"answer": payload.get("answer", "I couldn't form an answer from these records."), "evidence_ids": cited, "provider": "openai"}

    if provider == "claude" and os.getenv("ANTHROPIC_API_KEY"):
        import anthropic

        client = anthropic.Anthropic()
        response = client.messages.create(
            model=os.getenv("ANTHROPIC_MODEL", "claude-haiku-5-5"),
            max_tokens=400,
            system=(
                "Explain fictional banking transactions using only the supplied records. Never infer future activity, "
                "give financial advice, or claim actions were taken. Return only JSON with keys answer and evidence_ids."
            ),
            messages=[{"role": "user", "content": json.dumps({"question": question, "records": evidence})}],
        )
        payload = json.loads(response.content[0].text)
        allowed = {row["id"] for row in evidence}
        cited = [item for item in payload.get("evidence_ids", []) if item in allowed]
        return {"answer": payload.get("answer", "I couldn't form an answer from these records."), "evidence_ids": cited, "provider": "claude"}

    if provider != "demo":
        active_provider = "demo"
    return {
        "answer": demo_answer(question, evidence),
        "evidence_ids": [row["id"] for row in evidence],
        "provider": active_provider,
    }
