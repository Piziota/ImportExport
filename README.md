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

## Papers checklist

Opening a tender or import request shows the papers an Indian manufacturer may need. The rules are in `site/compliance.json`, edited by hand. Each rule has an official link, the date it was checked, and a `when` block that decides where it shows: destination (`EU` or `EEA`), product code prefixes (`cpv`, `notCpv`), import request `categories`, source (`feed`), or proof named in the notice (`proof`).

Product rules cover the EU only, for medical, food, textile, machinery, electrical and toy products. Anything that could not be confirmed on an official source is left out. Check every rule again every few months, and update its `checked` date. Dates to watch: EU machinery rules change on 20 January 2027, and India loses more EU duty preferences on 1 July 2027.
