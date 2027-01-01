#!/usr/bin/env python3
"""Fetch open EU goods tenders from TED into site/tenders-eu.json.

Uses the public TED search API. Standard library only.
Services and works are left out: with them there are over 35,000 tenders.
"""
import json
import re
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

from scrape import text

API = "https://api.ted.europa.eu/v3/notices/search"
OUT = Path(__file__).parent / "site" / "tenders-eu.json"
FIELDS = [
    "publication-number", "procedure-identifier", "notice-title", "buyer-name", "main-classification-proc",
    "contract-nature-main-proc", "deadline-receipt-tender-date-lot", "deadline-receipt-tender-time-lot",
    "publication-date", "estimated-value-proc", "estimated-value-cur-proc", "official-language",
    # Conditions for bidders, one value per lot
    "guarantee-required-lot", "submission-language", "electronic-signature-lot", "selection-criterion-lot",
    "reserved-procurement-lot", "document-url-lot",
]
# First two digits of the CPV product code.
CATEGORIES = {
    "03": "Agriculture & forestry",
    "09": "Energy",
    "14": "Chemicals, metals & materials",
    "15": "Food & drink",
    "16": "Machinery & industrial",
    "18": "Clothing & textiles",
    "19": "Clothing & textiles",
    "22": "Packaging & printing",
    "24": "Chemicals, metals & materials",
    "30": "IT, software & telecom",
    "31": "Electronics & electrical",
    "32": "IT, software & telecom",
    "33": "Health & medical",
    "34": "Transport & vehicles",
    "35": "Security, fire & defence",
    "37": "Sports, toys & leisure",
    "38": "Laboratory & instruments",
    "39": "Home, furniture & cleaning",
    "41": "Energy",
    "42": "Machinery & industrial",
    "43": "Machinery & industrial",
    "44": "Construction & building",
    "45": "Construction & building",
    "48": "IT, software & telecom",
}
LANGUAGES = {
    "BUL": "Bulgarian", "CES": "Czech", "DAN": "Danish", "DEU": "German", "ELL": "Greek", "ENG": "English",
    "EST": "Estonian", "FIN": "Finnish", "FRA": "French", "GLE": "Irish", "HRV": "Croatian", "HUN": "Hungarian",
    "ITA": "Italian", "LAV": "Latvian", "LIT": "Lithuanian", "MLT": "Maltese", "NLD": "Dutch", "POL": "Polish",
    "POR": "Portuguese", "RON": "Romanian", "SLK": "Slovak", "SLV": "Slovenian", "SPA": "Spanish", "SWE": "Swedish",
    "CAT": "Catalan", "EUS": "Basque", "GLG": "Galician", "ISL": "Icelandic", "LTZ": "Luxembourgish",
    "MKD": "Macedonian", "NNO": "Norwegian", "NOB": "Norwegian", "NOR": "Norwegian", "OCI": "Occitan",
    "SQI": "Albanian", "UKR": "Ukrainian",
}


def search(body, tries=3):
    headers = {"Content-Type": "application/json", "User-Agent": "ImportExport-leads/1.0"}
    request = urllib.request.Request(API, json.dumps(body).encode(), headers)
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(request, timeout=60) as r:
                return json.load(r)
        except OSError:
            if attempt == tries - 1:
                raise
            time.sleep(5 * (attempt + 1))


def each(notice, field):
    """Every distinct value of a field, whether TED sends one value, a list or a list per language."""
    values = notice.get(field) or []
    if isinstance(values, dict):
        values = [v for group in values.values() for v in (group if isinstance(group, list) else [group])]
    return sorted({str(v) for v in (values if isinstance(values, list) else [values])})


def conditions(notice):
    """What the notice says bidders must do. Anything it does not state is left out."""
    found = {"cpv": notice["main-classification-proc"][0][:8]}
    for key, field in (("deposit", "guarantee-required-lot"), ("esign", "electronic-signature-lot")):
        values = [v.lower() for v in each(notice, field)]
        if values:
            found[key] = "some" if len(values) > 1 else "yes" if values == ["true"] else "no"
    languages = sorted({LANGUAGES.get(v, v) for v in each(notice, "submission-language")})
    if languages:
        found["bidIn"] = languages
    proof = [v for v in each(notice, "selection-criterion-lot") if v.startswith("slc-")]
    if proof:
        found["proof"] = proof
    if any(v.startswith("res-") for v in each(notice, "reserved-procurement-lot")):
        found["reserved"] = True
    documents = [v for v in each(notice, "document-url-lot") if re.match(r"https?://[^\s/]+", v)]
    if documents:
        found["docs"] = documents[0]
    return found


