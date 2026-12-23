# Sources

This file lists which websites the portal **is** taking information from, and which websites it is **not** taking information from, with the reason for each.

The machine-readable list of all 65 checked sites is in [buyer-lead-sources/sources.csv](buyer-lead-sources/sources.csv). Last checked: 23 Dec 2026.

## Websites we ARE taking information from (3 active)

- **ExportersIndia** (`https://www.exportersindia.com/buyers/`) — Active scraper (~302 foreign leads in test). Terms: requires prior written permission for commercial reuse/resale; full buyer contacts need a paid plan.
- **Enterprise Europe Network (EEN)** (`https://een.ec.europa.eu/partnering-opportunities?type=BR`) — Active scraper (~87 EU Business Request leads in test). Terms: reusable under CC BY 4.0 with attribution, excluding third-party profile text.
- **ExportBureau** (`https://www.exportbureau.com/trade_leads.html`) — Active scraper (~3 leads in test). Terms: no reuse terms page found, and `robots.txt` disallows crawling.

## Websites we are NOT taking information from

### Previously scraped, now blocked (1)

- **B2BMap** (`https://b2bmap.com/buyleads`) — worked initially (41 leads cached in test), now returns HTTP 403; terms also ban scrapers and commercial reproduction without written consent.

### Excluded by rule

- **Alibaba** (`https://www.alibaba.com/`) and **AliExpress** (`https://www.aliexpress.com/`) — excluded by user choice.
- Government/institutional tenders excluded (only private companies/people wanting to import).
- Buyers in India, China, Hong Kong, and Macau excluded.

### Quick-open links only — not scraped due to terms restricting automated collection (3)

All three show foreign buyer requests, but their terms prohibit/restrict automated collection or copying.

- **Abraa** (`https://www.abraa.com/`)
- **Tafric** (`https://tafric.com/`)
- **SupplierGo** (`https://suppliergo.com/`)

### Blocked automated requests or needs login (26)

A site marked blocked refused automated requests or needs a login; it may still open in a normal browser. This group is the 24 `blocked` sites from `buyer-lead-sources/sources.csv`, plus FirmaPanel and Foreign-Trade.

- **Go4WorldBusiness** (Global) — https://www.go4worldbusiness.com/ — Blocked automated requests or needs a login. Terms at https://www.go4worldbusiness.com/terms also prohibit commercial reuse and compiling a database.
- **TradeWheel** (Global) — https://www.tradewheel.com/buyers/ — Blocked automated requests or needs a login.
- **EC21** (Global) — https://www.ec21.com/buying-leads/ — Blocked automated requests or needs a login.
- **ExportHub** (Global) — https://www.exporthub.com/buyers/ — Blocked automated requests or needs a login.
- **TradeKey** (Global) — https://www.tradekey.com/ — Blocked automated requests or needs a login.
- **TradeFord** (Global) — https://www.tradeford.com/buy-offers/ — Blocked automated requests or needs a login.
- **GlobalTradePlaza** (Global) — https://www.globaltradeplaza.com/buy-offers.html — Blocked automated requests or needs a login.
- **TradeIndia** (Global) — https://www.tradeindia.com/TradeLeads/buy/ — requires JavaScript
- **IndiaMART** (Global) — https://dir.indiamart.com/ — rate-limited, 429
- **Tridge** (Global) — https://www.tridge.com/ — login and paid tier
- **WorldBid** (Global) — https://www.worldbid.com/ — Blocked automated requests or needs a login.
- **Kompass** (Global) — https://www.kompass.com/ — company directory
- **Merkandi** (Europe) — https://merkandi.com/ — Blocked automated requests or needs a login.
- **Orderchamp** (Europe) — https://www.orderchamp.com/ — Blocked automated requests or needs a login.
- **DirectIndustry** (Europe) — https://www.directindustry.com/ — Blocked automated requests or needs a login.
- **AgriExpo** (Europe) — https://www.agriexpo.online/ — Blocked automated requests or needs a login.
- **AgriMP** (Europe) — https://www.agrimp.com/ — Blocked automated requests or needs a login.
- **Oferteo** (Europe) — https://www.oferteo.pl/zlecenia — homepage opens, requests page blocked
- **Restposten** (Europe) — https://www.restposten.de/ankaufsgesuche — empty response
- **Sqetch** (Europe) — https://www.sqetch.co/ — empty response
- **TradeFox** (Europe) — https://www.tradefox.co/ — empty response
- **Wikifarmer** (Europe) — https://www.wikifarmer.com/ — Blocked automated requests or needs a login.
- **Common Objective** (Europe) — https://www.commonobjective.co/ — Blocked automated requests or needs a login.
- **Xometry** (Europe) — https://xometry.eu/ — Blocked automated requests or needs a login.
- **FirmaPanel** (Global) — https://firmapanel.com/ — Cloudflare blocked.
- **Foreign-Trade** (Global) — https://www.foreign-trade.com/ — HTTP 403.

