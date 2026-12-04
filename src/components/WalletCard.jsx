import { useEffect, useState } from 'react'
import { addFunds, getWallet } from '../lib/tiers'

export default function WalletCard({ userId }) {
  const [balance, setBalance] = useState(0)
  const [topUp, setTopUp] = useState('')
  const [transactions, setTransactions] = useState([])
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getWallet(5)
      .then((wallet) => {
        if (!active) return
        setBalance(wallet.balance)
        setTransactions(wallet.transactions)
      })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [userId])

  const handleTopUp = async (event) => {
    event.preventDefault()
    setFeedback('')
    setError('')
    const amount = Number(topUp)
    try {
      await addFunds(amount)
      const wallet = await getWallet(5)
      setBalance(wallet.balance)
      setTransactions(wallet.transactions)
      setTopUp('')
      setFeedback(`RM${amount.toFixed(2)} added to your wallet.`)
    } catch (err) {
      setError(err.message || 'Unable to add funds.')
    }
  }

  return (
    <section className="content-card wallet-card">
      <div className="section-heading">
        <div><h2>Payment Settings</h2><p>Your wallet balance for membership payments.</p></div>
      </div>
      <div className="wallet-balance">RM{balance.toFixed(2)}</div>
      <form className="topup-form" onSubmit={handleTopUp}>
        <input type="number" min="1" max="1000" step="0.01" value={topUp} onChange={(event) => setTopUp(event.target.value)} placeholder="Amount (RM)" aria-label="Top-up amount" />
        <button type="submit" className="secondary-btn">Add Funds</button>
      </form>
      {feedback && <p className="form-message success" aria-live="polite">{feedback}</p>}
      {error && <p className="form-message error" role="alert">{error}</p>}
      <h3 className="block-title">Recent payments</h3>
      {transactions.length === 0 ? (
        <p className="muted">No payments yet.</p>
      ) : (
        <div className="transaction-list">
          {transactions.map((item) => (
            <div className="transaction-item" key={item._id || item.id}>
              <div>
                <strong>{item.type === 'top-up' ? 'Wallet top-up' : `${item.tier} membership`}</strong>
                <small>{new Date(item.date).toLocaleString()}</small>
              </div>
              <span className={item.type === 'top-up' ? 'amount-plus' : 'amount-minus'}>
                {item.type === 'top-up' ? '+' : '-'}RM{Number(item.amount).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
