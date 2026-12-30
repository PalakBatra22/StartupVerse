import { useState } from 'react'
import { advance, type Company } from './model'
import { Office } from './components/Office'
import { StartupForm } from './components/StartupForm'
import { MonthlyPlan } from './components/MonthlyPlan'
const key = 'startupverse-v1'
export function App() {
  const [game, save] = useState<{
    company: Company
    last?: ReturnType<typeof advance>
  } | null>(() => JSON.parse(localStorage.getItem(key) || 'null'))
  function update(next: typeof game) {
    localStorage.setItem(key, JSON.stringify(next))
    save(next)
  }
  const c = game?.company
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
        <Office company={c} />
        {c ? (
          <MonthlyPlan
            company={c}
            last={game?.last}
            onRun={(price, ads) => {
              const result = advance(c, price, ads)
              update({ company: result.company, last: result })
            }}
          />
        ) : (
          <StartupForm onLaunch={(company) => update({ company })} />
        )}
      </main>
    </>
  )
}
