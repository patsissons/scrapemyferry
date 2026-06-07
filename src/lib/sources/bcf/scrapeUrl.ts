import axios from 'axios'
import * as Cheerio from 'cheerio'
import scrapeIt from 'scrape-it'
import { CookieJar } from 'tough-cookie'
import { config } from './config'
import { wrapWithCookies } from './cookiejar'

const { headers } = config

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

  const jar = new CookieJar()

  const client = wrapWithCookies(
    axios.create({
      jar,
      withCredentials: true, // Forces passing credentials cross-origin
    } as never),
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
