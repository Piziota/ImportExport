# ImportExport

**Which websites we use:** [SOURCES.md](SOURCES.md) lists the sites this portal is taking information from, and the sites it is not taking information from, with the reason for each.

A website listing open tenders and import requests, for an India export brokerage. Needs only Python 3.

```bash
python3 scrape.py                          # refresh site/leads.json
python3 scrape_tenders.py                  # refresh site/tenders.json (World Bank)
python3 scrape_ted.py                      # refresh site/tenders-eu.json (EU)
python3 -m http.server 8000 -d site        # then open http://localhost:8000
python3 -m unittest                        # parser tests
```

The first full scrape takes about two minutes; later ones only fetch new profiles. `site/` is static and can be hosted anywhere.

GitHub Actions refreshes these files daily at 03:17 UTC once the workflow is on `main`. It can also be started by hand from the Actions tab.

The three active sources are ExportersIndia, Enterprise Europe Network, and ExportBureau. Requests from buyers in India, China, Hong Kong and Macau are left out. The full source list, including sites that are not used, is in [SOURCES.md](SOURCES.md). Research notes are in [buyer-lead-sources/](buyer-lead-sources/).

## Tenders

The page has two sections, Tenders and Import requests, built by `site/dashboard.js`. Tenders are open World Bank-funded tenders in all countries, from the World Bank's public API, and open EU goods tenders from the TED search API. EU services and works are left out to keep the page fast. India's CPPP portal is only linked, because its lists are behind a CAPTCHA and republishing needs each department's permission (checked 1 Jan 2027).

The font in `site/fonts/` is Commissioner, under the SIL Open Font License.

The Sources section shows the three live feeds with their last update, and lists unused websites from `site/sources.json`, which is edited by hand.

## Export check

`#check` takes a product description and a destination. It suggests 6-digit customs codes, ticks the product types they imply, and then shows the rules, papers and matching listings. The code is in `site/check.js`.

Codes come from `site/hs.json`: the US Harmonized Tariff Schedule at 6-digit level (US government work, public domain), checked against the UK Trade Tariff on 1 Jan 2027. Without AI, the page matches words against that list, with everyday names mapped in `SAY`. On 40 products it had not been tuned on, the right heading was in the top three for 32. Headings change with each new HS edition (next: 2028).

### AI helper (built, switched off)

`site/api/check.py` is a Vercel function that asks Claude for codes, product types and questions. It never writes rules, and codes not in `hs.json` are dropped. It has only been tested with stand-in answers, never with the live API. Before switching it on:

1. Create an Anthropic API account with prepaid credit and auto-reload off. That credit is the spending limit.
2. Save the key in Vercel as `ANTHROPIC_API_KEY`. Never put it in the repository.
3. Add a Vercel firewall rate limit per visitor for `/api/check`.
4. Try about 40 products with known customs rulings, and record how often the right code is in the top three.
5. Set `AI_CHECK_ENABLED=1` and redeploy. Remove it to switch the helper off.

## Papers checklist

Opening a tender or import request, or using the Export check, shows the papers an Indian manufacturer may need. The rules are in `site/compliance.json`, edited by hand. Each rule has an official link, the date it was checked, and a `when` block that decides where it shows: destination (`where`: `EU`, `EEA`, `UK`, `US`, `UAE`, `SA` or `GULF`), product `types` and `hs` prefixes for the Export check, tender codes (`cpv`, `notCpv`), import request `categories`, source (`feed`), or proof named in the notice (`proof`).

Anything that could not be confirmed on an official source is left out, and the page says what is not covered. Known gaps on 1 Jan 2027:

- UAE: medical devices, textiles, machinery, and the national product certificate (ECAS). The ministry and law websites refused automated reading.
- Saudi Arabia: everything except medical devices, toys and electrical goods. Other Gulf countries: everything except toys and electrical goods.
- UK: chemical limits in textiles, leather and children's products. legislation.gov.uk was down for maintenance.
- US: leather and shoes, and seafood or dairy rules beyond the general FDA ones.

Check every rule again every few months, and update its `checked` date. Dates to watch: EU machinery rules change on 20 January 2027, India loses more EU duty preferences on 1 July 2027, and UK pesticide rules follow the EU from 1 March 2028.
