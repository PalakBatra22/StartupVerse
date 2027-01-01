import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {offices} from '../src/model.ts'

test('render every office with its actual desk and staff counts', async () => {
  const server = await createServer({server:{middlewareMode:true,hmr:false}, optimizeDeps:{noDiscovery:true}})
  try {
    const {Office} = await server.ssrLoadModule('/src/components/Office.tsx')
    for (const {target, seats, name} of offices) {
      const company = {name:'Test', customers:target, team:['marketing','support'], month:1}
      const html = renderToStaticMarkup(createElement(Office,{company}))
      assert.ok(html.includes(name + ', 2 of ' + seats + ' desks occupied'))
      assert.equal(html.match(/fill="#85d4cd"/g)?.length, seats)
      assert.equal(html.match(/fill="#ffb987"/g)?.length, 2)
    }
  } finally { await server.close() }
})
