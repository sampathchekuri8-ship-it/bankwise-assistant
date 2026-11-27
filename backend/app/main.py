from pathlib import Path
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .assistant import answer
from .data import ACCOUNT, TRANSACTIONS

load_dotenv(Path(__file__).resolve().parents[2] / ".env")
app = FastAPI(title="Bankwise API", version="0.1.0", description="A fictional, read-only banking assistant demo")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)
    provider: str = Field(default="demo", pattern="^(demo|openai|claude)$")


@app.get("/api/health")
def health():
    return {"status": "ok", "mode": "fictional-demo"}


@app.get("/api/account")
def get_account():
    return ACCOUNT


@app.get("/api/transactions")
def get_transactions():
    return TRANSACTIONS


@app.post("/api/ask")
def ask(request: AskRequest):
    try:
        return answer(request.question.strip(), request.provider)
    except Exception as exc:
        # Do not send provider exception details to the browser.
        raise HTTPException(status_code=502, detail="The assistant could not complete that request. Check the server configuration and try again.") from exc
