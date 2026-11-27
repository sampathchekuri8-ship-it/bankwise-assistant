import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'

type Transaction = { id: string; date: string; merchant: string; category: string; amount: number; currency: string; note: string }
type Account = { name: string; holder: string; number: string; balance: number; currency: string; as_of: string }
type Reply = { answer: string; evidence_ids: string[]; provider: string }
type Turn = { question: string; reply: Reply }

const money = (value: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value)
const dateLabel = (value: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00`))

export default function App() {
  const [account, setAccount] = useState<Account | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [question, setQuestion] = useState('Why did I spend on subscriptions this month?')
  const [provider, setProvider] = useState('demo')
  const [turns, setTurns] = useState<Turn[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [highlight, setHighlight] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('http://localhost:8000/api/account').then((r) => { if (!r.ok) throw new Error(); return r.json() }),
      fetch('http://localhost:8000/api/transactions').then((r) => { if (!r.ok) throw new Error(); return r.json() }),
    ]).then(([a, t]) => { setAccount(a); setTransactions(t) })
      .catch(() => setError('Start the local API to load this fictional account.'))
  }, [])

  const latestTurn = turns.at(-1)
  const evidence = useMemo(() => {
    const ids = new Set(latestTurn?.reply.evidence_ids ?? [])
    return transactions.filter((item) => ids.has(item.id))
  }, [latestTurn, transactions])

  async function ask(event?: FormEvent) {
    event?.preventDefault()
    if (question.trim().length < 3 || loading) return
    setLoading(true); setError(''); setHighlight('')
    try {
      const response = await fetch('http://localhost:8000/api/ask', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim(), provider }),
      })
      if (!response.ok) throw new Error('The assistant could not answer. Check that the API is running and your provider key is configured.')
      const reply: Reply = await response.json()
      setTurns((current) => [...current, { question: question.trim(), reply }])
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.') }
    finally { setLoading(false) }
  }

  const prompts = ['Find my subscriptions', 'How much went on groceries?', 'Show my latest income']

  return (
    <div className="app-shell">
      <aside className="rail">
        <div className="brand-mark">b<span>.</span></div>
        <button className="rail-button active" aria-label="Overview">⌂</button>
        <button className="rail-button" aria-label="Cards">▤</button>
        <button className="rail-button" aria-label="Settings">⚙</button>
        <div className="rail-bottom"><span className="avatar">AM</span></div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="brand-word">bankwise <span>✳</span></div>
          <div className="topbar-right"><span className="demo-pill"><i /> FICTIONAL DEMO</span><button className="profile-button">AM <span>⌄</span></button></div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div><p className="eyebrow">FRIDAY, 27 NOVEMBER</p><h1>Good afternoon, Alex<span>.</span></h1><p className="subhead">Here’s what’s happening with your money.</p></div>
            <button className="quiet-button">↓ <span>Download statement</span></button>
          </section>

          <section className="summary-grid">
            <article className="balance-card">
              <div className="balance-head"><span>Everyday account</span><button aria-label="More account options">•••</button></div>
              <p className="balance-label">Available balance</p>
              <strong>{account ? money(account.balance) : '—'}</strong>
              <div className="account-meta"><span>{account?.number ?? '••••  ••••'}</span><span>↗ &nbsp;Account details</span></div>
              <div className="balance-orb orb-one" /><div className="balance-orb orb-two" />
            </article>
            <article className="stat-card"><div className="stat-top"><span className="stat-icon mint">↘</span><span className="stat-period">THIS MONTH</span></div><p>Money in</p><strong>{money(1840)}</strong><span className="stat-note">1 payment received</span></article>
            <article className="stat-card"><div className="stat-top"><span className="stat-icon peach">↗</span><span className="stat-period">THIS MONTH</span></div><p>Money out</p><strong>{money(923.61)}</strong><span className="stat-note">Across 11 transactions</span></article>
          </section>

          <section className="content-grid">
            <article className="panel transactions-panel">
              <div className="panel-heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h2>Recent transactions</h2></div><button className="text-button">See all <span>→</span></button></div>
              <div className="transaction-list">
                {transactions.slice(0, 8).map((tx) => <div className={`transaction-row ${highlight === tx.id ? 'highlighted' : ''}`} key={tx.id} id={tx.id}>
                  <div className="merchant-icon">{tx.merchant.slice(0, 1)}</div><div className="transaction-info"><strong>{tx.merchant}</strong><span>{tx.category} <b>·</b> {dateLabel(tx.date)}</span></div><div className={`amount ${tx.amount > 0 ? 'positive' : ''}`}>{tx.amount > 0 ? '+' : '−'}{money(Math.abs(tx.amount))}</div>
                </div>)}
              </div>
            </article>

            <article className="assistant-panel">
              <div className="assistant-heading"><div className="sparkle">✳</div><div><p className="eyebrow">YOUR MONEY, EXPLAINED</p><h2>Ask Bankwise</h2></div><span className="read-only">READ ONLY</span></div>
              {latestTurn ? <div className="answer-area"><div className="user-question">{latestTurn.question}</div><div className="assistant-answer"><div className="answer-mark">✳</div><p>{latestTurn.reply.answer}</p><span className="source-label">{latestTurn.reply.provider === 'demo' ? 'DEMO ANSWER' : `ANSWERED WITH ${latestTurn.reply.provider.toUpperCase()}`}</span></div>
                {evidence.length > 0 && <div className="evidence-list"><span className="evidence-title">BASED ON THESE TRANSACTIONS</span>{evidence.map((tx) => <button className="evidence-item" key={tx.id} onClick={() => { setHighlight(tx.id); document.getElementById(tx.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }}><span>{tx.merchant}<small>{dateLabel(tx.date)} · {tx.id}</small></span><strong>{money(tx.amount)}</strong><b>↗</b></button>)}</div>}
              </div> : <div className="empty-assistant"><p>Get a clearer picture of your spending. Ask a question and I’ll show you the transactions behind my answer.</p><div className="suggestions">{prompts.map((p) => <button key={p} onClick={() => { setQuestion(p); setTimeout(() => (document.getElementById('ask-form') as HTMLFormElement | null)?.requestSubmit(), 0) }}>{p}<span>↗</span></button>)}</div></div>}
              {error && <p className="error-message">{error}</p>}
              <form id="ask-form" className="ask-form" onSubmit={ask}><textarea aria-label="Ask about your transactions" value={question} onChange={(e) => setQuestion(e.target.value)} rows={2} placeholder="Ask about your transactions…" /><div className="form-bottom"><label className="provider-select">MODEL <select value={provider} onChange={(e) => setProvider(e.target.value)}><option value="demo">Demo mode</option><option value="openai">OpenAI</option><option value="claude">Claude</option></select></label><button className="send-button" type="submit" disabled={loading || question.trim().length < 3}>{loading ? 'Thinking…' : 'Ask'} <span>↑</span></button></div></form>
              <p className="privacy-note"><span>⌑</span> Only fictional sample transactions are used in this demo.</p>
            </article>
          </section>
          <footer>Bankwise is a portfolio demo using fictional account data. It is not a bank or financial advice service. <span>Made with care <b>✳</b></span></footer>
        </div>
      </main>
    </div>
  )
}

