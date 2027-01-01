"""Перевірка підрахунку мети:  py.exe -m unittest"""
import unittest

import meta

KEZ, CHEN, NEW_HERO = 1, 2, 3
HEROES = [{"id": KEZ, "key": "kez", "name": "Kez", "img": "kez.png", "roles": []},
          {"id": CHEN, "key": "chen", "name": "Chen", "img": "chen.png", "roles": []}]
SAFE, MID, OFF = 1, 2, 3


def maps(patch, recent, count, since=100):
    return {"patch": patch, "recent": recent, "maps": count, "since": since, "drafts": count - 10}


def pick(hero, games, wins, lane=SAFE, core=True, patch="7.42", recent=True):
    return {"patch": patch, "recent": recent, "hero_id": hero, "lane": lane, "core": core, "games": games, "wins": wins}


def ban(hero, count, patch="7.42", recent=True):
    return {"patch": patch, "recent": recent, "hero_id": hero, "bans": count}


def build(groups, picks=(), bans=()):
    return meta.build({"maps": groups, "picks": list(picks), "bans": list(bans)}, HEROES)


def heroes(result, position):
    return [(h["key"], h["games"], h["wins"]) for h in result["positions"][position - 1]["heroes"]]


class Period(unittest.TestCase):
    def test_current_patch(self):
        result = build([maps("7.41", True, 300), maps("7.42", True, 250, since=500), maps("7.41", False, 900)],
                       [pick(KEZ, 50, 30), pick(KEZ, 99, 99, patch="7.41"), pick(KEZ, 99, 99, recent=False)])
        self.assertEqual((result["patch"], result["maps"], result["drafts"], result["since"]), ("7.42", 250, 240, 500))
        self.assertEqual(heroes(result, 1), [("kez", 50, 30)])

    def test_new_patch_has_few_maps(self):
        result = build([maps("7.41", True, 300), maps("7.42", True, 40)], [pick(KEZ, 5, 1), pick(KEZ, 60, 30, patch="7.41")])
        self.assertEqual((result["patch"], result["maps"]), (None, 340))
        self.assertEqual(heroes(result, 1), [("kez", 65, 31)])

    def test_few_tournaments(self):
        result = build([maps("7.42", True, 50), maps("7.42", False, 400)], [pick(KEZ, 5, 1), pick(KEZ, 60, 30, recent=False)])
        self.assertEqual((result["patch"], result["maps"]), ("7.42", 450))
        self.assertEqual(heroes(result, 1), [("kez", 65, 31)])

    def test_patch_order_is_numeric(self):
        self.assertEqual(build([maps("7.9", True, 300), maps("7.10", True, 300)])["patch"], "7.10")

    def test_patch_is_unknown(self):
        self.assertEqual(build([maps(None, True, 300)])["maps"], 300)

    def test_nothing_played(self):
        self.assertEqual(build(None)["maps"], 0)


class Heroes(unittest.TestCase):
    def test_positions(self):
        result = build([maps("7.42", True, 300)], [
            pick(KEZ, 1, 0, SAFE, True), pick(KEZ, 2, 0, MID, True), pick(KEZ, 3, 0, OFF, True), pick(KEZ, 4, 0, OFF, False),
            pick(KEZ, 5, 0, SAFE, False), pick(KEZ, 9, 0, MID, False), pick(KEZ, 9, 0, 4, True), pick(KEZ, 9, 0, None, None)])
        self.assertEqual([heroes(result, p) for p in range(1, 6)], [[("kez", p, 0)] for p in range(1, 6)])

    def test_popular_first(self):
        result = build([maps("7.42", True, 300)], [pick(KEZ, 20, 19), pick(CHEN, 30, 1)], [ban(KEZ, 5), ban(CHEN, 200)])
        self.assertEqual(heroes(result, 1), [("chen", 30, 1), ("kez", 20, 19)])
        self.assertEqual([(b["key"], b["bans"]) for b in result["bans"]], [("chen", 200), ("kez", 5)])

    def test_hero_missing_in_reference(self):
        result = build([maps("7.42", True, 300)], [pick(NEW_HERO, 50, 30)], [ban(NEW_HERO, 9)])
        self.assertEqual((heroes(result, 1), result["bans"]), ([], []))


if __name__ == "__main__":
    unittest.main()