### Opened, but no public buyer requests found (20)

- **Europages** (Europe) — https://www.europages.co.uk/ — Opened but no public buyer requests found.
- **WLW Germany** (Europe) — https://www.wlw.de — Opened but no public buyer requests found.
- **WLW Austria** (Europe) — https://www.wlw.at — Opened but no public buyer requests found.
- **Wer-zu-wem** (Europe) — https://www.wer-zu-wem.de — Opened but no public buyer requests found.
- **Ankorstore** (Europe) — https://www.ankorstore.com/ — Opened but no public buyer requests found.
- **Faire** (Europe) — https://www.faire.com/ — Opened but no public buyer requests found.
- **Zentrada** (Europe) — https://www.zentrada.com/ — Opened but no public buyer requests found.
- **Techpilot** (Europe) — https://www.techpilot.de/ — supplier account needed
- **Manufy** (Europe) — https://www.manufy.com/ — Opened but no public buyer requests found.
- **Sewport** (Europe) — https://www.sewport.com/ — Opened but no public buyer requests found.
- **Laserhub** (Europe) — https://laserhub.com — Opened but no public buyer requests found.
- **FreshPlaza** (Europe) — https://www.freshplaza.com — news
- **AgroChart** (Europe) — https://www.agrochart.com — market data
- **Orderfox** (Europe) — https://www.orderfox.com — no longer an RFQ board
- **SupplyFinder** (Europe) — https://www.supplyfinder.com — buy-leads page missing
- **SelinaWamucii** (Global) — https://www.selinawamucii.com/ — Opened but no public buyer requests found.
- **BizVibe** (Global) — https://www.bizvibe.com/ — Opened but no public buyer requests found.
- **TradeHolding** (Global) — https://www.tradeholding.com/ — Opened but no public buyer requests found.
- **Fibre2Fashion** (Global) — https://www.fibre2fashion.com/ — buying-leads page missing. Also restricts automated collection/copying.
- **eWorldTrade** (Global) — https://www.eworldtrade.com/buy-leads/ — nearly empty page

### Did not load in testing (10)

- **TradeGet** (Global) — https://www.tradeget.com/ — Did not load in our test.
- **Made-in-India** (Global) — https://www.made-in-india.com/ — Did not load in our test.
- **IndianExporters** (Global) — https://www.indianexporters.com/ — Did not load in our test.
- **TradeBoss** (Global) — https://www.tradeboss.com/ — Did not load in our test.
- **Toboc** (Global) — https://www.toboc.com/ — Did not load in our test.
- **ECPlaza** (Global) — https://www.ecplaza.net/ — Did not load in our test.
- **Allegro** (Europe) — https://allegro.pl — Did not load in our test.
- **B2B.eu** (Europe) — https://www.b2b.eu — Did not load in our test.
- **CentralStock** (Europe) — https://www.centralstock.com — Did not load in our test.
- **FoodyMarket** (Europe) — https://www.foodymarket.com — Did not load in our test.
