import { useState } from 'react'
import { offices, stageOf, type Company, type Role } from '../model'

// One reusable desk. SVG coordinates are relative to the desk's top left.
function Desk({ role }: { role?: Role }) {
  return <g>
    <path fill="#492843" d="M6 49h68v22H6z"/>
    <path fill="#ffc384" d="M2 41h76v10H2z"/>
    <rect x="18" y="14" width="44" height="28" rx="4" fill="#301f3b"/>
    <path fill="#85d4cd" d="M22 18h36v19H22z"/>
    <path stroke="#376483" strokeWidth="3" d="M26 23h18m-18 6h12"/>
    {role && <>
      <path fill={role === 'marketing' ? '#ff905b' : '#49bfba'} d="M20 69v-8a20 18 0 0 1 40 0v8z"/>
      <circle cx="40" cy="35" r="13" fill="#ffb987"/>
      <path fill="#372137" d="M26 37q-3-19 14-19t14 19l-7 5H32z"/>
      {role === 'support' && <path fill="none" stroke="#f6e6ac" strokeWidth="4" d="M25 38v-6a15 15 0 0 1 30 0v6"/>}
      <rect x="24" y="55" width="32" height="17" rx="6" fill="#654463"/>
    </>}
  </g>
}

function Scene({ stage, team }: { stage: number, team: Role[] }) {
  const seats = offices[stage].seats
  const columns = [2,3,5,10,20][stage]
  const rows = seats / columns
  const size = Math.min(164, 450 / columns, 260 / rows)
  const left = (500 - size * columns) / 2
  const top = 330 - rows * size
  const sky = ['#e37952','#dd6581','#7265a4','#364781','#185b70'][stage]
  return <svg viewBox="0 0 500 360" role="img" aria-label={offices[stage].name + ', ' + team.length + ' of ' + seats + ' desks occupied'}>
    <rect width="500" height="360" rx="20" fill={sky}/>
    <circle cx={390 - stage * 60} cy="62" r="34" fill="#ffdb8d"/>
    {Array.from({length: 14}, (_, i) =>
      <rect key={i} x={i*36} y={75+(i*47)%80} width="35" height="180" fill="#382446" opacity=".44"/>)}
    <rect x="0" y="240" width="500" height="100" fill="#42233e"/>
    <rect x={left-16} y={top-18} width={columns*size+32} height={rows*size+28} rx="8" fill="#332038"/>
    {Array.from({length: rows}, (_, row) =>
      <g key={row} transform={`translate(${left} ${top + row*size})`}>
        <rect width={columns*size} height={size*.94} fill="#ab5451"/>
        <rect width={columns*size} height={size*.52} fill="#ffbd82"/>
        {Array.from({length: columns}, (_, col) =>
          <g key={col} transform={`translate(${col*size} 0) scale(${size/80})`}>
            <path stroke="#773d49" strokeWidth="4" d="M0 0v42"/>
            <Desk role={team[row*columns+col]}/>
          </g>)}
      </g>)}
  </svg>
}

export function Office({ company: c }: { company?: Company }) {
  const current = c ? stageOf(c) : 0
  const [preview, setPreview] = useState<number | null>(null)
  const stage = preview ?? current
  const next = offices[current + 1]
  const peak = Math.max(c?.peak ?? 0, c?.customers ?? 0)
  const team = preview === null ? c?.team ?? [] :
    Array.from({length: offices[stage].seats}, (_, i): Role => i%3 ? 'marketing' : 'support')
  return (
    <section>
      <small>{preview === null ? 'STAGE' : 'PREVIEW'} 0{stage+1} / {offices[stage].name.toUpperCase()}</small>
      <h1>{c?.name || 'Your first office'}</h1>
      <p>{c ? c.idea + ' · ' + c.audience : 'One founder. A spare garage. Your idea.'}</p>
      {!c ? <img src="./garage.svg" alt="Garage with a computer desk, plants and boxes" /> :
        <div className="scene">
          <Scene stage={stage} team={team}/>
          <p>{preview !== null && 'Sample team · '}{team.length}/{offices[stage].seats} desks · Orange = marketing · Teal = support</p>
          <div className="roadmap">
            <small>EXPLORE OFFICES</small>
            {offices.map((office, i) =>
              <button key={office.name} type="button" aria-pressed={stage === i}
                onClick={() => setPreview(i === current ? null : i)}>
                <span>{office.name} {i === current && '· Current'}</span>
                <span>{office.seats} seats · {i <= current ? 'Unlocked' : office.target + ' users'}</span>
              </button>)}
            {preview !== null && <button type="button" onClick={() => setPreview(null)}>Return to my office</button>}
          </div>
          <div aria-live="polite">
            {next ? <>
              <p>Next unlock · {next.name} · {peak}/{next.target} peak users</p>
              <progress aria-label="Progress to next office" value={peak} max={next.target}/>
            </> : <p>All five offices unlocked</p>}
          </div>
        </div>}
      <footer>{c ? 'Completed months · ' + c.month : 'Turn based  /  1 turn = 1 month'}</footer>
    </section>
  )
}
