#!/usr/bin/env python3
"""Fetch open World Bank-funded tenders in India into site/tenders.json.

Uses the World Bank's public procurement notices API. Standard library only.
Contact names, emails and phone numbers are deliberately not stored.
"""
import json
import sys
from datetime import datetime, time, timedelta, timezone
from pathlib import Path

from scrape import fetch, text

API = (
    "https://search.worldbank.org/api/v2/procnotices?format=json&rows=100&os={}"
    "&project_ctry_name_exact=India&srt=submission_deadline_date&order=desc"
)
NOTICE = "https://projects.worldbank.org/en/projects-operations/procurement-detail/{}"
OUT = Path(__file__).parent / "site" / "tenders.json"
IST = timezone(timedelta(hours=5, minutes=30))
TYPES = {"CW": "Civil works", "GO": "Goods", "NC": "Non-consulting services", "CS": "Consulting services"}


def deadline(notice):
    """Closing time in IST. 00:00 means no time was given, so use the end of the day."""
    day = datetime.strptime(notice["submission_deadline_date"][:10], "%Y-%m-%d").date()
    clock = notice.get("submission_deadline_time") or "00:00"
    at = time(23, 59) if clock == "00:00" else time.fromisoformat(clock)
    return datetime.combine(day, at, IST)


def parse(notice):
    return {
        "id": notice["id"],
        "title": text(notice["bid_description"]),
        "organisation": text(notice.get("contact_organization") or ""),
        "type": TYPES.get(notice.get("procurement_group"), "Other"),
        "notice": notice["notice_type"],
        "method": notice.get("procurement_method_name") or "",
        "reference": notice.get("bid_reference_no") or "",
        "project": text(notice.get("project_name") or ""),
        "published": datetime.strptime(notice["noticedate"], "%d-%b-%Y").date().isoformat(),
        "closes": deadline(notice).isoformat(),
        "timeGiven": (notice.get("submission_deadline_time") or "00:00") != "00:00",
        "url": NOTICE.format(notice["id"]),
    }


def main():
    now = datetime.now(IST)
    found, offset = {}, 0
    while True:  # newest deadline first, so stop at the first one that has passed
        batch = json.loads(fetch(API.format(offset)))["procnotices"]
        if not batch and not offset:
            sys.exit("The World Bank API returned nothing; keeping the old tenders.json")
        current = [n for n in batch if n.get("submission_deadline_date") and deadline(n) > now]
        for n in current:
            if n.get("notice_status") == "Published" and n.get("project_ctry_name") == "India":
                found[n["id"]] = parse(n)
        if len(current) < 100:
            break
        offset += 100
    tenders = sorted(found.values(), key=lambda t: t["closes"])
    updated = datetime.now(timezone.utc).isoformat(timespec="seconds")
    OUT.write_text(json.dumps({"updated": updated, "tenders": tenders}, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"{len(tenders)} open tenders saved")


if __name__ == "__main__":
    main()
