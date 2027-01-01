import { useState } from 'react'
import { audiences, models, terms, advance, type Company, type Model } from '../model'
import { MoneyInput } from './MoneyInput'

export function StartupForm({onLaunch}: {onLaunch: (company: Company) => void}) {
  const [audience, select] = useState<Company['audience']>('Students')
  const [model, choose] = useState<Model>('Subscription')
  const rate = audiences[audience]
  const decision = terms(model, rate).base
  const example = advance({model, audience, name:'', idea:'', cash:50000, month:0, customers:0},decision,1000)
  return <form className="notebook" onSubmit={e => {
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
      <img src="./garage.svg" alt="Your first garage office"/>
    </div>
    <div className="sheet">
      <small>02 / BUSINESS MODEL</small>
      <h2>Who pays you?</h2>
      <fieldset className="choices" aria-label="Business model">
        {(Object.keys(models) as Model[]).map((m,i)=>
          <label key={m}><input type="radio" name="model" checked={m===model} onChange={()=>choose(m)}/>
            <span>0{i+1}</span>{m}</label>)}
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
