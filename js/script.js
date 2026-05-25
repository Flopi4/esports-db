const fullMatchesData = {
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
};

window.openDetails = function(teamName) {
    window.location.href = `history.html?team=${encodeURIComponent(teamName)}`;
};

window.renderFullHistory = function(teamName) {
    const container = document.getElementById('historyContent');
    if (!container) return;

    const games = fullMatchesData[teamName] || [];

    if (games.length === 0) {
        container.innerHTML = "<p style='padding: 20px;'>Дані про матчі цієї команди за 2026 рік поки відсутні.</p>";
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

            modalTitle.textContent = title;
            modalTeams.textContent = teams;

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

            modal.classList.add("active");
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

function executeSearch() {
    const query = document.getElementById('teamSearch').value.trim().toLowerCase();
    
    if (!query) return; 

    if (query === 'контакти' || query === 'contact') {
        window.location.href = 'contact.html';
    } 
    else if (query === 'navi' || query === 'teams') {
        window.location.href = 'teams.html'; 
    } 
else if (query === 'dota 2' || query === 'tournaments' || query === 'турніри') {
        window.location.href = 'tournaments.html';
    }
    else {
        document.getElementById('searchMessage').innerText = "На жаль, за запитом '" + query + "' нічого не знайдено.";
    }
}

