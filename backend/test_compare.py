"""Перевірка підрахунків для порівняння гравців:  py.exe -m unittest"""
import unittest

import compare

KEZ, TINY, SLARK = 1, 2, 3
RADIANT, DIRE = True, False


def row(map_id, hero=KEZ, radiant=RADIANT, radiant_win=True, kills=5, deaths=2, gold=600, fights=0.5):
    """Карта так, як її віддає OpenDota: після чотирьох перших полів ідуть показники в порядку compare.VALUES."""
    values = {name: 1 for name in compare.VALUES} | {"kills": kills, "deaths": deaths, "gold": gold, "fights": fights}
    return [map_id, hero, radiant, radiant_win, *values.values()]


def player(*maps):
    return {"maps": [list(m) for m in maps], "averages": {}}


def rated(maps=100, **averages):
    """Гравець, про якого відомі лише кількість карт і середні показники."""
    return {"maps": [[i, KEZ, RADIANT, True] for i in range(maps)],
            "averages": {name: 1 for name in compare.VALUES} | averages}


class Build(unittest.TestCase):
    def test_only_maps_from_our_database(self):
        rows = [{"account_id": 7, "maps": [row(3, kills=9), row(2, kills=6), row(1, kills=90)]}]
        found = compare.build(rows, known={2, 3})["7"]
        self.assertEqual([m[0] for m in found["maps"]], [3, 2])
        self.assertEqual(found["averages"]["kills"], 7.5)

    def test_who_won(self):
        rows = [{"account_id": 7, "maps": [row(4, radiant=RADIANT, radiant_win=True), row(3, radiant=DIRE, radiant_win=True),
                                           row(2, radiant=RADIANT, radiant_win=False), row(1, radiant=DIRE, radiant_win=False)]}]
        self.assertEqual([won for *_, won in compare.build(rows, {1, 2, 3, 4})["7"]["maps"]], [True, False, False, True])

    def test_missing_values_do_not_spoil_average(self):
        rows = [{"account_id": 7, "maps": [row(2, fights=None), row(1, fights=0.6)]},
                {"account_id": 8, "maps": [row(2, fights=None)]}, {"account_id": 9, "maps": [row(5)]}]
        found = compare.build(rows, {1, 2})
        self.assertEqual(found["7"]["averages"]["fights"], 0.6)
        self.assertIsNone(found["8"]["averages"]["fights"])
        self.assertNotIn("9", found)        # жодної карти з нашої бази


class Meetings(unittest.TestCase):
    def test_against_and_together(self):
        first = player((4, KEZ, RADIANT, True), (3, TINY, DIRE, False), (2, KEZ, DIRE, True), (1, KEZ, DIRE, True))
        second = player((4, SLARK, DIRE, False), (3, KEZ, DIRE, False), (2, TINY, RADIANT, False), (9, KEZ, DIRE, True))
        against, together = compare.meetings(first, second)
        self.assertEqual(against, [{"map_id": 4, "a": KEZ, "b": SLARK, "won": True}, {"map_id": 2, "a": KEZ, "b": TINY, "won": True}])
        self.assertEqual([m["map_id"] for m in together], [3])

    def test_both_sides_agree(self):
        first = player((2, KEZ, RADIANT, True), (1, KEZ, RADIANT, False))
        second = player((2, TINY, DIRE, False), (1, TINY, DIRE, True))
        ours, theirs = compare.meetings(first, second)[0], compare.meetings(second, first)[0]
        self.assertEqual([m["won"] for m in ours], [not m["won"] for m in theirs])


class Places(unittest.TestCase):
    def test_more_is_better(self):
        found = compare.places(rated(gold=700), [rated(gold=800), rated(gold=600), rated(gold=500), rated(gold=400)])["gold"]
        self.assertEqual(found, {"value": 700, "place": 2, "of": 5, "ahead": 75})

    def test_fewer_deaths_are_better(self):
        found = compare.places(rated(deaths=3), [rated(deaths=4), rated(deaths=5)])["deaths"]
        self.assertEqual((found["place"], found["ahead"]), (1, 100))

    def test_players_with_few_maps_do_not_count(self):
        newcomer = rated(maps=compare.MIN_MAPS - 1, gold=999)
        self.assertEqual(compare.places(rated(gold=700), [newcomer, rated(gold=600)])["gold"]["place"], 1)
        self.assertEqual(compare.places(newcomer, [rated(gold=600)])["gold"]["of"], 2)     # але своє місце він бачить

    def test_nothing_to_compare(self):
        self.assertEqual(compare.places(rated(), [])["gold"]["ahead"], 100)
        unknown = compare.places(rated(wards=None), [rated(wards=5)])["wards"]
        self.assertEqual((unknown["value"], unknown["place"], unknown["ahead"]), (None, None, 0))


class CommonHeroes(unittest.TestCase):
    def test_order(self):
        first = player(*[(i, KEZ, RADIANT, i % 2 == 0) for i in range(6)], *[(i, TINY, RADIANT, True) for i in range(10, 13)])
        second = player((20, KEZ, RADIANT, True), *[(i, TINY, DIRE, False) for i in range(21, 25)], (30, SLARK, DIRE, True))
        self.assertEqual(compare.common_heroes(first, second), [
            {"hero": TINY, "a": {"games": 3, "wins": 3}, "b": {"games": 4, "wins": 0}},
            {"hero": KEZ, "a": {"games": 6, "wins": 3}, "b": {"games": 1, "wins": 1}}])


if __name__ == "__main__":
    unittest.main()
