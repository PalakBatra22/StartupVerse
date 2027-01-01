import { useState } from 'react'
import { models, advance, recordMonth, type Company, type Outcome } from './model'
import { Office } from './components/Office'
import { StartupForm } from './components/StartupForm'
import { MonthlyPlan } from './components/MonthlyPlan'
const key = 'startupverse-v1'
export function App() {
  const [game, save] = useState<{
    company: Company
    last?: Outcome
    history?: Outcome[]
  } | null>(() => JSON.parse(localStorage.getItem(key) || 'null'))
  function update(next: typeof game) {
    localStorage.setItem(key, JSON.stringify(next))
    save(next)
  }
  const c = game?.company
  const history = game?.history ?? (game?.last ? [game.last] : [])
  return (
    <>
      <header>
        <strong>
          <i>↗</i> StartupVerse
        </strong>
        {c ? (
          <button
            className="reset"
            onClick={() => {
              if (confirm('End this run and clear its progress?')) update(null)
            }}
          >
            New run
          </button>
        ) : (
          <small>FOUNDER SIMULATOR</small>
        )}
      </header>
      <main>
        <Office key={c?.month ?? -1} company={c} />
        {c ? (
          <MonthlyPlan
            company={c}
            last={game?.last}
            onRun={(price, ads, team) => {
              const result = advance(c, price, ads, team)
              update({ company: result.company, last: result, history: recordMonth(history, result) })
            }}
          />
        ) : (
          <StartupForm onLaunch={(company) => update({ company })} />
        )}
      </main>
      {history.length > 0 && (
        <section className="history" aria-label="Monthly history">
          <h2>Monthly history</h2>
          <div tabIndex={0}>
            <table>
              <caption>Latest {history.length} of {c?.month} completed months · Amounts in ₹</caption>
              <thead><tr>
                {['Month', models[c?.model ?? 'Subscription'][0], 'Ads', 'Direct costs', 'Payroll', 'Joined', 'Left', 'Active users', 'Revenue', 'Net', 'Cash'].map(label =>
                  <th key={label} scope="col">{label}</th>)}
              </tr></thead>
              <tbody>{history.map(row => (
                <tr key={row.company.month}>
                  <th scope="row">{row.company.month}</th>
                  {[row.price, row.ads, row.costs ?? 0, row.salaries ?? 0, row.gained, row.lost, row.company.customers, row.revenue, row.net, row.company.cash].map((value, i) =>
                    <td key={i}>{value.toLocaleString('en-IN')}</td>)}
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}
