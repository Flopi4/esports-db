const fullMatchesData = {
    // === КОМАНДИ ===
    "Team Falcons": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "2:1", date: "10.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Gaimin Gladiators", result: "2:0", date: "08.05.2026" },
        { tournament: "Elite League", opponent: "Team Liquid", result: "2:0", date: "28.04.2026" },
        { tournament: "Elite League", opponent: "Xtreme Gaming", result: "1:2", date: "25.04.2026" },
        { tournament: "ESL One Birmingham", opponent: "BetBoom Team", result: "3:0", date: "15.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:0", date: "15.02.2026" }
    ],
    "Team Spirit": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "10.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "2:0", date: "09.05.2026" },
        { tournament: "Elite League", opponent: "Gaimin Gladiators", result: "0:2", date: "25.04.2026" },
        { tournament: "Elite League", opponent: "Tundra Esports", result: "1:1", date: "20.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:1", date: "20.02.2026" }
    ],
    "NAVI": [
        { tournament: "PGL Wallachia", opponent: "Virtus.pro", result: "2:0", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:1", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Tundra Esports", result: "1:2", date: "02.05.2026" },
        { tournament: "Elite League", opponent: "OG", result: "2:0", date: "29.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Team Falcons", result: "0:2", date: "20.04.2026" },
        { tournament: "Кваліфікація TI", opponent: "GamerLegion", result: "2:1", date: "05.04.2026" }
    ],
    "Team Liquid": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "0:2", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Gaimin Gladiators", result: "2:1", date: "09.05.2026" },
        { tournament: "Elite League", opponent: "Team Falcons", result: "0:2", date: "28.04.2026" },
        { tournament: "Elite League", opponent: "Xtreme Gaming", result: "2:0", date: "24.04.2026" },
        { tournament: "ESL One Birmingham", opponent: "Tundra Esports", result: "2:1", date: "18.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Spirit", result: "1:3", date: "20.02.2026" },
        { tournament: "BetBoom Dacha", opponent: "BetBoom Team", result: "2:0", date: "15.02.2026" }
    ],
    "Gaimin Gladiators": [
        { tournament: "PGL Wallachia", opponent: "Tundra Esports", result: "0:2", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Team Liquid", result: "1:2", date: "09.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "0:2", date: "08.05.2026" },
        { tournament: "Elite League", opponent: "Team Spirit", result: "2:0", date: "25.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Team Falcons", result: "2:1", date: "05.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Xtreme Gaming", result: "2:0", date: "18.02.2026" }
    ],
    "Tundra Esports": [
        { tournament: "PGL Wallachia", opponent: "Gaimin Gladiators", result: "2:0", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Team Liquid", result: "1:2", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "NAVI", result: "2:1", date: "02.05.2026" },
        { tournament: "Elite League", opponent: "Team Spirit", result: "1:1", date: "20.04.2026" },
        { tournament: "ESL One Birmingham", opponent: "Team Liquid", result: "1:2", date: "18.04.2026" },
        { tournament: "DreamLeague S23", opponent: "BetBoom Team", result: "2:0", date: "10.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Xtreme Gaming", result: "0:2", date: "05.04.2026" },
        { tournament: "Кваліфікація TI", opponent: "OG", result: "2:0", date: "25.03.2026" }
    ],
    "BetBoom Team": [
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "2:1", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "NAVI", result: "1:2", date: "09.05.2026" },
        { tournament: "ESL One Birmingham", opponent: "Team Falcons", result: "0:3", date: "15.04.2026" },
        { tournament: "ESL One Birmingham", opponent: "Tundra Esports", result: "0:2", date: "10.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Gaimin Gladiators", result: "1:2", date: "02.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "0:2", date: "15.02.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Spirit", result: "2:0", date: "10.02.2026" }
    ],
    "Xtreme Gaming": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "0:2", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "BetBoom Team", result: "1:2", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Team Falcons", result: "2:1", date: "25.04.2026" },
        { tournament: "Elite League", opponent: "Team Liquid", result: "0:2", date: "24.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Tundra Esports", result: "2:0", date: "05.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Gaimin Gladiators", result: "0:2", date: "18.02.2026" },
        { tournament: "BetBoom Dacha", opponent: "Azure Ray", result: "2:1", date: "12.02.2026" }
    ],
    "Aurora Gaming": [
        { tournament: "PGL Wallachia", opponent: "BetBoom Team", result: "2:1", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:0", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Team Liquid", result: "1:2", date: "30.04.2026" },
        { tournament: "Elite League", opponent: "Heroic", result: "2:0", date: "26.04.2026" },
        { tournament: "DreamLeague S23", opponent: "NAVI", result: "2:0", date: "15.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Spirit", result: "0:2", date: "14.02.2026" }
    ],
    "OG": [
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:0", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "09.05.2026" },
        { tournament: "Elite League", opponent: "NAVI", result: "0:2", date: "29.04.2026" },
        { tournament: "Elite League", opponent: "Tundra Esports", result: "1:2", date: "25.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Gaimin Gladiators", result: "2:1", date: "12.04.2026" },
        { tournament: "Кваліфікація TI", opponent: "Tundra Esports", result: "0:2", date: "25.03.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "1:2", date: "12.02.2026" }
    ],
    "Nigma Galaxy": [
        { tournament: "PGL Wallachia", opponent: "BetBoom Team", result: "0:2", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "1:2", date: "09.05.2026" },
        { tournament: "Elite League", opponent: "Team Liquid", result: "0:2", date: "26.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Aurora Gaming", result: "2:1", date: "14.04.2026" },
        { tournament: "DreamLeague S23", opponent: "OG", result: "2:0", date: "12.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Falcons", result: "0:2", date: "18.02.2026" },
        { tournament: "BetBoom Dacha", opponent: "Virtus.pro", result: "2:1", date: "15.02.2026" }
    ],
    "PARIVISION": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "0:2", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:1", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "BetBoom Team", result: "1:2", date: "01.05.2026" },
        { tournament: "Elite League", opponent: "Tundra Esports", result: "2:0", date: "28.04.2026" },
        { tournament: "DreamLeague S23", opponent: "NAVI", result: "1:2", date: "16.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Azure Ray", result: "2:0", date: "14.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Falcons", result: "0:2", date: "15.02.2026" }
    ],
    "Virtus.pro": [
        { tournament: "PGL Wallachia", opponent: "NAVI", result: "0:2", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:0", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Team Spirit", result: "1:2", date: "28.04.2026" },
        { tournament: "Elite League", opponent: "BetBoom Team", result: "0:2", date: "24.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Gaimin Gladiators", result: "1:2", date: "15.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Nigma Galaxy", result: "1:2", date: "15.02.2026" },
        { tournament: "BetBoom Dacha", opponent: "Aurora Gaming", result: "2:0", date: "11.02.2026" }
    ],
    "Team Waska": [
        { tournament: "PGL Wallachia", opponent: "Team Liquid", result: "1:2", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "NAVI", result: "2:0", date: "09.05.2026" },
        { tournament: "Elite League", opponent: "Heroic", result: "2:1", date: "28.04.2026" },
        { tournament: "Elite League", opponent: "Gaimin Gladiators", result: "0:2", date: "24.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Xtreme Gaming", result: "1:2", date: "12.04.2026" },
        { tournament: "ESL One Birmingham", opponent: "Tundra Esports", result: "0:2", date: "10.04.2026" }
    ],
    "MOUZ": [
        { tournament: "PGL Wallachia", opponent: "OG", result: "0:2", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "NAVI", result: "1:2", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "BetBoom Team", result: "2:1", date: "02.05.2026" },
        { tournament: "Elite League", opponent: "Virtus.pro", result: "0:2", date: "28.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Tundra Esports", result: "1:2", date: "15.04.2026" },
        { tournament: "Кваліфікація TI", opponent: "Nigma Galaxy", result: "2:0", date: "30.03.2026" }
    ],
    "Heroic": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "1:2", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "2:0", date: "09.05.2026" },
        { tournament: "Elite League", opponent: "Team Waska", result: "1:2", date: "28.04.2026" },
        { tournament: "Elite League", opponent: "Aurora Gaming", result: "0:2", date: "26.04.2026" },
        { tournament: "ESL One Birmingham", opponent: "Gaimin Gladiators", result: "2:1", date: "20.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Team Falcons", result: "0:2", date: "10.04.2026" }
    ],
    "GamerLegion": [
        { tournament: "PGL Wallachia", opponent: "Team Liquid", result: "0:2", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:1", date: "09.05.2026" },
        { tournament: "Elite League", opponent: "OG", result: "1:2", date: "28.04.2026" },
        { tournament: "Elite League", opponent: "Nigma Galaxy", result: "2:0", date: "25.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Gaimin Gladiators", result: "0:2", date: "14.04.2026" },
        { tournament: "Кваліфікація TI", opponent: "NAVI", result: "1:2", date: "05.04.2026" }
    ],
    "Execration": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "0:2", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "1:2", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Aurora Gaming", result: "2:1", date: "29.04.2026" },
        { tournament: "Elite League", opponent: "Team Spirit", result: "0:2", date: "25.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Tundra Esports", result: "1:2", date: "14.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Azure Ray", result: "2:0", date: "12.02.2026" }
    ],
    "Vici Gaming": [
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "1:2", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "0:2", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Azure Ray", result: "2:0", date: "27.04.2026" },
        { tournament: "Elite League", opponent: "LGD Gaming", result: "2:1", date: "24.04.2026" },
        { tournament: "DreamLeague S23", opponent: "BetBoom Team", result: "1:2", date: "15.04.2026" },
        { tournament: "Кваліфікація TI", opponent: "Azure Ray", result: "2:1", date: "28.03.2026" }
    ],
    "Yakult Brothers": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Nigma Galaxy", result: "2:0", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Xtreme Gaming", result: "0:2", date: "29.04.2026" },
        { tournament: "Elite League", opponent: "LGD Gaming", result: "2:1", date: "26.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Team Liquid", result: "1:2", date: "15.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Gaimin Gladiators", result: "0:2", date: "14.02.2026" }
    ],

    // === ГРАВЦІ ===
    "Lou": [
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "1:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "Vici Gaming", result: "0:2", date: "27.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Execration", result: "0:2", date: "12.02.2026" }
    ],
    "Ori": [
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "1:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "Vici Gaming", result: "0:2", date: "27.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Execration", result: "0:2", date: "12.02.2026" }
    ],
    "Ulnit": [
        { tournament: "PGL Wallachia", opponent: "OG", result: "0:2", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "NAVI", result: "1:2", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Virtus.pro", result: "0:2", date: "28.04.2026" }
    ],
    "Force": [
        { tournament: "PGL Wallachia", opponent: "OG", result: "0:2", date: "11.05.2026" },
        { tournament: "PGL Wallachia", opponent: "NAVI", result: "1:2", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Virtus.pro", result: "0:2", date: "28.04.2026" }
    ],
    "shiro": [
        { tournament: "Elite League", opponent: "Vici Gaming", result: "1:2", date: "24.04.2026" },
        { tournament: "Elite League", opponent: "Yakult Brothers", result: "1:2", date: "26.04.2026" }
    ],
    "y`": [
        { tournament: "Elite League", opponent: "Vici Gaming", result: "1:2", date: "24.04.2026" },
        { tournament: "Elite League", opponent: "Yakult Brothers", result: "1:2", date: "26.04.2026" }
    ],
    "Emo": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "LGD Gaming", result: "2:1", date: "26.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Gaimin Gladiators", result: "0:2", date: "14.02.2026" }
    ],
    "zeal": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "LGD Gaming", result: "2:1", date: "26.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Gaimin Gladiators", result: "0:2", date: "14.02.2026" }
    ],
    "Palos": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "0:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "Aurora Gaming", result: "2:1", date: "29.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Azure Ray", result: "2:0", date: "12.02.2026" }
    ],
    "Bob": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "0:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "Aurora Gaming", result: "2:1", date: "29.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Azure Ray", result: "2:0", date: "12.02.2026" }
    ],
    "payk": [
        { tournament: "PGL Wallachia", opponent: "Team Liquid", result: "0:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "OG", result: "1:2", date: "28.04.2026" },
        { tournament: "Кваліфікація TI", opponent: "NAVI", result: "1:2", date: "05.04.2026" }
    ],
    "Cloud9": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "0:2", date: "09.05.2026" }
    ],
    "Fishman": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "0:2", date: "09.05.2026" }
    ],
    "Yuragi": [
        { tournament: "PGL Wallachia", opponent: "Virtus.pro", result: "2:0", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:1", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "OG", result: "2:0", date: "29.04.2026" }
    ],
    "Zayac": [
        { tournament: "PGL Wallachia", opponent: "Virtus.pro", result: "2:0", date: "12.05.2026" },
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:1", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "OG", result: "2:0", date: "29.04.2026" }
    ],
    "Ceb": [
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:0", date: "11.05.2026" },
        { tournament: "Elite League", opponent: "NAVI", result: "0:2", date: "29.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Gaimin Gladiators", result: "2:1", date: "12.04.2026" }
    ],
    "bzm": [
        { tournament: "PGL Wallachia", opponent: "MOUZ", result: "2:0", date: "11.05.2026" },
        { tournament: "Elite League", opponent: "NAVI", result: "0:2", date: "29.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Gaimin Gladiators", result: "2:1", date: "12.04.2026" }
    ],
    "Miracle-": [
        { tournament: "PGL Wallachia", opponent: "BetBoom Team", result: "0:2", date: "11.05.2026" },
        { tournament: "DreamLeague S23", opponent: "Aurora Gaming", result: "2:1", date: "14.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Falcons", result: "0:2", date: "18.02.2026" }
    ],
    "SumaiL": [
        { tournament: "PGL Wallachia", opponent: "BetBoom Team", result: "0:2", date: "11.05.2026" },
        { tournament: "DreamLeague S23", opponent: "Aurora Gaming", result: "2:1", date: "14.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Falcons", result: "0:2", date: "18.02.2026" }
    ],
    "KuroKy": [
        { tournament: "PGL Wallachia", opponent: "BetBoom Team", result: "0:2", date: "11.05.2026" },
        { tournament: "DreamLeague S23", opponent: "Aurora Gaming", result: "2:1", date: "14.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Falcons", result: "0:2", date: "18.02.2026" }
    ],
    "23savage": [
        { tournament: "PGL Wallachia", opponent: "BetBoom Team", result: "2:1", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "Heroic", result: "2:0", date: "26.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Spirit", result: "0:2", date: "14.02.2026" }
    ],
    "K1": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "1:2", date: "11.05.2026" },
        { tournament: "Elite League", opponent: "Team Waska", result: "1:2", date: "28.04.2026" },
        { tournament: "ESL One Birmingham", opponent: "Gaimin Gladiators", result: "2:1", date: "20.04.2026" }
    ],
    "No[o]ne": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "0:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "Tundra Esports", result: "2:0", date: "28.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Azure Ray", result: "2:0", date: "14.04.2026" }
    ],
    "squad1x": [
        { tournament: "PGL Wallachia", opponent: "NAVI", result: "0:2", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "Team Spirit", result: "1:2", date: "28.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Aurora Gaming", result: "2:0", date: "11.02.2026" }
    ],
    "DarkMago": [
        { tournament: "PGL Wallachia", opponent: "Team Liquid", result: "1:2", date: "11.05.2026" },
        { tournament: "Elite League", opponent: "Heroic", result: "2:1", date: "28.04.2026" },
        { tournament: "ESL One Birmingham", opponent: "Tundra Esports", result: "0:2", date: "10.04.2026" }
    ],
    "Malr1ne": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "2:1", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Team Liquid", result: "2:0", date: "28.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:0", date: "15.02.2026" }
    ],
    "skiter": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "2:1", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Team Liquid", result: "2:0", date: "28.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:0", date: "15.02.2026" }
    ],
    "ATF": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "2:1", date: "10.05.2026" },
        { tournament: "Elite League", opponent: "Team Liquid", result: "2:0", date: "28.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:0", date: "15.02.2026" }
    ],
    "Yatoro": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "10.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "2:0", date: "09.05.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:1", date: "20.02.2026" }
    ],
    "Collapse": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "10.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "2:0", date: "09.05.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:1", date: "20.02.2026" }
    ],
    "Mira": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "10.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "2:0", date: "09.05.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:1", date: "20.02.2026" }
    ],
    "Miposhka": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "1:2", date: "10.05.2026" },
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "2:0", date: "09.05.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Liquid", result: "3:1", date: "20.02.2026" }
    ],
    "Nisha": [
        { tournament: "PGL Wallachia", opponent: "Team Falcons", result: "0:2", date: "11.05.2026" },
        { tournament: "Elite League", opponent: "Team Falcons", result: "0:2", date: "28.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Spirit", result: "1:3", date: "20.02.2026" }
    ],
    "Pure": [
        { tournament: "PGL Wallachia", opponent: "Xtreme Gaming", result: "2:1", date: "11.05.2026" },
        { tournament: "ESL One Birmingham", opponent: "Team Falcons", result: "0:3", date: "15.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Team Spirit", result: "2:0", date: "10.02.2026" }
    ],
    "Quinn": [
        { tournament: "PGL Wallachia", opponent: "Team Liquid", result: "1:2", date: "09.05.2026" },
        { tournament: "Elite League", opponent: "Team Spirit", result: "2:0", date: "25.04.2026" },
        { tournament: "BetBoom Dacha", opponent: "Xtreme Gaming", result: "2:0", date: "18.02.2026" }
    ],
    "33": [
        { tournament: "PGL Wallachia", opponent: "Gaimin Gladiators", result: "2:0", date: "12.05.2026" },
        { tournament: "Elite League", opponent: "NAVI", result: "2:1", date: "02.05.2026" },
        { tournament: "ESL One Birmingham", opponent: "Team Liquid", result: "1:2", date: "18.04.2026" }
    ],
    "Ame": [
        { tournament: "PGL Wallachia", opponent: "Team Spirit", result: "0:2", date: "11.05.2026" },
        { tournament: "Elite League", opponent: "Team Falcons", result: "2:1", date: "25.04.2026" },
        { tournament: "DreamLeague S23", opponent: "Tundra Esports", result: "2:0", date: "05.04.2026" }
    ]
};

