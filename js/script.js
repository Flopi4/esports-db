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

// ============================================
// УТИЛІТНІ ФУНКЦІЇ ДЛЯ РОБОТИ З ДАТАМИ
// ============================================

/**
 * Функція для сортування матчів за датою (новіші першими)
 * Формат дати: DD.MM.YYYY
 */
function sortGamesByDate(games) {
    return games.sort((a, b) => {
        const dateA = new Date(a.date.split('.').reverse().join('-'));
        const dateB = new Date(b.date.split('.').reverse().join('-'));
        return dateB - dateA; // Новіші першими
    });
}

/**
 * Функція для отримання статистики матчів
 * Повертає об'єкт { wins, losses, draws, total, winrate }
 */
function getGameStats(games) {
    let wins = 0, losses = 0, draws = 0;
    
    games.forEach(game => {
        const score = game.result.split(':');
        const homeScore = parseInt(score[0]);
        const awayScore = parseInt(score[1]);
        
        if (homeScore > awayScore) {
            wins++;
        } else if (homeScore < awayScore) {
            losses++;
        } else {
            draws++;
        }
    });
    
    const total = games.length;
    const winrate = total > 0 ? ((wins / total) * 100).toFixed(1) : 0;
    
    return { wins, losses, draws, total, winrate };
}

/**
 * Функція для валідації назви команди/гравця
 * Перевіряє, чи існує в базі
 */
function isValidTeam(teamName) {
    return teamName && fullMatchesData.hasOwnProperty(teamName);
}

// ============================================
// ФУНКЦІЇ ДЛЯ ДИНАМІЧНОГО ПЕРЕХОДУ
// ============================================

window.openDetails = function(teamName) {
    // Валідація - запобігання XSS
    if (!isValidTeam(teamName)) {
        alert('Команду/гравця не знайдено!');
        return;
    }
    window.location.href = `history.html?team=${encodeURIComponent(teamName)}`;
};

// ============================================
// ФУНКЦІЯ ДЛЯ РЕНДЕРУ ПОВНОЇ ІСТОРІЇ
// ============================================

window.renderFullHistory = function(teamName) {
    const container = document.getElementById('historyContent');
    if (!container) return;

    // Валідація команди
    if (!isValidTeam(teamName)) {
        container.innerHTML = "<p style='padding: 20px; color: #ff4f4f;'>❌ Команду/гравця не знайдено в базі даних.</p>";
        return;
    }

    const games = fullMatchesData[teamName];
    
    if (games.length === 0) {
        container.innerHTML = "<p style='padding: 20px;'>Дані про матчі за 2026 рік поки відсутні.</p>";
        return;
    }

    // Сортуємо матчі за датою (новіші першими)
    const sortedGames = sortGamesByDate(games);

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
                ${sortedGames.map(game => {
                    const score = game.result.split(':');
                    const homeScore = parseInt(score[0]);
                    const awayScore = parseInt(score[1]);
                    
                    let color;
                    if (homeScore > awayScore) {
                        color = '#00ff00'; // Перемога - зелений
                    } else if (homeScore < awayScore) {
                        color = '#ff4444'; // Поразка - червоний
                    } else {
                        color = '#8b949e'; // Нічия - сірий
                    }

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

// ============================================
// ФУНКЦІЇ ДЛЯ КОНТАКТНОЇ ФОРМИ
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const subject = document.getElementById('subject').options[document.getElementById('subject').selectedIndex].text;
            
            // Валідація
            if (!name || !email) {
                alert('Будь ласка, заповніть усі обов\'язкові поля');
                return;
            }
            
            const responseDiv = document.getElementById('responseMsg');
            const responseText = document.getElementById('responseText');
 
            contactForm.style.display = 'none';
            responseText.innerHTML = `<strong>Дякуємо, ${name}!</strong><br>Ваше звернення на тему "${subject}" прийнято. Ми відповімо на ваш email протягом 24 годин.`;
            responseDiv.style.display = 'block';
        });
    }
});

// ============================================
// ФУНКЦІЇ ДЛЯ SIDEBAR
// ============================================

function toggleSidebar() {
    const sidebar = document.getElementById('gameSidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('gameSidebar');
    const toggle = document.querySelector('.sidebar-toggle');
    if (!sidebar || !toggle) return;
    if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
        sidebar.classList.remove('active');
    }
});

