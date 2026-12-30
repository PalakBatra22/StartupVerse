import type { Company } from '../model'
export function Office({ company: c }: { company?: Company }) {
  return (
    <section>
      <small>01 &nbsp; / &nbsp; GARAGE STAGE</small>
      <h1>{c?.name || 'Your first office'}</h1>
      <p>
        {c
          ? c.idea + ' · ' + c.audience
          : 'One founder. A spare garage. Your idea.'}
      </p>
      <img
        src="./garage.svg"
        alt="Miniature garage with a computer desk, plants and boxes"
      />
      <footer>
        {c
          ? 'Completed months · ' + c.month
          : 'Turn based  /  1 turn = 1 month'}
      </footer>
    </section>
  )
}
