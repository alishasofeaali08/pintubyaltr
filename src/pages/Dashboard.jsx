import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeading from '../components/PageHeading'
import ProfileAvatar from '../components/ProfileAvatar'
import UserRating from '../components/UserRating'
import { useAuth } from '../context/useAuth'
import { TIERS, TIER_ORDER, getWallet, upgradeTier } from '../lib/tiers'

export default function Dashboard() {
  const { user, refresh } = useAuth()
  const currentTier = user.tier || 'Bronze'

  const [billingPeriod, setBillingPeriod] = useState('monthly')
  const [balance, setBalance] = useState(0)
  const [tierFeedback, setTierFeedback] = useState('')
  const [tierError, setTierError] = useState('')

  useEffect(() => {
    let active = true
    getWallet(1)
      .then((wallet) => { if (active) setBalance(wallet.balance) })
      .catch(() => {})
    return () => { active = false }
  }, [user.id])

  const selectTier = async (target) => {
    if (target === currentTier) return
    const targetTier = TIERS[target]
    const price = billingPeriod === 'yearly' ? targetTier.annualPrice : targetTier.price
    const currentPrice = billingPeriod === 'yearly' ? TIERS[currentTier].annualPrice : TIERS[currentTier].price
    const cost = Math.max(0, price - currentPrice)
    const label = cost > 0 ? `RM${cost.toFixed(2)} will be deducted from your wallet` : 'free'
    if (!window.confirm(`Switch to ${target} (${label})?`)) return

    setTierFeedback('')
    setTierError('')
    try {
      await upgradeTier(target, billingPeriod)
      await refresh()
      const wallet = await getWallet(1)
      setBalance(wallet.balance)
      setTierFeedback(`Switched to ${target}.`)
    } catch (err) {
      setTierError(err.message || 'Unable to change your plan.')
    }
  }

  return (
    <div className="container wide">
      <PageHeading
        title="Dashboard 🏆"
        subtitle={`Welcome, ${user.name || user.username}!`}
        description="Manage your profile and subscription."
      />

      {/* Profile card */}
      <div className="dashboard-grid">
        <section className="content-card profile-card">
          <div className="section-heading">
            <div>
              <h2>My Profile</h2>
              <p>Manage your personal information.</p>
            </div>
            <Link to="/accountSettings" className="secondary-btn">Edit Profile</Link>
          </div>
          <div className="profile-info">
            <ProfileAvatar user={user} />
            <div className="profile-details">
              <h3>{user.name || 'User Name'}</h3>
              <p>{user.email}</p>
              <span className="role-badge">{user.role || 'Tenant'}</span>
              <UserRating userId={user.id} name={user.name} allowRating={false} compact />
            </div>
          </div>
          <div className="detail-list">
            <div><span>Full Name</span><strong>{user.name || 'Not provided'}</strong></div>
            <div><span>Email Address</span><strong>{user.email || 'Not provided'}</strong></div>
            <div><span>Phone Number</span><strong>{user.phone || 'Not provided'}</strong></div>
          </div>
        </section>

        {/* Current plan summary */}
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Current Plan</h2>
              <p>{TIERS[currentTier].description}</p>
            </div>
            <span className={`tier-badge tier-badge-${currentTier.toLowerCase()}`}>{currentTier}</span>
          </div>
          <div className="current-tier">
            <div>
              <span>YOUR PLAN</span>
              <h2>{currentTier}</h2>
              <p>{currentTier === 'Bronze' ? 'Free forever' : `RM${TIERS[currentTier].price} / month`}</p>
            </div>
            <div className="tier-points">
              <span>WALLET BALANCE</span>
              <h2>RM{balance.toFixed(2)}</h2>
              <Link to="/accountSettings" className="settings-meta">Manage payments</Link>
            </div>
          </div>
          <ul className="tier-benefits-summary">
            {TIERS[currentTier].benefits.map((b) => <li key={b}>✓ {b}</li>)}
          </ul>
        </section>
      </div>

      {/* Tier selection */}
      <section className="content-card tier-section">
        <div className="section-heading">
          <div>
            <h2>Subscription Plans</h2>
            <p>Choose the plan that fits your needs. Upgrade or downgrade at any time.</p>
          </div>
          <div className="billing-toggle" role="group" aria-label="Billing period">
            <button
              type="button"
              className={billingPeriod === 'monthly' ? 'active' : ''}
              onClick={() => setBillingPeriod('monthly')}
            >Monthly</button>
            <button
              type="button"
              className={billingPeriod === 'yearly' ? 'active' : ''}
              onClick={() => setBillingPeriod('yearly')}
            >Yearly <span className="billing-save-badge">2 months free</span></button>
          </div>
        </div>

        {tierFeedback && <p className="form-message success" aria-live="polite">{tierFeedback}</p>}
        {tierError && <p className="form-message error" role="alert">{tierError}</p>}

        <div className="tier-grid">
          {TIER_ORDER.map((name) => {
            const tier = TIERS[name]
            const price = billingPeriod === 'yearly' ? tier.annualPrice : tier.price
            const isCurrent = name === currentTier
            const isDowngrade = TIER_ORDER.indexOf(name) < TIER_ORDER.indexOf(currentTier)
            return (
              <article className={`tier-card ${name.toLowerCase()}${isCurrent ? ' selected' : ''}`} key={name}>
                {isCurrent && <span className="tier-current-badge">Current plan</span>}
                <h3>{name}</h3>
                <div className="tier-price">
                  {price === 0
                    ? <span className="tier-price-amount">FREE</span>
                    : <><span className="tier-price-amount">RM{price.toFixed(0)}</span><small> / {billingPeriod === 'yearly' ? 'year' : 'month'}</small></>}
                  {billingPeriod === 'yearly' && price > 0 && (
                    <p className="tier-price-saving">Save RM{(tier.price * 2).toFixed(0)} vs monthly</p>
                  )}
                </div>
                <p className="tier-description">{tier.description}</p>
                <ul>{tier.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
                <button
                  type="button"
                  className={isCurrent ? 'secondary-btn' : 'primary-btn'}
                  disabled={isCurrent}
                  onClick={() => selectTier(name)}
                >
                  {isCurrent ? 'Current plan' : isDowngrade ? `Downgrade to ${name}` : `Upgrade to ${name}`}
                </button>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
