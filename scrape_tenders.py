#!/usr/bin/env python3
"""Fetch open World Bank-funded tenders in every country into site/tenders.json.

Uses the World Bank's public procurement notices API. Standard library only.
Contact names, emails and phone numbers are deliberately not stored.
"""
import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

from scrape import fetch, text

API = (
    "https://search.worldbank.org/api/v2/procnotices?format=json&rows=100&os={}"
    "&srt=submission_deadline_date&order=desc"
)
NOTICE = "https://projects.worldbank.org/en/projects-operations/procurement-detail/{}"
OUT = Path(__file__).parent / "site" / "tenders.json"
TYPES = {"CW": "Civil works", "GO": "Goods, type not stated", "NC": "Non-consulting services", "CS": "Consulting services"}


def parse(notice):
    return {
        "id": notice["id"],
        "title": text(notice["bid_description"]),
        "country": (notice.get("project_ctry_name") or "Not stated").replace("Turkiye", "Türkiye"),
        "organisation": text(notice.get("contact_organization") or ""),
        "category": TYPES.get(notice.get("procurement_group"), "Other"),
        "language": (notice.get("notice_lang_name") or "Not stated").split(";")[0],
        "notice": notice["notice_type"],
        "method": notice.get("procurement_method_name") or "",
        "reference": notice.get("bid_reference_no") or "",
        "project": text(notice.get("project_name") or ""),
        "published": datetime.strptime(notice["noticedate"], "%d-%b-%Y").date().isoformat(),
        # Local time at the buyer; the API gives no time zone. 00:00 means no time was given.
        "closes": notice["submission_deadline_date"][:10],
        "time": (notice.get("submission_deadline_time") or "").replace("00:00", ""),
        "url": NOTICE.format(notice["id"]),
    }


def main():
    # A day's grace, because it may still be the closing day further west.
    cutoff = (datetime.now(timezone.utc) - timedelta(days=1)).date().isoformat()
    found, offset = {}, 0
    while True:  # latest deadline first, so stop at the first page that has passed ones
        batch = json.loads(fetch(API.format(offset)))["procnotices"]
        if not batch and not offset:
            sys.exit("The World Bank API returned nothing; keeping the old tenders.json")
        current = [n for n in batch if (n.get("submission_deadline_date") or "") >= cutoff]
        found.update((n["id"], parse(n)) for n in current if n.get("notice_status") == "Published")
        if len(current) < 100:
            break
        offset += 100
    tenders = sorted(found.values(), key=lambda t: (t["closes"], t["id"]))
    updated = datetime.now(timezone.utc).isoformat(timespec="seconds")
    OUT.write_text(json.dumps({"updated": updated, "tenders": tenders}, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"{len(tenders)} open tenders saved")


if __name__ == "__main__":
    main()