// ============================================
// ФУНКЦІЇ ДЛЯ ТУРИСТИЧНИХ МОДАЛОК (ГЕНДЖЕННІ ІМЕНА)
// ============================================

document.addEventListener("DOMContentLoaded", function () {
    const modal = document.getElementById("tournamentModal");
    if (!modal) return; // Якщо на сторінці немає модалки турнірів
    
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
            t1: "Team Falcons", t2: "Team Liquid",
            t3: "Team Spirit", t4: "Cloud9",
            ubf1: "Team Falcons", ubf2: "Team Spirit",
            lbr1_1: "Team Liquid", lbr1_2: "Cloud9",
            lbf1: "Team Liquid", lbf2: "Team Spirit",
            gf1: "Team Falcons", gf2: "Team Liquid"
        },
        "DreamLeague Season 25": {
            t1: "Team Falcons", t2: "Tundra Esports",
            t3: "Team Liquid", t4: "Xtreme Gaming",
            ubf1: "Team Falcons", ubf2: "Team Liquid",
            lbr1_1: "Tundra Esports", lbr1_2: "Xtreme Gaming",
            lbf1: "Tundra Esports", lbf2: "Team Liquid",
            gf1: "Team Falcons", gf2: "Tundra Esports"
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
                const selectors = [
                    { cls: ".team-t1", val: bracketData.t1 },
                    { cls: ".team-t2", val: bracketData.t2 },
                    { cls: ".team-t3", val: bracketData.t3 },
                    { cls: ".team-t4", val: bracketData.t4 },
                    { cls: ".team-ubf1", val: bracketData.ubf1 },
                    { cls: ".team-ubf2", val: bracketData.ubf2 },
                    { cls: ".team-lbr1-1", val: bracketData.lbr1_1 },
                    { cls: ".team-lbr1-2", val: bracketData.lbr1_2 },
                    { cls: ".team-lbf1", val: bracketData.lbf1 },
                    { cls: ".team-lbf2", val: bracketData.lbf2 },
                    { cls: ".team-gf1", val: bracketData.gf1 },
                    { cls: ".team-gf2", val: bracketData.gf2 }
                ];
                
                selectors.forEach(item => {
                    const el = document.querySelector(item.cls);
                    if (el) el.textContent = item.val;
                });
            }

            if (modal) modal.classList.add("active");
        });
    });

    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", function () {
            if (modal) modal.classList.remove("active");
        });
    }

    window.addEventListener("click", function (event) {
        if (event.target === modal) {
            if (modal) modal.classList.remove("active");
        }
    });
});

// ============================================
// ФУНКЦІЇ ПОШУКУ
// ============================================

function performSearch() {
    const query = document.getElementById('teamSearch');
    if (!query) return;
    
    const queryValue = query.value.toLowerCase().trim();
    const suggestionsBox = document.getElementById('suggestionsBox');
    const messageBox = document.getElementById('searchMessage');
    
    if (messageBox) messageBox.innerText = "";

    const cards = document.querySelectorAll('.card, .match-card');
    
    if (queryValue === "") {
        cards.forEach(card => {
            card.style.boxShadow = "none";
            card.style.borderColor = "transparent";
        });
        if (suggestionsBox) suggestionsBox.style.display = "none";
        return;
    }

    cards.forEach(card => {
        const cardText = card.innerText.toLowerCase();
        if (cardText.includes(queryValue)) {
            card.style.boxShadow = "0 0 15px rgba(0, 242, 254, 0.6)";
            card.style.borderColor = "#00f2fe";
        } else {
            card.style.boxShadow = "none";
            card.style.borderColor = "transparent";
        }
    });
}

