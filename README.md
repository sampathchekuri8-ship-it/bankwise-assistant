# Bankwise

An evidence-first banking assistant demo. Ask questions about a fictional account and get answers tied to the transactions that support them.

> **Demo only:** all account and transaction data is made up. This is a portfolio project, not a bank product. Do not enter real financial information.

## What it demonstrates

- A React and TypeScript banking dashboard
- A Python and FastAPI backend
- Transaction-grounded answers with clickable evidence
- Optional Claude or OpenAI providers, called only by the backend
- A useful demo mode that works without API keys
- A clear separation between read-only explanations and account actions (no money movement)

## Run locally

You need Python 3.11+ and Node.js 20+ installed.

### 1. Start the API

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
Copy-Item ..\.env.example ..\.env
py -m uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`; its interactive docs are at `http://localhost:8000/docs`.

### 2. Start the website

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite.

## Optional AI providers

The app works in demo mode by default. To try a provider, put its key in the root `.env` file and choose that provider in the website. Keep `.env` private; it is ignored by Git.

```env
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
OPENAI_MODEL=gpt-6-luna
ANTHROPIC_MODEL=claude-haiku-5-5
```

No API key belongs in frontend code. The sample transactions are fictional, but provider requests still leave your computer when a key is configured.

## Project map

```text
backend/   FastAPI routes, fictional transactions, provider adapters
frontend/  React interface and evidence cards
```

## Next steps

1. Add an evaluation set of realistic questions and expected transaction references.
2. Add conversation history and filters.
3. Add an audit view showing the records supplied to a model.
4. Only after a security and privacy review, investigate a sandbox banking-data provider. Never connect this demo to a real account.

## License

MIT. See [LICENSE](LICENSE).
