import axios from 'axios'
import * as Cheerio from 'cheerio'
import scrapeIt from 'scrape-it'
import { CookieJar } from 'tough-cookie'
import { config } from './config'

const { headers } = config

// axios-cookiejar-support is ESM-only since v7, so we can't statically
// import it from this CJS build. The Function ctor prevents TS from
// downleveling the dynamic import() to a require() at compile time.
let cookiejarSupportPromise:
  | Promise<typeof import('axios-cookiejar-support')>
  | undefined
function loadCookiejarSupport() {
  if (!cookiejarSupportPromise) {
    cookiejarSupportPromise = Function(
      'return import("axios-cookiejar-support")',
    )() as Promise<typeof import('axios-cookiejar-support')>
  }
  return cookiejarSupportPromise
}

interface ScrapeUrlOptions {
  url: string
  withCookies?: boolean
}

export async function scrapeUrl<T>(
  urlOrOpts: string | ScrapeUrlOptions,
  opts: scrapeIt.ScrapeOptions,
): Promise<scrapeIt.ScrapeResult<T>> {
  if (typeof urlOrOpts === 'string' || !urlOrOpts.withCookies) {
    return scrapeIt<T>(urlOrOpts, opts)
  }

  const { wrapper } = await loadCookiejarSupport()
  const jar = new CookieJar()

  const client = wrapper(
    axios.create({
      jar,
      withCredentials: true, // Forces passing credentials cross-origin
    }),
  )

  const { url } = urlOrOpts
  const response = await client.get(url, { headers })
  const body = response.data
  const $ = Cheerio.load(body)
  const data = scrapeIt.scrapeHTML<T>($, opts)

  return {
    data,
    status: response.status,
    statusText: response.statusText,
    $,
    body,
  } as scrapeIt.ScrapeResult<T>
}

export function scrapeUrlWithCookies<T>(
  url: string,
  opts: scrapeIt.ScrapeOptions,
): Promise<scrapeIt.ScrapeResult<T>> {
  return scrapeUrl<T>({ url, withCookies: true }, opts)
}
