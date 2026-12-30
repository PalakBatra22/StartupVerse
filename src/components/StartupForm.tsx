import { useState } from 'react'
import { audiences, type Company } from '../model'
import { MoneyInput } from './MoneyInput'

export function StartupForm({
  onLaunch,
}: {
  onLaunch: (company: Company) => void
}) {
  const [audience, select] = useState<Company['audience']>('Students')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)

        onLaunch({
          name: String(data.get('company')).trim(),
          idea: String(data.get('idea')).trim(),
          audience,
          cash: Number(data.get('cash')),
          customers: 0,
          month: 0,
        })
      }}
    >
      <h2>Start a company</h2>
      <p>Build a subscription business with virtual cash.</p>
      <label>
        Company name
        <input
          name="company"
          required
          pattern=".*\S.*"
          maxLength={32}
          placeholder="StudyLoop"
        />
      </label>
      <label>
        What are you selling?
        <input
          name="idea"
          required
          pattern=".*\S.*"
          maxLength={90}
          placeholder="AI flashcards for exam prep"
        />
      </label>
      <label>
        Target customers
        <select
          value={audience}
          onChange={(e) => select(e.target.value as typeof audience)}
        >
          {Object.keys(audiences).map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </label>
      <MoneyInput
        label="Starting cash"
        name="cash"
        min="3000"
        max="10000000"
        defaultValue="50000"
      />
      <button>Launch startup &nbsp; →</button>
    </form>
  )
}
