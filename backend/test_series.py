"""Перевірка збирання розбитих серій:  py.exe -m unittest"""
import unittest

from sync_opendota import split_series

HOUR = 3600
SPIRIT, LIQUID = 1, 2


def played(*series):
    """(ключ серії, формат, година початку, переможці карт) -> аргументи split_series. Карта триває 40 хвилин."""
    matches, maps = [], {}
    for number, (key, best_of, start, winners) in enumerate(series, 1):
        matches.append({"id": number, "series_key": key, "best_of": best_of})
        maps[number] = [{"map_id": number * 10 + i, "started_at": int((start + i) * HOUR), "duration": 2400, "winner": w}
                        for i, w in enumerate(winners)]
    return matches, maps


class SplitSeries(unittest.TestCase):
    def joined(self, *series):
        return [(s["ids"], s["best_of"], s["series_key"]) for s in split_series(*played(*series))]

    def test_different_ids_of_one_series(self):
        self.assertEqual(self.joined((501, 5, 12, [SPIRIT]), (502, 5, 13, [LIQUID, SPIRIT, SPIRIT])), [([1, 2], 5, 502)])

    def test_map_without_series_id(self):
        # Від'ємний ключ: series_id немає, тому формат беремо в сусідньої частини
        self.assertEqual(self.joined((501, 3, 12, [SPIRIT]), (-77, 1, 13, [SPIRIT])), [([1, 2], 3, 501)])

    def test_three_parts(self):
        self.assertEqual(self.joined((501, 3, 12, [SPIRIT]), (502, 3, 13, [LIQUID]), (503, 3, 14, [SPIRIT])),
                         [([1, 2, 3], 3, 503)])

    def test_finished_series_stay_separate(self):
        self.assertEqual(self.joined((501, 1, 12, [SPIRIT]), (502, 1, 13, [LIQUID])), [])
        self.assertEqual(self.joined((501, 3, 12, [SPIRIT, SPIRIT]), (502, 3, 14, [LIQUID, LIQUID])), [])

    def test_impossible_score(self):
        # 2:0 у Bo3 це кінець серії, третьої карти після неї не буває
        self.assertEqual(self.joined((501, 3, 12, [SPIRIT, SPIRIT]), (502, 3, 14, [LIQUID])), [])

    def test_long_pause(self):
        self.assertEqual(self.joined((501, 3, 12, [SPIRIT]), (502, 3, 20, [SPIRIT])), [])

    def test_unknown_format(self):
        self.assertEqual(self.joined((-77, 1, 12, [SPIRIT]), (-78, 1, 13, [SPIRIT])), [])


if __name__ == "__main__":
    unittest.main()
