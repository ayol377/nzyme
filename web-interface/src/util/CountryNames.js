/**
 * Country code to display name.
 *
 * The API returns ISO 3166-1 alpha-2 codes only — that is what the GeoIP
 * database writes into `l4_sessions` — so names are resolved here rather
 * than sent over the wire for every row.
 */

import countries from 'i18n-iso-countries'
import enLocale from 'i18n-iso-countries/langs/en.json'

countries.registerLocale(enLocale)

/**
 * Resolves a country code to its English name, falling back to the code
 * itself. GeoIP occasionally returns codes that are not in ISO 3166-1
 * (`EU`, `AP`, and other regional placeholders), and a row that reads `AP`
 * is still more useful than a blank one.
 */
export function countryName (code) {
  if (!code) {
    return 'Unknown'
  }

  return countries.getName(code, 'en', { select: 'official' }) || code.toUpperCase()
}