def parse(notice, cutoff):
    """Return the tender, or None if every lot has closed."""
    # A tender can have several lots. Use the next one to close, in the buyer's local time.
    lots = sorted(
        (d[:10], t[:5])
        for d, t in zip(notice["deadline-receipt-tender-date-lot"], notice["deadline-receipt-tender-time-lot"])
        if d[:10] >= cutoff
    )
    if not lots:
        return None
    # The English title reads "Country – Product – title in the buyer's language".
    country, title = text(notice["notice-title"]["eng"]).split(" – ", 1)
    buyer = next(iter(notice["buyer-name"].values()))[0]
    language = notice["official-language"][0]
    tender = {
        "id": notice["publication-number"],
        "title": title if len(title) <= 220 else title[:219].rstrip() + "…",
        "country": country.split(", ") if ", " in country else country,  # joint tenders list several
        "organisation": text(buyer),
        "category": CATEGORIES.get(notice["main-classification-proc"][0][:2], "Other goods"),
        "language": LANGUAGES.get(language, language),
        "published": notice["publication-date"][:10],
        "closes": lots[0][0],
        "time": lots[0][1],
    }
    if notice.get("estimated-value-proc"):
        tender["value"] = f'{float(notice["estimated-value-proc"]):,.0f} {notice["estimated-value-cur-proc"]}'
    return tender | conditions(notice)


def main():
    # A day's grace, because it may still be the closing day further west.
    cutoff = (datetime.now(timezone.utc) - timedelta(days=1)).date().isoformat()
    body = {
        "query": "notice-type IN (cn-standard cn-social) AND contract-nature=supplies "
                 f"AND deadline-receipt-tender-date-lot>={cutoff.replace('-', '')} SORT BY publication-number DESC",
        "fields": FIELDS, "limit": 250, "scope": "ACTIVE", "paginationMode": "ITERATION",
    }
    notices, total = [], None
    while True:
        page = search(body)
        total = total or page["totalNoticeCount"]
        notices += page["notices"]
        if not page["notices"] or not page.get("iterationNextToken"):
            break
        body["iterationNextToken"] = page["iterationNextToken"]
    if not notices or len(notices) < total * 0.95:
        sys.exit(f"Got {len(notices)} of {total} notices; keeping the old tenders-eu.json")

    latest, failed = {}, 0
    for n in notices:
        if n.get("contract-nature-main-proc") != "supplies":
            continue
        number, year = n["publication-number"].split("-")
        key, rank = n.get("procedure-identifier") or n["publication-number"], (int(year), int(number))
        if key not in latest or rank > latest[key][0]:  # a correction replaces the earlier notice
            latest[key] = (rank, n)
    tenders = []
    for rank, n in sorted(latest.values(), key=lambda x: x[0]):
        try:
            tender = parse(n, cutoff)
        except (KeyError, IndexError, ValueError, TypeError) as e:
            failed += 1
            print(f"skipped {n['publication-number']}: {e!r}", file=sys.stderr)
            continue
        if tender:
            tenders.append(tender)
    if failed > len(latest) / 10:
        sys.exit(f"{failed} of {len(latest)} notices could not be read; keeping the old tenders-eu.json")
    updated = datetime.now(timezone.utc).isoformat(timespec="seconds")
    # One tender per line, in publication order, keeps the daily git changes small.
    rows = ",\n".join(json.dumps(t, ensure_ascii=False, separators=(",", ":")) for t in tenders)
    OUT.write_text(f'{{"updated":"{updated}","tenders":[\n{rows}\n]}}\n', "utf-8")
    print(f"{len(notices)} notices, {failed} skipped, {len(tenders)} open EU goods tenders saved")


if __name__ == "__main__":
    main()
