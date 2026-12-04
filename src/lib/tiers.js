import { api } from './api'

export const TIERS = {
  Bronze: {
    price: 0,
    annualPrice: 0,
    description: 'For individual landlords and first-time property advertisers.',
    benefits: [
      'Up to 2 active property listings',
      'Standard property exposure',
      'Basic property management dashboard',
      'Direct enquiries from interested buyers or tenants',
      'Basic listing performance statistics',
    ],
  },
  Silver: {
    price: 79,
    annualPrice: 790,
    description: 'For active landlords and part-time property agents.',
    benefits: [
      'Up to 10 active property listings',
      'Higher listing visibility',
      '2 featured listing boosts per month',
      'AI-powered property description generation',
      'Property comparison insights',
      'Enquiry and lead management',
      'Performance analytics',
    ],
  },
  Gold: {
    price: 149,
    annualPrice: 1490,
    description: 'For full-time property agents and small agencies.',
    benefits: [
      'Up to 30 active property listings',
      'Priority listing placement',
      '5 featured listing boosts per month',
      'Advanced AI property matching',
      'AI-generated marketing descriptions',
      'Advanced property market insights',
      'Verified agent profile badge',
      'Lead tracking and analytics',
    ],
  },
  Platinum: {
    price: 299,
    annualPrice: 2990,
    description: 'For established agencies, property teams and developers.',
    benefits: [
      'Up to 100 active property listings',
      'Maximum listing visibility',
      '15 featured listing boosts per month',
      'Advanced AI property recommendations',
      'Comprehensive market and pricing analytics',
      'Priority lead management',
      'Premium agency profile',
      'Up to 5 agent accounts',
      'Priority customer support',
    ],
  },
}

export const TIER_ORDER = ['Bronze', 'Silver', 'Gold', 'Platinum']

// Annual price equals 10 monthly payments — 2 months free.
export const yearlyTierPrice = (monthlyPrice) => Math.round(monthlyPrice * 10 * 100) / 100

export const STARTING_BALANCE = 0

export async function getWallet(limit = 5) {
  const wallet = await api.get('/wallet', { params: { limit } })
  return {
    balance: wallet.balance ?? STARTING_BALANCE,
    transactions: Array.isArray(wallet.transactions) ? wallet.transactions : [],
  }
}

export async function addFunds(amount, method) {
  const { balance } = await api.post('/wallet/topup', { amount, method })
  return { ok: true, balance }
}

export async function upgradeTier(tier, billingPeriod = 'monthly') {
  const result = await api.post('/wallet/upgrade', { tier, billingPeriod })
  return result
}

export async function getAllTransactions() {
  const { transactions } = await api.get('/wallet/transactions')
  return Array.isArray(transactions) ? transactions : []
}
