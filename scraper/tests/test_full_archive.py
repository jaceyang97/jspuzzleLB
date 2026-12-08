import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scraper.jane.models import Puzzle
from scraper.jane.pipeline import scrape_all


class FullArchiveTests(unittest.TestCase):
    def refresh(self, rows, puzzle_id):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "archive.json"
            with (
                patch("scraper.jane.pipeline.build_session"),
                patch("scraper.jane.pipeline.scrape_page", return_value=rows),
                patch(
                    "scraper.jane.pipeline.scrape_current_puzzle",
                    return_value=(puzzle_id, ["Ada", "Élodie"]),
                ),
            ):
                puzzles = scrape_all("https://example.com/", 1, str(output))
            data = json.loads(output.read_text(encoding="utf-8"))
        self.assertEqual(data, [row.to_dict() for row in puzzles])
        return data

    def test_updates_the_pending_row_for_the_feed_month(self):
        first_seen = "2026-11-01T00:42:00+00:00"
        old = Puzzle("October 2026", "Earlier month", "")
        current = Puzzle("November 2026", "Published title", "", ["Ada"], {"Ada": first_seen})

        result = self.refresh([old, current], "2026-11-12-changed-slug")

        self.assertEqual(result[0], old.to_dict())
        self.assertEqual(result[1]["name"], "Published title")
        self.assertEqual(result[1]["solvers"], ["Ada", "Élodie"])
        self.assertEqual(result[1]["solver_timestamps"]["Ada"], first_seen)
        self.assertIn("Élodie", result[1]["solver_timestamps"])

    def test_leaves_archive_intact_without_matching_pending_month(self):
        rows = [
            Puzzle("October 2026", "Earlier month", ""),
            Puzzle("November 2026", "Published solution", "https://example.com/solution", ["Grace"]),
        ]
        for puzzle_id in ("2026-11-01-published", "2026-12-01-ahead", "unparseable"):
            with self.subTest(puzzle_id=puzzle_id):
                self.assertEqual(self.refresh(rows, puzzle_id), [row.to_dict() for row in rows])
