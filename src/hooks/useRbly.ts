import { useState, useEffect, useContext } from 'react'
import { EventLogContext } from '../context/EventLogContext'

interface UseRblyReturn {
  isLoaded: boolean
  isInitialized: boolean
  error: string | null
  rbly: Rbly | null
}

export function useRbly(): UseRblyReturn {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { addEntry, updateEntry } = useContext(EventLogContext)

  useEffect(() => {
    // The SDK auto-initializes from the <script data-api-key="..."> tag in
    // index.html, so there is no init() call here. We only install the network
    // interceptor (so SDK-fired events show in the debug panel) and surface a
    // helpful error if the SDK didn't load or wasn't configured.
    installSdkInterceptor()

    const check = () => {
      if (!window.rbly) return false
      setIsLoaded(true)
      try {
        if (window.rbly.getConfig().initialized) {
          setIsInitialized(true)
          return true
        }
      } catch { /* ignore */ }
      return false
    }

    if (check()) return

    const interval = setInterval(() => {
      if (check()) clearInterval(interval)
    }, 50)

    const timeout = setTimeout(() => {
      clearInterval(interval)
      if (!window.rbly) {
        setError('Rebrandly SDK failed to load. Check the <script src="…rbly.min.js"> tag in index.html.')
      } else {
        try {
          if (!window.rbly.getConfig().initialized) {
            setError('SDK loaded but not configured. Add your API key to data-api-key="…" in index.html (the <script> tag in <head>), then reload.')
          }
        } catch { /* ignore */ }
      }
    }, 10000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [])

  // Intercept SDK-fired network calls that don't go through the track/convert
  // wrappers — the domain-verification ping and automatic page views (initial
  // load + SPA navigation) — so they still show up in the debug event log.
  function installSdkInterceptor() {
    const originalFetch = window.fetch.bind(window)

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string'
        ? input
        : input instanceof Request
          ? input.url
          : input.toString()

      const isPing = url.includes('/v1/sdk/ping')
      const isPageView = url.includes('/v1/track/page-view')

      if (!isPing && !isPageView) {
        return originalFetch(input, init)
      }

      const entryId = crypto.randomUUID()
      const start = performance.now()

      let body: Record<string, unknown> = {}
      try {
        body = JSON.parse(init?.body as string || '{}')
      } catch { /* ignore */ }

      addEntry(
        isPing
          ? {
              id: entryId,
              timestamp: new Date(),
              type: 'verify',
              event: 'domain_verify',
              properties: { token: body.token, domain: body.domain },
              result: null,
            }
          : {
              id: entryId,
              timestamp: new Date(),
              type: 'track',
              event: 'page_view',
              properties: (body.properties as Record<string, unknown>) || {},
              result: null,
            }
      )

      try {
        const response = await originalFetch(input, init)
        const duration = Math.round(performance.now() - start)
        const cloned = response.clone()
        let responseData: Record<string, unknown> | null = null
        try {
          responseData = await cloned.json()
        } catch { /* ignore */ }

        updateEntry(
          entryId,
          {
            success: response.ok,
            ...(responseData || {}),
            ...(!response.ok ? { error: 'server_error', message: `HTTP ${response.status}` } : {}),
          } as RblyTrackResult,
          duration
        )

        return response
      } catch (e) {
        const duration = Math.round(performance.now() - start)
        updateEntry(
          entryId,
          {
            success: false,
            error: 'network_error',
            message: e instanceof Error ? e.message : 'Network error',
          } as RblyTrackResult,
          duration
        )
        throw e
      }
    }
  }

  return {
    isLoaded,
    isInitialized,
    error,
    rbly: isInitialized ? window.rbly : null,
  }
}