function executeSearch() {
    const query = document.getElementById('teamSearch');
    if (!query) return;
    
    const queryValue = query.value.trim();
    const messageBox = document.getElementById('searchMessage');
    
    if (!queryValue) return;

    // Генеруємо список цілей автоматично з fullMatchesData
    const validTargets = Object.keys(fullMatchesData);

    const matchedResult = validTargets.find(target => 
        target.toLowerCase().includes(queryValue.toLowerCase())
    );

    if (matchedResult) {
        openDetails(matchedResult);
    } else {
        if (messageBox) {
            messageBox.innerText = "❌ Нічого не знайдено. Перевірте правильність запиту.";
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

// ============================================
// ФУНКЦІЇ ДЛЯ МОДАЛЬНОГО ВІКНА КОМАНД
// ============================================

window.openTeamModal = function(teamName) {
    const modal = document.getElementById('teamStatsModal');
    const modalTitle = document.getElementById('modalTeamName');
    
    if (!modal || !modalTitle) return;

    // Валідація команди
    if (!isValidTeam(teamName)) {
        alert('Команду/гравця не знайдено!');
        return;
    }

    modalTitle.textContent = teamName;
    
    const games = fullMatchesData[teamName] || [];
    const stats = getGameStats(games);

    // Оновлюємо статистику
    document.getElementById('statTotalGames').textContent = stats.total;
    document.getElementById('statWins').textContent = stats.wins;
    document.getElementById('statLosses').textContent = stats.losses;
    
    // Додаємо дисплей для нічиїх
    const statsDiv = document.querySelector('[style*="margin-bottom: 20px"]');
    if (statsDiv && stats.draws > 0) {
        const drawsBadge = document.createElement('span');
        drawsBadge.className = 'stat-badge';
        drawsBadge.style.background = 'rgba(139, 148, 158, 0.15)';
        drawsBadge.style.color = '#8b949e';
        drawsBadge.innerHTML = `Нічиї: <span>${stats.draws}</span>`;
    }

    // Рендеринг таблиці матчів
    const tableContainer = document.getElementById('modalMatchesTableContainer');
    const sortedGames = sortGamesByDate(games);
    
    if (sortedGames.length === 0) {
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
                    ${sortedGames.map(game => {
                        const score = game.result.split(':');
                        const homeScore = parseInt(score[0]);
                        const awayScore = parseInt(score[1]);
                        
                        let color;
                        if (homeScore > awayScore) {
                            color = '#00ff00';
                        } else if (homeScore < awayScore) {
                            color = '#ff4444';
                        } else {
                            color = '#8b949e';
                        }
                        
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

    // Рендеримо гілку Play-off
    renderTeamBracket(teamName);

    switchTeamModalTab('stats');
    
    modal.classList.add('active');
};

window.closeTeamModal = function() {
    const modal = document.getElementById('teamStatsModal');
    if (modal) modal.classList.remove('active');
};

window.switchTeamModalTab = function(tabName) {
    const tabs = document.querySelectorAll('.modal-tabs .tab-btn');
    const panelStats = document.getElementById('tabPanelStats');
    const panelBracket = document.getElementById('tabPanelBracket');

    // Знаходимо правильні кнопки для модалки команд
    const btnStats = Array.from(tabs).find(btn => btn.textContent.includes('статистика') || btn.textContent.includes('Загальна'));
    const btnBracket = Array.from(tabs).find(btn => btn.textContent.includes('гілка') || btn.textContent.includes('Турнірна'));

    if (tabName === 'stats') {
        if (btnStats) btnStats.classList.add('active');
        if (btnBracket) btnBracket.classList.remove('active');
        if (panelStats) panelStats.classList.add('active');
        if (panelBracket) panelBracket.classList.remove('active');
    } else {
        if (btnStats) btnStats.classList.remove('active');
        if (btnBracket) btnBracket.classList.add('active');
        if (panelStats) panelStats.classList.remove('active');
        if (panelBracket) panelBracket.classList.add('active');
    }
};

/**
 * Рендер сітки команд "Хто проти кого"
 */
function renderTeamBracket(selectedTeam) {
    const container = document.getElementById('modalBracketContent');
    if (!container) return;

    const bracketData = {
        semi1: { t1: "Team Falcons", s1: "2", t2: "Team Liquid", s2: "0" },
        semi2: { t1: "Team Spirit", s1: "2", t2: "Xtreme Gaming", s2: "1" },
        final: { t1: "Team Falcons", s1: "2", t2: "Team Spirit", s2: "1" }
    };

    const winnerOf = (match) => parseInt(match.s1) > parseInt(match.s2) ? match.t1 : match.t2;

    const checkClass = (team, selectedTeamName, winTeam) => {
        let cls = "bracket-team";
        if (team === selectedTeamName) cls += " highlight-team";
        if (team === winTeam) cls += " highlight-win";
        return cls;
    };

    const semi1Winner = winnerOf(bracketData.semi1);
    const semi2Winner = winnerOf(bracketData.semi2);
    const finalWinner = winnerOf(bracketData.final);

    container.innerHTML = `
        <div class="bracket-round">
            <div class="round-title">Півфінали ВШ</div>
            <div class="bracket-match">
                <div class="${checkClass(bracketData.semi1.t1, selectedTeam, semi1Winner)}">
                    <span>${bracketData.semi1.t1}</span><span>${bracketData.semi1.s1}</span>
                </div>
                <div class="${checkClass(bracketData.semi1.t2, selectedTeam, semi1Winner)}">
                    <span>${bracketData.semi1.t2}</span><span>${bracketData.semi1.s2}</span>
                </div>
            </div>
            <div class="bracket-match">
                <div class="${checkClass(bracketData.semi2.t1, selectedTeam, semi2Winner)}">
                    <span>${bracketData.semi2.t1}</span><span>${bracketData.semi2.s1}</span>
                </div>
                <div class="${checkClass(bracketData.semi2.t2, selectedTeam, semi2Winner)}">
                    <span>${bracketData.semi2.t2}</span><span>${bracketData.semi2.s2}</span>
                </div>
            </div>
        </div>

        <div style="color: #30363d; font-weight: bold;">&rarr;</div>

        <div class="bracket-round">
            <div class="round-title">Фінал Верхньої Сітки</div>
            <div class="bracket-match" style="margin-top: 25px;">
                <div class="${checkClass(bracketData.final.t1, selectedTeam, finalWinner)}">
                    <span>${bracketData.final.t1}</span><span>${bracketData.final.s1}</span>
                </div>
                <div class="${checkClass(bracketData.final.t2, selectedTeam, finalWinner)}">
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

// ============================================
// ДАНІ ТУРНІРІВ
// ============================================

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
        bracket: null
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

// ============================================
// ФУНКЦІЇ ДЛЯ МОДАЛЬНОГО ВІКНА ТУРНІРІВ
// ============================================

window.openTournamentModal = function(tournamentName) {
    const modal = document.getElementById('tournamentModal');
    const data = tournamentsData[tournamentName];

    if (!modal || !data) return;

    document.getElementById('modalTournamentName').textContent = tournamentName;
    document.getElementById('modalDiscipline').textContent = data.discipline;
    document.getElementById('modalLocation').textContent = data.location;
    document.getElementById('modalPrize').textContent = data.prize;

    const tbody = document.getElementById('modalPrizeTableBody');
    tbody.innerHTML = data.distribution.map((d, index) => `
        <tr>
            <td class="place-${index + 1}">${d.place}</td>
            <td style="font-weight: bold; color: #fff;">${d.cash}</td>
            <td style="color: var(--accent); font-weight: bold;">${d.team}</td>
        </tr>
    `).join('');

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

    switchTournamentTab('info');
    modal.classList.add('active');
};

window.closeTournamentModal = function() {
    const modal = document.getElementById('tournamentModal');
    if (modal) modal.classList.remove('active');
};

window.switchTournamentTab = function(tabName) {
    const tabs = document.querySelectorAll('.modal-tabs .tab-btn');
    const panelInfo = document.getElementById('tourPanelInfo');
    const panelBracket = document.getElementById('tourPanelBracket');

    // Знаходимо правильні кнопки для модалки турнірів
    const btnInfo = Array.from(tabs).find(btn => btn.textContent.includes('Інформація') || btn.textContent.includes('інформація'));
    const btnBracket = Array.from(tabs).find(btn => btn.textContent.includes('сітка') || btn.textContent.includes('Турнірна'));

    if (tabName === 'info') {
        if (btnInfo) btnInfo.classList.add('active');
        if (btnBracket) btnBracket.classList.remove('active');
        if (panelInfo) panelInfo.classList.add('active');
        if (panelBracket) panelBracket.classList.remove('active');
    } else {
        if (btnInfo) btnInfo.classList.remove('active');
        if (btnBracket) btnBracket.classList.add('active');
        if (panelInfo) panelInfo.classList.remove('active');
        if (panelBracket) panelBracket.classList.add('active');
    }
};

// Закриття вікна при кліку ззовні
window.addEventListener('click', (e) => {
    const modal = document.getElementById('tournamentModal');
    if (e.target === modal) {
        closeTournamentModal();
    }
});
