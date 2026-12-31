import importlib.util
import unittest
from datetime import datetime
from pathlib import Path
import tempfile

spec = importlib.util.spec_from_file_location("inventory_preview", Path(__file__).resolve().parents[1] / "scripts" / "inventory-preview.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
NOW = datetime(2001, 1, 1, 10, tzinfo=m.TZ)


def group(name, counts, total):
    return [name, None, *counts, total]


def fixture():
    return {
        "observedAt": "2001-01-01T02:00:00.000Z",
        "sourceModifiedAt": "2000-12-31T16:00:00.000Z",
        "grid": [
            ["Loại xe", None, *m.COLORS, "TỒN TẠI CH"],
            group("SAMPLE A", [2, 0] + [None]*10, 2),
            ["SAMPLE-SKU", None, 1],
            group("SAMPLE B", [None, 0] + [None]*10, 0),
            group("UNKNOWN SAMPLE", [None, 1] + [None]*10, 1),
            group("Tổng", [None]*12, 3),
            ["Notes"]
        ],
        "aliases": [{"model": "sample a", "slug": "example-a"}, {"model": "SAMPLE B", "slug": "example-b"}],
        "publishedSlugs": ["example-a", "example-b", "example-unknown"]
    }


class StockPreviewTest(unittest.TestCase):
    def test_valid_redacted_preview(self):
        snapshot, private = m.validate_candidate(fixture(), NOW)
        self.assertEqual(snapshot, {"observedAt":"2001-01-01T02:00:00.000Z",
            "sourceModifiedAt":"2000-12-31T16:00:00.000Z",
            "validUntil":"2001-01-01T14:00:00.000Z",
            "models":[{"slug":"example-a","availableColorGroups":["Đen"]}]})
        self.assertEqual(private["unmappedModelGroups"], ["UNKNOWN SAMPLE"])
        self.assertNotIn("total", str(snapshot))
        self.assertNotIn("quantity", str(snapshot))
    def test_stale_or_future_observation_and_modified(self):
        for field, invalid in [
            ("observedAt", "2000-12-31T14:59:59Z"), # old observation
            ("observedAt", "2001-01-01T03:00:01Z"), # future observation
            ("sourceModifiedAt", "2000-12-31T02:59:59Z"), # old file
            ("sourceModifiedAt", "2001-01-01T02:00:01Z"), # newer than observation
        ]:
            data = fixture(); data[field] = invalid
            with self.assertRaises(ValueError): m.validate_candidate(data, NOW)
        data=fixture(); data["sourceModifiedAt"]="2000-12-31T04:00:00Z"
        snap,_=m.validate_candidate(data,NOW)
        self.assertEqual(snap["validUntil"],"2001-01-01T04:00:00.000Z")
    def test_wrong_header_and_wide_row(self):
        for transform in (lambda d: d["grid"][0].__setitem__(1,"ignored") or d["grid"][0].__setitem__(2,"Đỏ"),
                          lambda d: d["grid"][1].append("extra")):
            data = fixture(); transform(data)
            with self.assertRaises(ValueError): m.validate_candidate(data, NOW)
    def test_invalid_quantities_or_totals(self):
        for count in [-1, 1.5, "2", True, None, float("inf")]:
            data = fixture(); data["grid"][1][2] = count
            with self.assertRaises(ValueError): m.validate_candidate(data, NOW)
        data=fixture(); data["grid"][-2][-1]=4
        with self.assertRaises(ValueError): m.validate_candidate(data, NOW)
    def test_duplicate_or_nonpublic_mapping_rejected(self):
        for extra in ({"model":"sample a", "slug":"example-unknown"},
                      {"model":"other", "slug":"example-a"},
                      {"model":"other", "slug":"not-public"}):
            data=fixture(); data["aliases"].append(extra)
            with self.assertRaises(ValueError): m.validate_candidate(data, NOW)
    def test_no_fuzzy_match_and_blank_zero_not_inferred(self):
        data=fixture(); data["aliases"][0]["model"]="SAMPLE A LTD"
        snap,diag=m.validate_candidate(data,NOW)
        self.assertEqual(snap["models"], [])
        self.assertIn("SAMPLE A",diag["unmappedModelGroups"])
    def test_missing_total_and_after_total_aggregate(self):
        data=fixture(); del data["grid"][-2]
        with self.assertRaises(ValueError): m.validate_candidate(data,NOW)
        data=fixture(); data["grid"].append(group("ANOTHER", [0]*12,0))
        with self.assertRaises(ValueError): m.validate_candidate(data,NOW)
    def test_duplicate_groups(self):
        data=fixture(); data["grid"].insert(2, group("sample  a", [0]*12,0))
        with self.assertRaises(ValueError): m.validate_candidate(data,NOW)
    def test_file_private_no_overwrite(self):
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/"snapshot.json"
            snap,_=m.validate_candidate(fixture(),NOW)
            m.write_new(path,snap)
            self.assertEqual(path.stat().st_mode & 0o777,0o600)
            self.assertNotIn("SAMPLE-SKU",path.read_text())
            with self.assertRaises(FileExistsError): m.write_new(path,snap)

if __name__ == "__main__":
    unittest.main()
