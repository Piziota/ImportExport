# Buyer lead sources

This folder records research into B2B websites that list buyer import requirements, for an India export brokerage.

The easy-to-find source list is in the root file [SOURCES.md](../SOURCES.md). The machine-readable list is in `sources.csv`. Each row has the site name, region (Global or Europe), status, a short detail, the URL, the last check date, `taking_info` (`yes` or `no`), and a `terms_note`.

## Summary counts

65 sites were checked on 23 Dec 2026.

| Group | Count | Taking information? |
| --- | --- | --- |
| Active scrapers | 3 | yes |
| Previously scraped, now blocked | 1 | no |
| Excluded by rule | 2 | no |
| Quick-open links only (terms restrict automated collection) | 3 | no |
| Blocked automated requests or needs login | 26 | no |
| Opened, but no public buyer requests found | 20 | no |
| Did not load in testing | 10 | no |

## Websites we ARE taking information from (3 active)

Status: `scraped`. `taking_info`: `yes`.

- **ExportersIndia** (Global) — https://www.exportersindia.com/buyers/ — Active scraper; about 302 foreign leads in test. Roughly 95% of its requests come from buyers in India. Full buyer contacts need a paid plan.
- **Enterprise Europe Network** (Europe) — https://een.ec.europa.eu/partnering-opportunities?type=BR — Active scraper; about 87 EU Business Request leads in test. Keep only Business Request profiles. The `?type=BR` link did not filter; the Business Request listing is https://een.ec.europa.eu/partnering-opportunities?f%5B0%5D=p%3A4294.
- **ExportBureau** (Global) — https://www.exportbureau.com/trade_leads.html — Active scraper; about 3 leads in test.

## Websites we are NOT taking information from

`taking_info`: `no`.

### Previously scraped, now blocked (1)

Status: `scraped_then_blocked`.

- **B2BMap** (Global) — https://b2bmap.com/buyleads — worked initially (41 leads cached in test), now returns HTTP 403.

### Excluded by rule (2)

Status: `excluded`.

- **Alibaba** (Global) — https://www.alibaba.com/ — excluded by user choice.
- **AliExpress** (Global) — https://www.aliexpress.com/ — excluded by user choice.

Government/institutional tenders are excluded (only private companies/people wanting to import). Buyers in India, China, Hong Kong, and Macau are excluded.

### Quick-open links only — not scraped due to terms restricting automated collection (3)

Status: `quick_open`. All three show foreign buyer requests, but their terms prohibit/restrict automated collection or copying.

- **Abraa** (Global) — https://www.abraa.com/
- **Tafric** (Global) — https://tafric.com/
- **SupplierGo** (Global) — https://suppliergo.com/

### Blocked automated requests or needs login (26)

Status: `blocked`. A site marked blocked refused automated requests or needs a login; it may still open in a normal browser.

#### Global (14)

- **Go4WorldBusiness** — https://www.go4worldbusiness.com/
- **TradeWheel** — https://www.tradewheel.com/buyers/
- **EC21** — https://www.ec21.com/buying-leads/
- **ExportHub** — https://www.exporthub.com/buyers/
- **TradeKey** — https://www.tradekey.com/
- **TradeFord** — https://www.tradeford.com/buy-offers/
- **GlobalTradePlaza** — https://www.globaltradeplaza.com/buy-offers.html
- **TradeIndia** — https://www.tradeindia.com/TradeLeads/buy/ — requires JavaScript
- **IndiaMART** — https://dir.indiamart.com/ — rate-limited, 429
- **Tridge** — https://www.tridge.com/ — login and paid tier
- **WorldBid** — https://www.worldbid.com/
- **Kompass** — https://www.kompass.com/ — company directory
- **FirmaPanel** — https://firmapanel.com/ — Cloudflare blocked
- **Foreign-Trade** — https://www.foreign-trade.com/ — HTTP 403

#### Europe (12)

