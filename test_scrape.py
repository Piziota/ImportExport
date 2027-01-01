import unittest

from scrape import categorise, parse_detail, parse_list
from scrape_tenders import deadline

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

    def test_tender_deadline_is_indian_time(self):
        notice = {"submission_deadline_date": "2027-01-08T00:00:00Z", "submission_deadline_time": "14:00"}
        self.assertEqual(deadline(notice).isoformat(), "2027-01-08T14:00:00+05:30")
        notice["submission_deadline_time"] = "00:00"
        self.assertEqual(deadline(notice).isoformat(), "2027-01-08T23:59:00+05:30")


if __name__ == "__main__":
    unittest.main()
