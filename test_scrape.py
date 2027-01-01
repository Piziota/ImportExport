import json
import unittest
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

from scrape import categorise, parse_detail, parse_list
from scrape_ted import conditions, parse as parse_ted
from scrape_tenders import parse

CARD = """<article
  class="ecl-card"
><li class="ecl-content-block__primary-meta-item">{}</li>
<li class="ecl-content-block__primary-meta-item">{}</li>
<a href="/partnering-opportunities/{}"><span>Title</span></a></article>"""

DETAIL = """<h1 class="x"><span>Buyer &amp; importer</span></h1>
<dt class="t">POD Reference</dt><dd class="d"> BRDE1 </dd>
<dt class="t">Term of Validity</dt><dd class="d"> 21 December 2026 - 21 December 2027 </dd>
<dt class="t">Company&#039;s Country</dt><dd class="d"><ul><li>Germany</li></ul></dd>
<dt class="t">Targeted Countries</dt><dd class="d"><ul><li>India</li><li>France</li></ul></dd>
<h3>Short Summary</h3><p>Wants <b>resin</b>.</p><h3>Full Description</h3>"""


class ParseTest(unittest.TestCase):
    def test_list_keeps_only_business_requests(self):
        page = CARD.format("Business request", "BRDE1", "a") + CARD.format("Business Offer", "BODE2", "b")
        self.assertEqual(parse_list(page), [("BRDE1", "https://een.ec.europa.eu/partnering-opportunities/a")])

    def test_detail(self):
        lead = parse_detail(DETAIL, "u")
        self.assertEqual(lead["title"], "Buyer & importer")
        self.assertEqual(lead["summary"], "Wants resin .")
        self.assertEqual(lead["country"], "Germany")
        self.assertEqual(lead["targets"], ["India", "France"])
        self.assertEqual((lead["published"], lead["expires"]), ("2026-12-21", "2027-12-21"))

    def test_categories_use_longest_prefix(self):
        self.assertEqual(
            categorise(["09004003 - Textiles", "09004001 - Business products", "07003002 - Health food"]),
            ["Clothing & textiles", "Food & drink", "Other manufacturing"],
        )
        self.assertEqual(categorise([]), ["Other"])

    def test_tender(self):
        notice = {
            "id": "OP1", "bid_description": "Supply of  pumps", "notice_type": "Invitation for Bids",
            "procurement_group": "GO", "noticedate": "16-Dec-2026", "notice_lang_name": "Spanish; Castilian",
            "submission_deadline_date": "2027-01-08T00:00:00Z", "submission_deadline_time": "14:00",
            "project_ctry_name": "Peru", "contact_email": "someone@example.com",
        }
        tender = parse(notice)
        self.assertEqual((tender["closes"], tender["time"]), ("2027-01-08", "14:00"))
        self.assertEqual((tender["category"], tender["country"], tender["language"]), ("Goods, type not stated", "Peru", "Spanish"))
        self.assertNotIn("someone@example.com", tender.values())
        notice.update(submission_deadline_time="00:00", project_ctry_name=None)
        self.assertEqual((parse(notice)["time"], parse(notice)["country"]), ("", "Not stated"))

    def test_ted_tender(self):
        notice = {
            "publication-number": "7-2026", "notice-title": {"eng": "Poland – Heat pumps – Zakup &amp; montaż – II"},
            "buyer-name": {"pol": ["Gmina"]}, "main-classification-proc": ["42533000"], "official-language": ["POL"],
            "publication-date": "2026-12-31+01:00", "estimated-value-proc": "7500000", "estimated-value-cur-proc": "PLN",
            "deadline-receipt-tender-date-lot": ["2026-12-01+01:00", "2027-02-01+01:00", "2027-01-09+01:00"],
            "deadline-receipt-tender-time-lot": ["09:00:00+01:00", "10:00:00+01:00", "11:30:00+01:00"],
        }
        tender = parse_ted(notice, "2027-01-01")
        self.assertEqual((tender["country"], tender["title"]), ("Poland", "Heat pumps – Zakup & montaż – II"))
        self.assertEqual((tender["closes"], tender["time"]), ("2027-01-09", "11:30"))
        self.assertEqual((tender["category"], tender["value"]), ("Machinery & industrial", "7,500,000 PLN"))
        self.assertIsNone(parse_ted(notice, "2027-03-01"))
        self.assertEqual(tender["cpv"], "42533000")
        self.assertFalse({"deposit", "esign", "bidIn", "proof", "reserved", "docs"} & set(tender))  # not stated

    def test_ted_conditions(self):
        found = conditions({
            "main-classification-proc": ["33140000"], "guarantee-required-lot": ["true", "false", "true"],
            "electronic-signature-lot": ["true", "true"], "submission-language": ["POL", "ENG", "POL", "XXX"],
            "selection-criterion-lot": ["slc-stand-ins", "other"], "reserved-procurement-lot": ["none", "res-ws"],
            "document-url-lot": ["javascript:alert(1)", "https://buyer.example/docs"],
        })
        self.assertEqual(found, {
            "cpv": "33140000", "deposit": "some", "esign": "yes", "bidIn": ["English", "Polish", "XXX"],
            "proof": ["slc-stand-ins"], "reserved": True, "docs": "https://buyer.example/docs",
        })

    def test_rules_are_complete(self):
        rules = json.loads((Path(__file__).parent / "site" / "compliance.json").read_text("utf-8"))["rules"]
        self.assertEqual(len({r["id"] for r in rules}), len(rules))
        official = ("europa.eu", "dgft.gov.in", "gst.gov.in", "worldbank.org", "gov.uk", "ecfr.gov", "fda.gov", "gso.org.sa", "sfda.gov.sa", "u.ae", "moiat.gov.ae")
        for r in rules:
            with self.subTest(r["id"]):
                self.assertTrue(all(r[k] for k in ("name", "about", "issuer", "source", "when")))
                self.assertIn(r["group"], ("bid", "product", "export"))
                self.assertIn(r["level"], ("usually", "depends", "notice"))
                host = "." + urlparse(r["url"]).hostname
                self.assertTrue(any(host.endswith("." + o) for o in official), host)
                self.assertIn(r["when"].get("where"), (None, "EU", "EEA", "UK", "US", "UAE", "SA", "GULF"))
                self.assertEqual(r["group"] == "product", bool(r["when"].get("types")))
                date.fromisoformat(r["checked"])

    def test_customs_codes(self):
        headings = json.loads((Path(__file__).parent / "site" / "hs.json").read_text("utf-8"))["headings"]
        self.assertGreater(sum(len(subs) for _, subs in headings.values()), 5500)
        self.assertEqual(headings["0910"][1]["30"], "Turmeric (curcuma)")
        for head, (name, subs) in headings.items():
            self.assertRegex(head, r"^\d{4}$")
            self.assertTrue(name and subs)
            self.assertTrue(all(len(end) == 2 and end.isdigit() for end in subs))


if __name__ == "__main__":
    unittest.main()
