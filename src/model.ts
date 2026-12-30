export const audiences = { Students: 200, Freelancers: 500, Businesses: 1200 }
export type Company = {
  name: string
  idea: string
  audience: keyof typeof audiences
  cash: number
  customers: number
  month: number
}
export const overhead = 2000
export function advance(c: Company, price: number, ads: number) {
  if (![price, ads].every(Number.isSafeInteger) || price < 1 || ads < 0 || ads + overhead > c.cash)
    throw new Error('Check price and available cash')
  const reference = audiences[c.audience]
  const conversion = 0.2 / (1 + (price / reference) ** 2)
  const leads = 30 + ads / (reference / 10)
  const gained = Math.floor(leads * conversion)
  const lost = Math.round(c.customers * Math.min(1, 0.05 * price / reference))
  const customers = c.customers + gained - lost
  const revenue = customers * price
  const net = revenue - ads - overhead
  return { gained, lost, revenue, net, price, ads,
    company: { ...c, customers, cash: c.cash + net, month: c.month + 1 } }
}
