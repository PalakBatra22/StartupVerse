import { useState } from 'react'
import { audiences, overhead, type advance, type Company } from '../model'
import { MoneyInput } from './MoneyInput'
type PlanProps = {
  company: Company
  last?: ReturnType<typeof advance>
  onRun: (price: number, ads: number) => void
}
const money = (n: number) => '₹' + n.toLocaleString('en-IN')
export function MonthlyPlan({ company: c, last, onRun }: PlanProps) {
  const [price, setPrice] = useState(last?.price ?? audiences[c.audience])
  const [ads, setAds] = useState(last?.ads ?? 1000)
  const limit = Math.max(0, c.cash - overhead)
  const spend = Math.min(ads, limit)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onRun(price, spend)
      }}
    >
      <h2>{c.cash < overhead ? 'Run ended' : 'Month ' + (c.month + 1)}</h2>
      <p>
        Cash <b>{money(c.cash)}</b> · Subscribers <b>{c.customers}</b>
      </p>
      {last && (
        <aside aria-live="polite">
          Month {c.month} results
          <br />+{last.gained} joined · {last.lost} left
          <br />
          Revenue {money(last.revenue)} · Net {money(last.net)}
        </aside>
      )}
      {c.cash < overhead ? (
        <p>
          You need ₹2,000 to open another month. Try a new run with a different
          price.
        </p>
      ) : (
        <>
          <MoneyInput
            label="Monthly price"
            min="1"
            max="10000"
            value={price || ''}
            onChange={(e) => setPrice(+e.target.value)}
          />
          <MoneyInput
            label="Ad spend"
            min="0"
            max={limit}
            value={spend}
            onChange={(e) => setAds(+e.target.value)}
          />
          <p>Fixed costs ₹2,000 · Total spend {money(overhead + spend)}</p>
          <details>
            <summary>How demand works</summary>At {money(audiences[c.audience])}
            , 10% of leads subscribe and 5% of existing customers leave. Higher
            prices reduce demand. Ads add leads to 30 free leads each month.
            These are fictional assumptions. Your idea is a label.
          </details>
          <button>Run month {c.month + 1} →</button>
        </>
      )}
    </form>
  )
}
