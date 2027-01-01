export const models = {
  Subscription: ['Monthly price (₹)', 'Active members pay every month. Higher prices increase cancellations.'],
  Marketplace: ['Commission (%)', 'Each buyer places two orders worth 5× the audience rate each. Processing costs 2% of sales.'],
  'E-commerce': ['Selling price (₹)', 'One order per active buyer. Sourcing costs 55% of the audience rate per order.'],
  Freemium: ['Premium price (₹)', 'Free access triples signups. At the audience rate, 10% upgrade. Hosting costs ₹2 per user.'],
  Advertising: ['Ads per session', 'Each user visits 100 times. Earn ₹150 per 1,000 impressions. More ads drive users away.'],
  Services: ['Contract fee (₹)', 'Each worker including you can deliver four contracts per month. Delivery costs 20% of fees.'],
  Manufacturing: ['Unit price (₹)', 'Each worker can build 20 units. Materials cost 40% of the audience rate per unit, plus ₹500 per active batch month.'],
  Licensing: ['Licence fee (₹)', 'Only new customers pay. Each active licence costs ₹10 per month to maintain.'],
} as const
export type Model = keyof typeof models
export function terms(model: Model, rate: number) {
  if (model === 'Marketplace') return {base: 10, max: 100}
  if (model === 'Advertising') return {base: 4, max: 30}
  if (model === 'Services' || model === 'Licensing') return {base: rate * 5, max: 50000}
  return {base: rate, max: 10000}
}

// Price is the selected decision, measured in rupees, percent or ads per session.
function sales(model: Model, rate: number, price: number, users: number, gained: number, workers: number) {
  let units = users
  let revenue = users * price
  let costs = 0
  let unit = 'members'
  switch (model) {
    case 'Marketplace':
      units = users * 2
      unit = 'orders'
      revenue = units * rate * 5 * price / 100
      costs = units * rate * 5 * 0.02
      break
    case 'E-commerce':
      unit = 'orders'
      costs = users * rate * 0.55
      break
    case 'Freemium':
      units = Math.floor(users * 0.2 / (1 + price / rate))
      unit = 'premium users'
      revenue = units * price
      costs = users * 2
      break
    case 'Advertising':
      units = users * 100 * price
      unit = 'impressions'
      revenue = units * 150 / 1000
      break
    case 'Services':
      units = Math.min(users, workers * 4)
      unit = 'contracts'
      revenue = units * price
      costs = revenue * 0.2
      break
    case 'Manufacturing':
      units = Math.min(users, workers * 20)
      unit = 'units shipped'
      revenue = units * price
      costs = units ? units * rate * 0.4 + 500 : 0
      break
    case 'Licensing':
      units = gained
      unit = 'new licences'
      revenue = units * price
      costs = users * 10
  }
  return { units, unit, revenue: Math.round(revenue), costs: Math.round(costs) }
}
export const audiences = { Students: 200, Freelancers: 500, Businesses: 1200 }
export const roles = [
  { id: 'marketing', name: 'Marketer', salary: 1500, effect: '+90 leads per month' },
  { id: 'support', name: 'Customer support', salary: 1000, effect: 'Each halves remaining churn' },
] as const
export type Role = typeof roles[number]['id']
export function payroll(team: Role[]) {
  return team.reduce((sum, id) => {
    const role = roles.find(r => r.id === id)
    if (!role) throw new Error('Unknown role')
    return sum + role.salary
  }, 0)
}
export type Company = {
  industry?: string
  model?: Model
  peak?: number
  team?: Role[]
  name: string
  idea: string
  audience: keyof typeof audiences
  cash: number
  customers: number
  month: number
}
export const offices = [
  { name: 'Garage', target: 0, seats: 2 },
  { name: 'Coworking space', target: 25, seats: 6 },
  { name: 'Small office', target: 100, seats: 15 },
  { name: 'Headquarters', target: 500, seats: 50 },
  { name: 'Tech campus', target: 2000, seats: 200 },
] as const

// Older saves only contain the current subscriber count.
export function stageOf(c: Company) {
  const peak = Math.max(c.peak ?? 0, c.customers)
  return offices.filter(o => peak >= o.target).length - 1
}

export const overhead = 2000
export function advance(c: Company, price: number, ads: number, team: Role[] = c.team ?? []) {
  if (team.length > offices[stageOf(c)].seats) throw new Error('Office full')
  const salaries = payroll(team)
  const marketers = team.filter(id => id === 'marketing').length
  const support = team.length - marketers
  if (![price, ads].every(Number.isSafeInteger) || price < 1 || ads < 0 || ads + overhead + salaries > c.cash)
    throw new Error('Check price and available cash')
  const reference = audiences[c.audience]
  const model = c.model ?? 'Subscription'
  const {base, max} = terms(model, reference)
  if (price > max) throw new Error('Decision exceeds limit')
  const pressure = model === 'Freemium' ? 1 : price / base
  const conversion = 0.2 / (1 + pressure ** 2)
  const reach = model === 'Advertising' ? 10 : model === 'Freemium' ? 3 : 1
  const leads = 30 + marketers * 90 + ads / (reference / 10)
  const gained = Math.floor(leads * reach * conversion)
  const lost = Math.round(c.customers * Math.min(1, 0.05 * pressure) * 0.5 ** support)
  const customers = c.customers + gained - lost
  const result = sales(model, reference, price, customers, gained, team.length + 1)
  const net = result.revenue - result.costs - ads - overhead - salaries
  return { ...result, salaries, gained, lost, net, price, ads,
    company: { ...c, peak: Math.max(c.peak ?? 0, c.customers, customers), team: [...team], customers, cash: c.cash + net, month: c.month + 1 } }
}

export type Outcome = ReturnType<typeof advance>
export function recordMonth(previous: Outcome[], result: Outcome) {
  return [result, ...previous].slice(0, 12)
}
