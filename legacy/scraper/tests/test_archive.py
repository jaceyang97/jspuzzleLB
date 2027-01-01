"""Verify the shipped archive against the offline ranking rules and solver lists."""
import json
import unittest
from datetime import datetime
from pathlib import Path

from scraper.jane.aggregator import build_stats


DATA = Path(__file__).resolve().parents[3] / 'public' / 'data'


class ArchiveTests(unittest.TestCase):
    def test_published_snapshot(self):
        puzzles = json.loads((DATA / 'data.json').read_text(encoding='utf-8'))
        snapshot = json.loads((DATA / 'stats.json').read_text(encoding='utf-8'))
        computed = build_stats(puzzles)
        for solver in computed['topSolvers']:
            solver.pop('rankChange')
        for key in ('totalPuzzles', 'uniqueSolvers', 'solverDistribution', 'solversGrowth',
                    'topSolvers', 'longestStreaks', 'risingStars', 'risingStarsRule', 'risingStarsAsOf'):
            self.assertEqual(snapshot[key], computed[key], key)

        by_month = {}
        for puzzle in puzzles:
            month = datetime.strptime(puzzle['date_text'], '%B %Y')
            by_month.setdefault(month, set()).update(puzzle['solvers'])
            self.assertTrue(puzzle['solution_url'].startswith('https://www.janestreet.com/puzzles/'))
        self.assertEqual(max(by_month), datetime(2026, 12, 1))
        self.assertEqual(len(by_month), snapshot['totalMonths'])

        seen = set()
        breakdown = []
        for month, solvers in sorted(by_month.items()):
            breakdown.append(dict(month=month.strftime('%b %Y'), newSolvers=len(solvers - seen),
                                  returningSolvers=len(solvers & seen)))
            seen.update(solvers)
        self.assertEqual(snapshot['monthlyBreakdown'], breakdown[-12:])
        self.assertEqual(len(snapshot['mostSolvedPuzzles']), len(puzzles))
        ordered = sorted(puzzles, key=lambda p: len(set(p['solvers'])), reverse=True)
        for row, puzzle in zip(snapshot['mostSolvedPuzzles'], ordered):
            month = datetime.strptime(puzzle['date_text'], '%B %Y')
            self.assertEqual(row, dict(id=f'{month.year}-{month.month}', name=puzzle['name'],
                                       solvers=len(set(puzzle['solvers'])), solution_url=puzzle['solution_url']))
