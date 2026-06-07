import type { AxiosInstance, AxiosRequestConfig } from 'axios'
import { HttpCookieAgent, HttpsCookieAgent } from 'http-cookie-agent/http'
import type { CookieJar } from 'tough-cookie'

// Minimal inlined replacement for axios-cookiejar-support. We don't use
// that package directly because v7+ is ESM-only, which breaks any CJS
// consumer of scrapemyferry's dist (e.g. SvelteKit's Vercel SSR bundle).
// All it does is swap axios's http(s)Agent for cookie-aware ones — small
// enough to maintain ourselves and keeps scrapemyferry pure CJS-friendly.
type CookieAxiosRequestConfig = AxiosRequestConfig & { jar?: CookieJar }

function requestInterceptor(config: CookieAxiosRequestConfig) {
  if (!config.jar) return config
  config.httpAgent = new HttpCookieAgent({ cookies: { jar: config.jar } })
  config.httpsAgent = new HttpsCookieAgent({ cookies: { jar: config.jar } })
  return config
}

export function wrapWithCookies<T extends AxiosInstance>(axios: T): T {
  axios.interceptors.request.use(requestInterceptor as never)
  return axios
}