- **Merkandi** — https://merkandi.com/
- **Orderchamp** — https://www.orderchamp.com/
- **DirectIndustry** — https://www.directindustry.com/
- **AgriExpo** — https://www.agriexpo.online/
- **AgriMP** — https://www.agrimp.com/
- **Oferteo** — https://www.oferteo.pl/zlecenia — homepage opens, requests page blocked
- **Restposten** — https://www.restposten.de/ankaufsgesuche — empty response
- **Sqetch** — https://www.sqetch.co/ — empty response
- **TradeFox** — https://www.tradefox.co/ — empty response
- **Wikifarmer** — https://www.wikifarmer.com/
- **Common Objective** — https://www.commonobjective.co/
- **Xometry** — https://xometry.eu/

### Opened, but no public buyer requests found (20)

Status: `no_public_requests`.

#### Europe (15)

- **Europages** — https://www.europages.co.uk/
- **WLW Germany** — https://www.wlw.de
- **WLW Austria** — https://www.wlw.at
- **Wer-zu-wem** — https://www.wer-zu-wem.de
- **Ankorstore** — https://www.ankorstore.com/
- **Faire** — https://www.faire.com/
- **Zentrada** — https://www.zentrada.com/
- **Techpilot** — https://www.techpilot.de/ — supplier account needed
- **Manufy** — https://www.manufy.com/
- **Sewport** — https://www.sewport.com/
- **Laserhub** — https://laserhub.com
- **FreshPlaza** — https://www.freshplaza.com — news
- **AgroChart** — https://www.agrochart.com — market data
- **Orderfox** — https://www.orderfox.com — no longer an RFQ board
- **SupplyFinder** — https://www.supplyfinder.com — buy-leads page missing

#### Global (5)

- **SelinaWamucii** — https://www.selinawamucii.com/
- **BizVibe** — https://www.bizvibe.com/
- **TradeHolding** — https://www.tradeholding.com/
- **Fibre2Fashion** — https://www.fibre2fashion.com/ — buying-leads page missing
- **eWorldTrade** — https://www.eworldtrade.com/buy-leads/ — nearly empty page

### Did not load in testing (10)

Status: `failed_to_load`.

#### Global (6)

- **TradeGet** — https://www.tradeget.com/
- **Made-in-India** — https://www.made-in-india.com/
- **IndianExporters** — https://www.indianexporters.com/
- **TradeBoss** — https://www.tradeboss.com/
- **Toboc** — https://www.toboc.com/
- **ECPlaza** — https://www.ecplaza.net/

#### Europe (4)

- **Allegro** — https://allegro.pl
- **B2B.eu** — https://www.b2b.eu
- **CentralStock** — https://www.centralstock.com
- **FoodyMarket** — https://www.foodymarket.com

## How the test was done

The test used automated page requests on 20 Dec 2026, plus routine runs on 22 Dec 2026 and 23 Dec 2026.

A site marked blocked refused automated requests or needs a login; it may still open in a normal browser.

Alibaba and AliExpress, government tenders, and buyers in India, China, Hong Kong and Macau are excluded by choice.

## Terms summary

Being able to scrape a site does not mean its listings can be resold. This is a reading of the public pages, not legal advice.

Reviewed terms for the active sources and other noted sites:

- **ExportersIndia**: requires prior written permission for commercial reuse/resale; full buyer contacts need a paid plan.
- **Enterprise Europe Network**: reusable under CC BY 4.0 with attribution, excluding third-party profile text.
- **ExportBureau**: no reuse terms page found, and `robots.txt` disallows crawling.
- **B2BMap**: terms ban scrapers and commercial reproduction without written consent. The site now returns HTTP 403.
- **Abraa**, **Tafric**, and **SupplierGo**: terms prohibit or restrict automated collection or copying, so these are quick-open links only.
- **Go4WorldBusiness**: terms (https://www.go4worldbusiness.com/terms) prohibit commercial reuse and compiling a database, manually or automatically.
- **Fibre2Fashion**: restricts automated collection/copying. The buying-leads page was also missing.