window.openDetails = function(teamName) {
    window.location.href = `history.html?team=${encodeURIComponent(teamName)}`;
};

window.renderFullHistory = function(teamName) {
    const container = document.getElementById('historyContent');
    if (!container) return;

    const games = fullMatchesData[teamName] || [];

    if (games.length === 0) {
        container.innerHTML = "<p style='padding: 20px;'>Дані про матчі за 2026 рік поки відсутні.</p>";
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Дата</th>
                    <th>Турнір</th>
                    <th>Опонент</th>
                    <th style="text-align: center;">Рахунок</th>
                </tr>
            </thead>
            <tbody>
                ${games.map(game => {
                    const score = game.result.split(':');
                    const isWin = parseInt(score[0]) > parseInt(score[1]);
                    const isDraw = parseInt(score[0]) === parseInt(score[1]);
                    const color = isDraw ? '#8b949e' : (isWin ? '#00ff00' : '#ff4444');

                    return `
                        <tr>
                            <td style="color: var(--text-gray); font-size: 13px;">${game.date}</td>
                            <td>${game.tournament}</td>
                            <td>${game.opponent}</td>
                            <td style="text-align: center; font-weight: bold; color: ${color};">
                                ${game.result}
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
    container.innerHTML = html;
};

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const subject = document.getElementById('subject').options[document.getElementById('subject').selectedIndex].text;
            const responseDiv = document.getElementById('responseMsg');
            const responseText = document.getElementById('responseText');

            contactForm.style.display = 'none';
            responseText.innerHTML = `<strong>Дякуємо, ${name}!</strong><br>Ваше звернення на тему "${subject}" прийнято. Ми відповімо на ваш email протягом 24 годин.`;
            responseDiv.style.display = 'block';
        });
    }
});

function toggleSidebar() {
    const sidebar = document.getElementById('gameSidebar');
    sidebar.classList.toggle('active');
}

document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('gameSidebar');
    const toggle = document.querySelector('.sidebar-toggle');
    if (!sidebar || !toggle) return;
    if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
        sidebar.classList.remove('active');
    }
});

document.addEventListener("DOMContentLoaded", function () {
    const modal = document.getElementById("tournamentModal");
    const closeModalBtn = document.querySelector(".close-modal");
    const modalTitle = document.getElementById("modalTitle");
    const modalTeams = document.getElementById("modalTeams");

    const tournamentBrackets = {
        "BetBoom Dacha Belgrade 2026": {
            t1: "Team Spirit", t2: "Team Falcons",
            t3: "BetBoom Team", t4: "Gaimin Glad.",
            ubf1: "Team Spirit", ubf2: "Team Falcons",
            lbr1_1: "BetBoom Team", lbr1_2: "Gaimin Glad.",
            lbf1: "BetBoom Team", lbf2: "Team Spirit",
            gf1: "Team Falcons", gf2: "BetBoom Team"
        },
        "PGL Wallachia Season 3": {
            t1: "Team Falcons", t2: "Liquid",
            t3: "Team Spirit", t4: "Cloud9",
            ubf1: "Team Falcons", ubf2: "Team Spirit",
            lbr1_1: "Liquid", lbr1_2: "Cloud9",
            lbf1: "Liquid", lbf2: "Team Spirit",
            gf1: "Team Falcons", gf2: "Liquid"
        },
        "DreamLeague Season 25": {
            t1: "Team Falcons", t2: "Tundra",
            t3: "Liquid", t4: "Xtreme Gaming",
            ubf1: "Team Falcons", ubf2: "Liquid",
            lbr1_1: "Tundra", lbr1_2: "Xtreme Gaming",
            lbf1: "Tundra", lbf2: "Liquid",
            gf1: "Team Falcons", gf2: "Tundra"
        },
        "Riyadh Masters 2026": {
            t1: "Топ-1 Груп А", t2: "Топ-2 Груп Б",
            t3: "Топ-1 Груп Б", t4: "Топ-2 Груп А",
            ubf1: "Переможець ВШ 1", ubf2: "Переможець ВШ 2",
            lbr1_1: "Нижня сітка 1", lbr1_2: "Нижня сітка 2",
            lbf1: "Фіналіст лузерів", lbf2: "Невдаха фіналу ВШ",
            gf1: "Гранд-фіналіст 1", gf2: "Гранд-фіналіст 2"
        },
        "PGL Major Copenhagen": {
            t1: "NAVI", t2: "FaZe Clan",
            t3: "Team Vitality", t4: "G2 Esports",
            ubf1: "NAVI", ubf2: "Team Vitality",
            lbr1_1: "FaZe Clan", lbr1_2: "G2 Esports",
            lbf1: "G2 Esports", lbf2: "Team Vitality",
            gf1: "NAVI", gf2: "G2 Esports"
        },
        "The International 2026": {
            t1: "Невідомо", t2: "Невідомо", t3: "Невідомо", t4: "Невідомо",
            ubf1: "Невідомо", ubf2: "Невідомо", lbr1_1: "Невідомо", lbr1_2: "Невідомо",
            lbf1: "Невідомо", lbf2: "Невідомо", gf1: "Невідомо", gf2: "Невідомо"
        },
        "ESL One Bangkok 2026": {
            t1: "Невідомо", t2: "Невідомо", t3: "Невідомо", t4: "Невідомо",
            ubf1: "Невідомо", ubf2: "Невідомо", lbr1_1: "Невідомо", lbr1_2: "Невідомо",
            lbf1: "Невідомо", lbf2: "Невідомо", gf1: "Невідомо", gf2: "Невідомо"
        }
    };

    const detailButtons = document.querySelectorAll(".btn-details");

    detailButtons.forEach(button => {
        button.addEventListener("click", function () {
            const title = this.getAttribute("data-title");
            const teams = this.getAttribute("data-teams");

            if (modalTitle) modalTitle.textContent = title;
            if (modalTeams) modalTeams.textContent = teams;

            const bracketData = tournamentBrackets[title];

            if (bracketData) {
                document.querySelector(".team-t1").textContent = bracketData.t1;
                document.querySelector(".team-t2").textContent = bracketData.t2;
                document.querySelector(".team-t3").textContent = bracketData.t3;
                document.querySelector(".team-t4").textContent = bracketData.t4;
                
                document.querySelector(".team-ubf1").textContent = bracketData.ubf1;
                document.querySelector(".team-ubf2").textContent = bracketData.ubf2;
                
                document.querySelector(".team-lbr1-1").textContent = bracketData.lbr1_1;
                document.querySelector(".team-lbr1-2").textContent = bracketData.lbr1_2;
                
                document.querySelector(".team-lbf1").textContent = bracketData.lbf1;
                document.querySelector(".team-lbf2").textContent = bracketData.lbf2;
                
                document.querySelector(".team-gf1").textContent = bracketData.gf1;
                document.querySelector(".team-gf2").textContent = bracketData.gf2;
            }

            if (modal) modal.classList.add("active");
        });
    });

    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", function () {
            modal.classList.remove("active");
        });
    }

    window.addEventListener("click", function (event) {
        if (event.target === modal) {
            modal.classList.remove("active");
        }
    });
});

const database = [
    { names: ["falcons", "фалконс", "фальконс", "team falcons"], elementId: "falcons-card" },
    { names: ["spirit", "спіріт", "спирит", "team spirit"], elementId: "spirit-card" },
    { names: ["xtreme", "екстрім", "екстрим", "xtreme gaming"], elementId: "xtreme-card" },
    { names: ["malr1ne", "малрайн", "марін", "малрине"], elementId: "malr1ne-card" },
    { names: ["yatoro", "яторо", "яторіч"], elementId: "yatoro-card" },
    { names: ["nisha", "ніша", "ниша"], elementId: "nisha-card" },
    { names: ["navi", "наві", "liquid", "ліквід", "dreamleague", "дрімліга"], elementId: "navi-liquid-match" },
    { names: ["spirit", "спіріт", "falcons", "фалконс", "pgl", "wallachia", "валахія"], elementId: "spirit-falcons-match" },
    { names: ["gaimin", "gladiators", "геймін", "гладіатори", "tundra", "тундра", "dreamleague"], elementId: "gaimin-tundra-match" }
];

function performSearch() {
    const query = document.getElementById('teamSearch').value.toLowerCase().trim();
    const suggestionsBox = document.getElementById('suggestionsBox');
    const messageBox = document.getElementById('searchMessage');
    
    if (messageBox) messageBox.innerText = "";

    const cards = document.querySelectorAll('.card, .match-card');
    
    if (query === "") {
        cards.forEach(card => {
            card.style.boxShadow = "none";
            card.style.borderColor = "transparent";
        });
        if (suggestionsBox) suggestionsBox.style.display = "none";
        return;
    }

    cards.forEach(card => {
        const cardText = card.innerText.toLowerCase();
        if (cardText.includes(query)) {
            card.style.boxShadow = "0 0 15px rgba(0, 242, 254, 0.6)";
            card.style.borderColor = "#00f2fe";
        } else {
            card.style.boxShadow = "none";
            card.style.borderColor = "transparent";
        }
    });
}

function executeSearch() {
    const query = document.getElementById('teamSearch').value.trim();
    const messageBox = document.getElementById('searchMessage');
    
    if (!query) return;

    // Сюди автоматично занесені всі 40 гравців + основні команди
    const validTargets = [
        "Team Spirit", "Team Falcons", "Falcons", "Xtreme Gaming", 
        "NAVI", "Team Liquid", "Gaimin Gladiators", "Tundra Esports", "Tundra",
        "BetBoom Team", "Aurora Gaming", "OG", "Nigma Galaxy", "PARIVISION", 
        "Virtus.pro", "Team Waska", "MOUZ", "Heroic", "GamerLegion", "Execration", 
        "Vici Gaming", "Yakult Brothers", "Azure Ray", "LGD Gaming", "Cloud9",
        "Lou", "Ori", "Ulnit", "Force", "shiro", "y`", "Emo", "zeal", "Palos", "Bob", 
        "payk", "Fishman", "Yuragi", "Zayac", "Ceb", "bzm", "Miracle-", "SumaiL", "KuroKy", 
        "23savage", "K1", "No[o]ne", "squad1x", "DarkMago", "Malr1ne", "skiter", "ATF", 
        "Yatoro", "Collapse", "Mira", "Miposhka", "Nisha", "Pure", "Quinn", "33", "Ame"
    ];

    const matchedResult = validTargets.find(target => 
        target.toLowerCase().includes(query.toLowerCase())
    );

    if (matchedResult) {
        openDetails(matchedResult);
    } else {
        if (messageBox) {
            messageBox.innerText = "Нічого не знайдено. Перевірте правильність запиту.";
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('teamSearch');
    if (searchInput) {
        searchInput.addEventListener('keydown', function(event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                executeSearch();
            }
        });
    }
});


// === ФУНКЦІЇ ДЛЯ МОДАЛЬНОГО ВІКНА КОМАНД (СТАТИСТИКА ТА ГІЛКА) ===

window.openTeamModal = function(teamName) {
    const modal = document.getElementById('teamStatsModal');
    const modalTitle = document.getElementById('modalTeamName');
    
    if (!modal || !modalTitle) return;

    modalTitle.textContent = teamName;
    
    // 1. Рахуємо та рендеримо статистику матчів
    const games = fullMatchesData[teamName] || [];
    let wins = 0;
    let losses = 0;

    games.forEach(game => {
        const score = game.result.split(':');
        if (parseInt(score[0]) > parseInt(score[1])) {
            wins++;
        } else if (parseInt(score[0]) < parseInt(score[1])) {
            losses++;
        }
    });

    document.getElementById('statTotalGames').textContent = games.length;
    document.getElementById('statWins').textContent = wins;
    document.getElementById('statLosses').textContent = losses;

    // Рендеринг таблиці матчів у модалці
    const tableContainer = document.getElementById('modalMatchesTableContainer');
    if (games.length === 0) {
        tableContainer.innerHTML = "<p style='color: var(--text-gray);'>Матчів не знайдено.</p>";
    } else {
        tableContainer.innerHTML = `
            <table style="width:100%; border-collapse: collapse;">
                <thead>
                    <tr style="border-bottom: 2px solid #21262d; text-align: left;">
                        <th style="padding: 10px; color: #8b949e;">Дата</th>
                        <th style="padding: 10px; color: #8b949e;">Турнір</th>
                        <th style="padding: 10px; color: #8b949e;">Суперник</th>
                        <th style="padding: 10px; color: #8b949e; text-align: center;">Результат</th>
                    </tr>
                </thead>
                <tbody>
                    ${games.map(game => {
                        const score = game.result.split(':');
                        const isWin = parseInt(score[0]) > parseInt(score[1]);
                        const isDraw = parseInt(score[0]) === parseInt(score[1]);
                        const color = isDraw ? '#8b949e' : (isWin ? '#00ff00' : '#ff4444');
                        return `
                            <tr style="border-bottom: 1px solid #21262d;">
                                <td style="padding: 10px; color: #8b949e; font-size: 13px;">${game.date}</td>
                                <td style="padding: 10px;">${game.tournament}</td>
                                <td style="padding: 10px;">${game.opponent}</td>
                                <td style="padding: 10px; text-align: center; font-weight: bold; color: ${color};">${game.result}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }

    // 2. Рендеримо інтерактивну гілку Play-off (Хто проти кого грає)
    renderTeamBracket(teamName);

    // Завжди відкриваємо першу вкладку за дефолтом
    switchModalTab('stats');
    
    modal.classList.add('active');
};

window.closeTeamModal = function() {
    const modal = document.getElementById('teamStatsModal');
    if (modal) modal.classList.remove('active');
};

window.switchModalTab = function(tabName) {
    const btnStats = document.querySelectorAll('.tab-btn')[0];
    const btnBracket = document.querySelectorAll('.tab-btn')[1];
    const panelStats = document.getElementById('tabPanelStats');
    const panelBracket = document.getElementById('tabPanelBracket');

    if (tabName === 'stats') {
        btnStats.classList.add('active');
        btnBracket.classList.remove('active');
        panelStats.classList.add('active');
        panelBracket.classList.remove('active');
    } else {
        btnStats.classList.remove('active');
        btnBracket.classList.add('active');
        panelStats.classList.remove('active');
        panelBracket.classList.add('active');
    }
};

// Генератор сітки "Хто проти кого"
function renderTeamBracket(selectedTeam) {
    const container = document.getElementById('modalBracketContent');
    if (!container) return;

    // Шаблонна сітка для PGL Wallachia 2026
    const bracketData = {
        semi1: { t1: "Team Falcons", s1: "2", t2: "Team Liquid", s2: "0" },
        semi2: { t1: "Team Spirit", s1: "2", t2: "Xtreme Gaming", s2: "1" },
        final: { t1: "Team Falcons", s1: "2", t2: "Team Spirit", s2: "1" }
    };

    // Перевірка приналежності до підсвічування
    const checkClass = (team, winTeam) => {
        let cls = "bracket-team";
        if (team === selectedTeam) cls += " highlight-team";
        if (team === winTeam) cls += " highlight-win";
        return cls;
    };

    container.innerHTML = `
        <div class="bracket-round">
            <div class="round-title">Півфінали ВШ</div>
            <div class="bracket-match">
                <div class="${checkClass(bracketData.semi1.t1, bracketData.semi1.t1)}">
                    <span>${bracketData.semi1.t1}</span><span>${bracketData.semi1.s1}</span>
                </div>
                <div class="${checkClass(bracketData.semi1.t2, bracketData.semi1.t1)}">
                    <span>${bracketData.semi1.t2}</span><span>${bracketData.semi1.s2}</span>
                </div>
            </div>
            <div class="bracket-match">
                <div class="${checkClass(bracketData.semi2.t1, bracketData.semi2.t1)}">
                    <span>${bracketData.semi2.t1}</span><span>${bracketData.semi2.s1}</span>
                </div>
                <div class="${checkClass(bracketData.semi2.t2, bracketData.semi2.t1)}">
                    <span>${bracketData.semi2.t2}</span><span>${bracketData.semi2.s2}</span>
                </div>
            </div>
        </div>

        <div style="color: #30363d; font-weight: bold;">&rarr;</div>

        <div class="bracket-round">
            <div class="round-title">Фінал Верхньої Сітки</div>
            <div class="bracket-match" style="margin-top: 25px;">
                <div class="${checkClass(bracketData.final.t1, bracketData.final.t1)}">
                    <span>${bracketData.final.t1}</span><span>${bracketData.final.s1}</span>
                </div>
                <div class="${checkClass(bracketData.final.t2, bracketData.final.t1)}">
                    <span>${bracketData.final.t2}</span><span>${bracketData.final.s2}</span>
                </div>
            </div>
        </div>
    `;
}

// Закриття модалки при кліку поза нею
window.addEventListener('click', (e) => {
    const modal = document.getElementById('teamStatsModal');
    if (e.target === modal) {
        closeTeamModal();
    }
});

// === ДАНІ ТУРНІРІВ ТА СІТОК ===
const tournamentsData = {
    "BetBoom Dacha Belgrade 2026": {
        discipline: "Dota 2",
        location: "Белград, Сербія",
        prize: "$1,000,000",
        distribution: [
            { place: "1 місце", cash: "$400,000", team: "Team Falcons" },
            { place: "2 місце", cash: "$200,000", team: "Team Spirit" },
            { place: "3 місце", cash: "$100,000", team: "BetBoom Team" },
            { place: "4 місце", cash: "$60,000", team: "Gaimin Gladiators" }
        ],
        bracket: {
            semi1: { t1: "Team Falcons", s1: "2", t2: "Gaimin Gladiators", s2: "1", w: true },
            semi2: { t1: "Team Spirit", s1: "2", t2: "BetBoom Team", s2: "0", w: true },
            final: { t1: "Team Falcons", s1: "3", t2: "Team Spirit", s2: "1", w: true }
        }
    },
    "PGL Wallachia Season 3": {
        discipline: "Dota 2",
        location: "Бухарест, Румунія",
        prize: "$1,000,000",
        distribution: [
            { place: "1 місце", cash: "$300,000", team: "Tundra Esports" },
            { place: "2 місце", cash: "$175,000", team: "Team Liquid" },
            { place: "3 місце", cash: "$120,000", team: "NAVI" },
            { place: "4 місце", cash: "$80,000", team: "Xtreme Gaming" }
        ],
        bracket: {
            semi1: { t1: "Tundra Esports", s1: "2", t2: "NAVI", s2: "0", w: true },
            semi2: { t1: "Team Liquid", s1: "2", t2: "Xtreme Gaming", s2: "1", w: true },
            final: { t1: "Tundra Esports", s1: "3", t2: "Team Liquid", s2: "2", w: true }
        }
    },
    "DreamLeague Season 25": {
        discipline: "Dota 2",
        location: "Онлайн (Європа)",
        prize: "$1,000,000",
        distribution: [
            { place: "1 місце", cash: "$300,000", team: "Очікується" },
            { place: "2 місце", cash: "$175,000", team: "Очікується" },
            { place: "3 місце", cash: "$120,000", team: "Очікується" },
            { place: "4 місце", cash: "$80,000", team: "Очікується" }
        ],
        bracket: null // Кваліфікаційна стадія або груповий етап
    },
    "Riyadh Masters 2026": {
        discipline: "Dota 2",
        location: "Ер-Ріяд, Саудівська Аравія",
        prize: "$2,000,000",
        distribution: [
            { place: "1 місце", cash: "$800,000", team: "Очікується" },
            { place: "2 місце", cash: "$400,000", team: "Очікується" },
            { place: "3 місце", cash: "$200,000", team: "Очікується" }
        ],
        bracket: null
    },
    "PGL Major Copenhagen": {
        discipline: "CS2",
        location: "Копенгаген, Данія",
        prize: "$1,250,000",
        distribution: [
            { place: "1 місце", cash: "$500,000", team: "Natus Vincere (CS2)" },
            { place: "2 місце", cash: "$180,000", team: "FaZe Clan" },
            { place: "3-4 місце", cash: "$90,000", team: "G2 Esports" },
            { place: "3-4 місце", cash: "$90,000", team: "Team Vitality" }
        ],
        bracket: {
            semi1: { t1: "NAVI", s1: "2", t2: "G2 Esports", s2: "1", w: true },
            semi2: { t1: "FaZe Clan", s1: "2", t2: "Team Vitality", s2: "1", w: true },
            final: { t1: "NAVI", s1: "2", t2: "FaZe Clan", s2: "0", w: true }
        }
    },
    "The International 2026": {
        discipline: "Dota 2",
        location: "Буде оголошено",
        prize: "$3,000,000+",
        distribution: [
            { place: "1 місце", cash: "45%", team: "Топ-1" },
            { place: "2 місце", cash: "15%", team: "Топ-2" }
        ],
        bracket: null
    },
    "ESL One Bangkok 2026": {
        discipline: "Dota 2",
        location: "Бангкок, Таїланд",
        prize: "$1,000,000",
        distribution: [
            { place: "1 місце", cash: "$300,000", team: "Топ-1" }
        ],
        bracket: null
    }
};

// === КЕРУВАННЯ МОДАЛЬНИМ ВІКНОМ ТУРНІРІВ ===
window.openTournamentModal = function(tournamentName) {
    const modal = document.getElementById('tournamentModal');
    const data = tournamentsData[tournamentName];

    if (!modal || !data) return;

    // Встановлюємо загальні дані
    document.getElementById('modalTournamentName').textContent = tournamentName;
    document.getElementById('modalDiscipline').textContent = data.discipline;
    document.getElementById('modalLocation').textContent = data.location;
    document.getElementById('modalPrize').textContent = data.prize;

    // Заповнюємо таблицю призових місць
    const tbody = document.getElementById('modalPrizeTableBody');
    tbody.innerHTML = data.distribution.map((d, index) => `
        <tr>
            <td class="place-${index + 1}">${d.place}</td>
            <td style="font-weight: bold; color: #fff;">${d.cash}</td>
            <td style="color: var(--accent); font-weight: bold;">${d.team}</td>
        </tr>
    `).join('');

    // Генеруємо інтерактивну сітку матчів
    const bracketContainer = document.getElementById('modalTournamentBracket');
    if (!data.bracket) {
        bracketContainer.innerHTML = `
            <div style="text-align: center; width: 100%; color: #8b949e; padding: 20px;">
                Турнірна сітка ще не сформована або стадія плей-офф не розпочалась.
            </div>
        `;
    } else {
        const b = data.bracket;
        bracketContainer.innerHTML = `
            <div class="bracket-round">
                <div class="round-title">Півфінали</div>
                <div class="bracket-match">
                    <div class="bracket-team winner"><span>${b.semi1.t1}</span><span>${b.semi1.s1}</span></div>
                    <div class="bracket-team"><span>${b.semi1.t2}</span><span>${b.semi1.s2}</span></div>
                </div>
                <div class="bracket-match">
                    <div class="bracket-team winner"><span>${b.semi2.t1}</span><span>${b.semi2.s1}</span></div>
                    <div class="bracket-team"><span>${b.semi2.t2}</span><span>${b.semi2.s2}</span></div>
                </div>
            </div>

            <div class="bracket-divider">&rarr;</div>

            <div class="bracket-round">
                <div class="round-title">Гранд-Фінал</div>
                <div class="bracket-match" style="margin-top: 10px;">
                    <div class="bracket-team winner" style="border: 1px solid #ffd700; background: rgba(255,215,0,0.05);">
                        <span>${b.final.t1}</span><span>${b.final.s1}</span>
                    </div>
                    <div class="bracket-team"><span>${b.final.t2}</span><span>${b.final.s2}</span></div>
                </div>
            </div>
        `;
    }

    switchTournamentTab('info'); // Відкривати вкладку інформації першою
    modal.classList.add('active');
};

window.closeTournamentModal = function() {
    const modal = document.getElementById('tournamentModal');
    if (modal) modal.classList.remove('active');
};

window.switchTournamentTab = function(tabName) {
    const btnInfo = document.querySelectorAll('.tab-btn')[2] || document.querySelectorAll('.tab-btn')[0];
    const btnBracket = document.querySelectorAll('.tab-btn')[3] || document.querySelectorAll('.tab-btn')[1];
    const panelInfo = document.getElementById('tourPanelInfo');
    const panelBracket = document.getElementById('tourPanelBracket');

    if (tabName === 'info') {
        btnInfo.classList.add('active');
        btnBracket.classList.remove('active');
        panelInfo.classList.add('active');
        panelBracket.classList.remove('active');
    } else {
        btnInfo.classList.remove('active');
        btnBracket.classList.add('active');
        panelInfo.classList.remove('active');
        panelBracket.classList.add('active');
    }
};

// Закриття вікна при кліку ззовні контейнера
window.addEventListener('click', (e) => {
    const modal = document.getElementById('tournamentModal');
    if (e.target === modal) {
        closeTournamentModal();
    }
});
