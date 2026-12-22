#!/usr/bin/env python3
"""Fetch open Enterprise Europe Network business requests into site/leads.json.

Standard library only. Run: python3 scrape.py
Profiles already in leads.json are not fetched again.
"""
import html
import json
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from pathlib import Path

BASE = "https://een.ec.europa.eu"
# 4294 is the site's id for "Business request". `?type=BR` is ignored by the site.
LIST_URL = BASE + "/partnering-opportunities?f%5B0%5D=p%3A4294&page={}"
OUT = Path(__file__).parent / "site" / "leads.json"
EXCLUDED_COUNTRIES = {"India", "China", "Hong Kong", "Macau", "Macao"}
MAX_PAGES = 200


def fetch(url, tries=3):
    req = urllib.request.Request(url, headers={"User-Agent": "ImportExport-leads/1.0"})
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                body = r.read().decode("utf-8", "replace")
            time.sleep(0.5)  # be polite
            return body
        except OSError:
            if attempt == tries - 1:
                raise
            time.sleep(2 ** (attempt + 1))


def text(fragment):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", fragment)).split())


def parse_list(page):
    """Return [(reference, url)] for the business requests on a results page."""
    found = []
    for card in re.findall(r'<article\s+class="ecl-card".*?</article>', page, re.S):
        meta = [text(m) for m in re.findall(r'primary-meta-item">(.*?)</li>', card, re.S)]
        link = re.search(r'href="(/partnering-opportunities/[^"]+)"', card)
        if link and len(meta) >= 2 and meta[0] == "Business request":
            found.append((meta[1], BASE + html.unescape(link[1])))
    return found


def parse_detail(page, url):
    fields = {}
    for name, value in re.findall(r"<dt\b[^>]*>(.*?)</dt>\s*<dd\b[^>]*>(.*?)</dd>", page, re.S):
        items = re.findall(r"<li\b[^>]*>(.*?)</li>", value, re.S) or [value]
        fields.setdefault(text(name), [text(i) for i in items])
    title = text(re.search(r"<h1\b[^>]*>(.*?)</h1>", page, re.S)[1])
    summary = re.search(r"Short Summary\s*</[^>]+>(.*?)<(?:h[2-4]|dt)\b", page, re.S)
    start, end = (
        datetime.strptime(d.strip(), "%d %B %Y").date().isoformat()
        for d in fields["Term of Validity"][0].split(" - ")
    )
    return {
        "reference": fields["POD Reference"][0],
        "title": title,
        "summary": text(summary[1]) if summary else "",
        "country": fields["Company's Country"][0],
        "targets": fields.get("Targeted Countries", []),
        "partnership": fields.get("Type of partnership", []),
        "published": start,
        "expires": end,
        "url": url,
    }


def main():
    known = {}
    if OUT.exists():
        known = {x["reference"]: x for x in json.loads(OUT.read_text("utf-8"))["leads"]}

    first = fetch(LIST_URL.format(0))
    last = max([int(n) for n in re.findall(r"[?&;]page=(\d+)", first)] or [0])
    if last >= MAX_PAGES:
        sys.exit(f"{last + 1} pages: the Business Request filter has probably stopped working")
    with ThreadPoolExecutor(4) as pool:
        pages = [first, *pool.map(lambda n: fetch(LIST_URL.format(n)), range(1, last + 1))]
        listed = dict(row for page in pages for row in parse_list(page))
        if not listed:
            sys.exit("No business requests found: the page layout has probably changed")

        def lead(row):
            ref, url = row
            if ref in known:
                return known[ref]
            try:
                return parse_detail(fetch(url), url)
            except (OSError, KeyError, ValueError, TypeError) as e:
                print(f"skipped {url}: {e!r}", file=sys.stderr)

        leads = list(pool.map(lead, listed.items()))

    failed = leads.count(None)
    if failed > len(leads) / 10:
        sys.exit(f"{failed} of {len(leads)} profiles failed; keeping the old leads.json")
    today = date.today().isoformat()
    kept = [
        x for x in leads
        if x and x["expires"] >= today and x["country"] not in EXCLUDED_COUNTRIES
    ]
    kept.sort(key=lambda x: (x["published"], x["reference"]), reverse=True)
    updated = datetime.now(timezone.utc).isoformat(timespec="seconds")
    OUT.write_text(json.dumps({"updated": updated, "leads": kept}, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"{len(listed)} listed, {failed} failed, {len(kept)} open leads saved")


if __name__ == "__main__":
    main()
