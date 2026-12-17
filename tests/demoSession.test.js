import test from 'node:test'
import assert from 'node:assert/strict'
import { createDemoSessionClient } from '../src/lib/demoSession.js'

test('simultaneous calls share one server-issued visitor identity', async () => {
  let issued = 0
  const request = createDemoSessionClient(async (base, path, options) => {
    if (path === '/demo/session') { issued++; return { token: 'server-visitor' } }
    assert.equal(options.headers.get('X-EchoMind-Session'), 'server-visitor')
    return { ok: true }
  })
  await Promise.all([request('https://api.example', '/chat'), request('https://api.example', '/trace/tool/id')])
  assert.equal(issued, 1)
})

test('a server restart renews the visitor and retains the retry request ID', async () => {
  let issued = 0, attempts = 0
  const request = createDemoSessionClient(async (base, path, options) => {
    if (path === '/demo/session') return { token: `visitor-${++issued}` }
    assert.equal(JSON.parse(options.body).client_request_id, 'same-request')
    if (++attempts === 1) throw Object.assign(new Error('expired'), { status: 401 })
    assert.equal(options.headers.get('X-EchoMind-Session'), 'visitor-2')
    return { response: 'ok' }
  })
  assert.equal((await request('https://api.example', '/chat', {
    body: JSON.stringify({ client_request_id: 'same-request' })
  })).response, 'ok')
  assert.equal(issued, 2)
})

test('a quota error never triggers a second paid request', async () => {
  let attempts = 0
  const request = createDemoSessionClient(async (base, path) => {
    if (path === '/demo/session') return { token: 'visitor' }
    attempts++
    throw Object.assign(new Error('limit'), { status: 429 })
  })
  await assert.rejects(request('https://api.example', '/chat'), { status: 429 })
  assert.equal(attempts, 1)
})

test('separate API origins never receive each others visitor tokens', async () => {
  const request = createDemoSessionClient(async (base, path, options) => {
    if (path === '/demo/session') return { token: base }
    assert.equal(options.headers.get('X-EchoMind-Session'), base)
  })
  await request('https://one.example', '/chat')
  await request('https://two.example', '/chat')
})
