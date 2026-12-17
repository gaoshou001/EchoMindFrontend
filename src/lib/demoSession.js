// The server issues visitor identities; editable user IDs never authorize history.
export function createDemoSessionClient(fetchJson, storage) {
  const sessions = new Map()
  const pending = new Map()
  const storageKey = base => `echomind.demo.session:${base}`
  function saved(base) {
    try { return storage?.getItem(storageKey(base)) || '' } catch { return '' }
  }
  async function getSession(base) {
    if (!sessions.has(base)) sessions.set(base, saved(base))
    if (sessions.get(base)) return sessions.get(base)
    if (!pending.has(base)) {
      pending.set(base, fetchJson(base, '/demo/session', {
        method: 'POST', signal: AbortSignal.timeout(120000)
      }).then(data => {
        if (!data?.token) throw new Error('演示会话创建失败，请稍后重试')
        sessions.set(base, data.token)
        try { storage?.setItem(storageKey(base), data.token) } catch {}
        return data.token
      }).finally(() => pending.delete(base)))
    }
    return pending.get(base)
  }
  return async function request(base, path, options = {}) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const token = await getSession(base)
      const headers = new Headers(options.headers || {})
      headers.set('X-EchoMind-Session', token)
      try {
        // Start the model timeout AFTER the free instance has woken up.
        return await fetchJson(base, path, { ...options, headers,
          signal: options.signal || AbortSignal.timeout(path === '/chat' ? 55000 : 20000) })
      } catch (error) {
        if (attempt || error.status !== 401) throw error
        if (sessions.get(base) === token) {
          sessions.delete(base)
          try { storage?.removeItem(storageKey(base)) } catch {}
        }
      }
    }
  }
}
