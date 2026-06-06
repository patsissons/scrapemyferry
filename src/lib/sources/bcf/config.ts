import dayjs from 'dayjs'

export const baseUrl = 'https://www.bcferries.com'
export const bookingPath = '/RouteSelectionPage'
export const tz = 'America/Vancouver'
export const tzOffset = dayjs().tz(tz).format('Z')
export const headers = {
  Accept: '*/*',
  Connection: 'keep-alive',
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
  'Cache-Control': 'no-cache',
  Pragma: 'no-cache',
}
export const config = {
  baseUrl,
  bookingPath,
  headers,
  tz,
  tzOffset,
}
