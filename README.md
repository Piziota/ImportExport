# ImportExport

**Which websites we use:** [SOURCES.md](SOURCES.md) lists the sites this portal is taking information from, and the sites it is not taking information from, with the reason for each.

A website listing open buyer requests, for an India export brokerage. Needs only Python 3.

```bash
python3 scrape.py                          # refresh site/leads.json
python3 -m http.server 8000 -d site        # then open http://localhost:8000
python3 -m unittest                        # parser tests
```

The first full scrape takes about two minutes; later ones only fetch new profiles. `site/` is static and can be hosted anywhere.

GitHub Actions refreshes `site/leads.json` daily at 03:17 UTC once the workflow is on `main`. It can also be started by hand from the Actions tab.

The three active sources are ExportersIndia, Enterprise Europe Network, and ExportBureau. Requests from buyers in India, China, Hong Kong and Macau are left out. The full source list, including sites that are not used, is in [SOURCES.md](SOURCES.md). Research notes are in [buyer-lead-sources/](buyer-lead-sources/).
