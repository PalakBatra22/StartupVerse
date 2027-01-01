import { useState } from 'react'
import { audiences, models, terms, advance, type Company, type Model } from '../model'
import { MoneyInput } from './MoneyInput'

const icons = [
  'M4 11a8 8 0 0 1 14-4l2 3m0-6v6h-6M20 13a8 8 0 0 1-14 4l-2-3m0 6v-6h6',
  'M3 9l3-6h12l3 6v2H3zM5 11v10h14V11M10 21v-6h4v6',
  'M2 4h3l3 12h11l3-9H6M9 19v2m9-2v2',
  'M3 9h18v12H3zM12 9v12M3 13h18M12 9Q1 4 8 3q4 0 4 6Q23 4 16 3q-4 0-4 6',
  'M3 9h6l11-5v15L9 14H3zM6 14l2 7h4l-2-7',
  'M3 8h18v13H3zM8 8V4h8v4M3 13h18M12 11v5',
  'M3 21V9l6 4V9l6 4 1-10h4l1 18zM6 17h3m3 0h3',
  'M14 13a6 6 0 1 0-3-3L3 18v3h4v-3h3zM16 7h2'
]
export function StartupForm({onLaunch}: {onLaunch: (company: Company) => void}) {
  const [audience, select] = useState<Company['audience']>('Students')
  const [model, choose] = useState<Model>('Subscription')
  const rate = audiences[audience]
  const decision = terms(model, rate).base
  const example = advance({model, audience, name:'', idea:'', cash:50000, month:0, customers:0},decision,1000)
  return <form className="launch" onSubmit={e => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    onLaunch({name:String(data.get('company')).trim(), idea:String(data.get('idea')).trim(),
      industry:String(data.get('industry')), audience, model, cash:Number(data.get('cash')), customers:0, month:0})
  }}>
    <div className="sheet">
      <small>01 / THE PITCH</small>
      <h2>Start a company</h2>
      <label>Company name<input name="company" required pattern=".*\S.*" maxLength={32} placeholder="StudyLoop"/></label>
      <label>What are you selling?<input name="idea" required pattern=".*\S.*" maxLength={90} placeholder="Exam prep flashcards"/></label>
      <div className="pair">
        <label>Industry<select name="industry">
          {['Education','Technology','Consumer goods','Health','Finance','Media','Industrial','Other'].map(i=><option key={i}>{i}</option>)}
        </select></label>
        <label>Audience<select value={audience} onChange={e=>select(e.target.value as Company['audience'])}>
          {Object.keys(audiences).map(a=><option key={a}>{a}</option>)}
        </select></label>
      </div>
      <MoneyInput label="Starting cash" name="cash" min="3000" max="10000000" defaultValue="50000"/>

    </div>
    <div className="sheet">
      <small>02 / BUSINESS MODEL</small>
      <h2>How you earn</h2>
      <fieldset className="choices" aria-label="Business model">
        {(Object.keys(models) as Model[]).map((m,i)=>
          <label key={m}><input type="radio" name="model" checked={m===model} onChange={()=>choose(m)}/>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
              <path d={icons[i]}/>
            </svg>{m}</label>)}
      </fieldset>
      <div className="receipt" aria-live="polite">
        <b>{model}</b>
        <p>{models[model][1]}</p>
        <small>TRIAL MONTH · SOLO · ₹1,000 ADS</small>
        <p>{models[model][0]} {decision} · Audience rate ₹{rate}</p>
        <div>{example.units} {example.unit}<b>₹{example.revenue} revenue</b></div>
        <div>Costs incl. ads &amp; overhead<b>₹{3000+example.costs}</b></div>
        <div>Net cash flow<b>₹{example.net.toLocaleString('en-IN')}</b></div>
      </div>
      <button>Launch startup ↗</button>
    </div>
  </form>
}
