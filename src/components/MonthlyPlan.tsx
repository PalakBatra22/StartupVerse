import { useState } from 'react'
import { audiences, models, terms, overhead, offices, stageOf, roles, payroll, type Role, type advance, type Company } from '../model'
import { MoneyInput } from './MoneyInput'
type PlanProps = {
  company: Company
  last?: ReturnType<typeof advance>
  onRun: (price: number, ads: number, team: Role[]) => void
}
const money = (n: number) => '₹' + n.toLocaleString('en-IN')
export function MonthlyPlan({ company: c, last, onRun }: PlanProps) {
  const model = c.model ?? 'Subscription'
  const rate = audiences[c.audience]
  const {base, max} = terms(model, rate)
  const [price, setPrice] = useState(last?.price ?? base)
  const [ads, setAds] = useState(last?.ads ?? 1000)
  const [team, setTeam] = useState<Role[]>(c.team ?? [])
  const seats = offices[stageOf(c)].seats
  const salaries = payroll(team)
  const budget = c.cash - overhead - salaries
  const limit = Math.max(0, budget)
  const spend = Math.min(ads, limit)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (budget >= 0) onRun(price, spend, team)
      }}
    >
      <small>{model} / {c.industry ?? c.audience}</small>
      <h2>{c.cash < overhead ? 'Run ended' : 'Month ' + (c.month + 1)}</h2>
      <p>
        Cash <b>{money(c.cash)}</b> · Active users <b>{c.customers}</b>
      </p>
      {last && (
        <aside aria-live="polite">
          Month {c.month} results
          <br />+{last.gained} joined · {last.lost} left
          <br />
          {last.unit && <>{last.units} {last.unit} · Direct costs {money(last.costs)}<br /></>}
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
          <p>{models[model][1]} Audience rate {money(rate)}.</p>
          <label>{models[model][0]}
            <input type="number" required min="1" max={max} value={price || ''}
              onChange={e => setPrice(+e.target.value)}/>
          </label>
          <MoneyInput
            label="Ad spend"
            min="0"
            max={limit}
            value={spend}
            onChange={(e) => setAds(+e.target.value)}
          />
          <fieldset className="team">
            <legend>Team · {team.length} / {seats}</legend>
            {roles.map(role => {
              const count = team.filter(id => id === role.id).length
              const others = team.filter(id => id !== role.id)
              return <label key={role.id} className="staff">
                <span>{role.name} · {money(role.salary)}/mo
                  <small>{role.effect}</small>
                </span>
                <select value={count} aria-label={role.name + ' count'}
                  onChange={e => setTeam([...others, ...Array(Number(e.target.value)).fill(role.id)])}>
                  {Array.from({ length: seats - others.length + 1 }, (_, n) =>
                    <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            })}
            <p>Set employee counts for this month. Your office updates after you run the month.</p>
          </fieldset>
          <p aria-live="polite">Fixed costs ₹2,000 · Payroll {money(salaries)}<br />
            Upfront spend <b>{money(overhead + salaries + spend)}</b>
            {budget < 0 ? <strong> · Short by {money(-budget)}. Reduce your team.</strong>
              : ads > limit ? <strong> · Ads capped at {money(limit)} to cover costs.</strong> : null}
          </p>
          <details>
            <summary>How demand works</summary>
            At the starting setting of {base}, 10% of leads join and 5% of existing users leave before support.
            {model === 'Freemium' ? ' Premium pricing changes upgrades only. Free access triples reach.' :
              ' Raising the setting reduces signups and increases cancellations.'}
            {model === 'Advertising' && ' Advertising reaches ten times as many people.'}
            Industry and pitch are descriptive. Direct costs settle at month end.
          </details>
          <button disabled={budget < 0}>Run month {c.month + 1} →</button>
        </>
      )}
    </form>
  )
}
