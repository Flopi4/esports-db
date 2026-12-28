// ============================================================
// Налаштування API
// Під час розробки бекенд працює локально (uvicorn main:app --reload).
// Коли задеплоїмо в хмару, достатньо змінити лише цей рядок.
// ============================================================
const API_URL = "http://127.0.0.1:8000/api";

async function apiGet(path) {
    const response = await fetch(`${API_URL}${path}`);
    if (!response.ok) {
        throw new Error(`API ${response.status}`);
    }
    return response.json();
}

// Захист від вставки HTML з даних (важливо, коли дані прийдуть із зовнішніх API)
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
}

const API_ERROR_HTML =
    "<p style='padding: 20px; color: #ff4f4f;'>Не вдалося завантажити дані. " +
    "Перевірте, що бекенд запущений (uvicorn main:app --reload).</p>";

// Колір результату: перемога / нічия / поразка
function resultColor(result) {
    const [a, b] = result.split(":").map(Number);
    if (a === b) return "#8b949e";
    return a > b ? "#00ff00" : "#ff4444";
}

// API віддає дату як РРРР-ММ-ДД, на сторінці показуємо ДД.ММ.РРРР
function formatDate(iso) {
    const [year, month, day] = String(iso).split("-");
    return `${day}.${month}.${year}`;
}

// Таблиця матчів (спільна для сторінки історії та модалки команди)
function matchesTableHtml(matches) {
    return `
        <table>
            <thead>
                <tr>
                    <th>Дата</th>
                    <th>Турнір</th>
                    <th>Суперник</th>
                    <th style="text-align: center;">Рахунок</th>
                </tr>
            </thead>
            <tbody>
                ${matches.map(game => `
                    <tr>
                        <td style="color: var(--text-gray); font-size: 13px;">${escapeHtml(formatDate(game.date))}</td>
                        <td>${escapeHtml(game.tournament)}</td>
                        <td>${escapeHtml(game.opponent)}</td>
                        <td style="text-align: center; font-weight: bold; color: ${resultColor(game.result)};">
                            ${escapeHtml(game.result)}
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

// ============================================================
// Історія матчів (history.html)
// ============================================================
window.openDetails = function (teamName) {
    window.location.href = `history.html?team=${encodeURIComponent(teamName)}`;
};

window.renderFullHistory = async function (teamName) {
    const container = document.getElementById("historyContent");
    if (!container) return;

    container.innerHTML = "<p style='padding: 20px;'>Завантаження...</p>";

    try {
        const data = await apiGet(`/entities/${encodeURIComponent(teamName)}/matches`);
        container.innerHTML = data.matches.length > 0
            ? matchesTableHtml(data.matches)
            : "<p style='padding: 20px;'>Дані про матчі за 2026 рік поки відсутні.</p>";
    } catch (error) {
        container.innerHTML = error.message === "API 404"
            ? "<p style='padding: 20px;'>Дані про матчі за 2026 рік поки відсутні.</p>"
            : API_ERROR_HTML;
    }
};

// ============================================================
// Форма контактів (contact.html)
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
    const contactForm = document.getElementById("contactForm");
    if (!contactForm) return;

    contactForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("name").value;
        const subjectSelect = document.getElementById("subject");
        const subject = subjectSelect.options[subjectSelect.selectedIndex].text;
        const responseDiv = document.getElementById("responseMsg");
        const responseText = document.getElementById("responseText");

        contactForm.style.display = "none";
        responseText.innerHTML =
            `<strong>Дякуємо, ${escapeHtml(name)}!</strong><br>` +
            `Ваше звернення на тему "${escapeHtml(subject)}" прийнято. Ми відповімо на ваш email протягом 24 годин.`;
        responseDiv.style.display = "block";
    });
});

// ============================================================
// Меню на телефоні (усі сторінки)
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
    const navbar = document.querySelector(".navbar");
    const links = navbar?.querySelector(".nav-links");
    if (!links) return;

    links.id = "navLinks";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "nav-toggle";
    button.setAttribute("aria-controls", "navLinks");

    const setOpen = (open) => {
        links.classList.toggle("open", open);
        button.textContent = open ? "✕" : "☰";
        button.setAttribute("aria-expanded", String(open));
        button.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
    };

    setOpen(false);
    button.addEventListener("click", () => setOpen(!links.classList.contains("open")));
    document.addEventListener("click", (e) => {
        if (!navbar.contains(e.target)) setOpen(false);
    });
    navbar.insertBefore(button, links);
});

// ============================================================
// Бічна панель (index.html)
// ============================================================
function toggleSidebar() {
    const sidebar = document.getElementById("gameSidebar");
    sidebar.classList.toggle("active");
}

document.addEventListener("click", (e) => {
    const sidebar = document.getElementById("gameSidebar");
    const toggle = document.querySelector(".sidebar-toggle");
    if (!sidebar || !toggle) return;
    if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
        sidebar.classList.remove("active");
    }
});

// ============================================================
// Пошук (index.html)
// ============================================================
function performSearch() {
    const query = document.getElementById("teamSearch").value.toLowerCase().trim();
    const suggestionsBox = document.getElementById("suggestionsBox");
    const messageBox = document.getElementById("searchMessage");

    if (messageBox) messageBox.innerText = "";

    const cards = document.querySelectorAll(".card, .match-card");

    if (query === "") {
        cards.forEach(card => {
            card.style.boxShadow = "none";
            card.style.borderColor = "transparent";
        });
        if (suggestionsBox) suggestionsBox.style.display = "none";
        return;
    }

    cards.forEach(card => {
        if (card.innerText.toLowerCase().includes(query)) {
            card.style.boxShadow = "0 0 15px rgba(0, 242, 254, 0.6)";
            card.style.borderColor = "#00f2fe";
        } else {
            card.style.boxShadow = "none";
            card.style.borderColor = "transparent";
        }
    });
}

async function executeSearch() {
    const query = document.getElementById("teamSearch").value.trim();
    const messageBox = document.getElementById("searchMessage");

    if (!query) return;

    try {
        const data = await apiGet(`/search?q=${encodeURIComponent(query)}`);
        if (data.results.length > 0) {
            openDetails(data.results[0]);
        } else if (messageBox) {
            messageBox.innerText = "Нічого не знайдено. Перевірте правильність запиту.";
        }
    } catch (error) {
        if (messageBox) {
            messageBox.innerText = "Сервер недоступний. Спробуйте пізніше.";
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("teamSearch");
    if (searchInput) {
        searchInput.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                executeSearch();
            }
        });
    }
});

// ============================================================
// Модалка команди (teams.html)
// ============================================================
const MODAL_MATCHES = 15; // решта на сторінці історії

window.openTeamModal = async function (teamName) {
    const modal = document.getElementById("teamStatsModal");
    const modalTitle = document.getElementById("modalTeamName");
    if (!modal || !modalTitle) return;

    modalTitle.textContent = teamName;

    const tableContainer = document.getElementById("modalMatchesTableContainer");
    tableContainer.innerHTML = "<p style='color: var(--text-gray);'>Завантаження...</p>";
    document.getElementById("statTotalGames").textContent = "0";
    document.getElementById("statWins").textContent = "0";
    document.getElementById("statLosses").textContent = "0";

    document.getElementById("statDraws").textContent = "0";
    renderTeamBrackets(teamName);
    switchModalTab("stats");
    modal.classList.add("active");

    try {
        const data = await apiGet(`/entities/${encodeURIComponent(teamName)}/matches`);
        if (modalTitle.textContent !== teamName) return; // уже відкрили іншу команду
        document.getElementById("statTotalGames").textContent = data.total;
        document.getElementById("statDraws").textContent = data.draws;
        document.getElementById("statWins").textContent = data.wins;
        document.getElementById("statLosses").textContent = data.losses;
        const shown = data.matches.slice(0, MODAL_MATCHES);
        tableContainer.innerHTML = shown.length > 0
            ? matchesTableHtml(shown) + (data.matches.length > shown.length
                ? `<p style="text-align: center; margin-top: 15px;">
                       <a href="history.html?team=${encodeURIComponent(teamName)}" style="color: var(--accent);">
                           Уся історія: ${data.matches.length} матчів</a></p>`
                : "")
            : "<p style='color: var(--text-gray);'>Матчів не знайдено.</p>";
    } catch (error) {
        tableContainer.innerHTML = error.message === "API 404"
            ? "<p style='color: var(--text-gray);'>Матчів не знайдено.</p>"
            : API_ERROR_HTML;
    }
};

window.closeTeamModal = function () {
    const modal = document.getElementById("teamStatsModal");
    if (modal) modal.classList.remove("active");
};

window.switchModalTab = function (tabName) {
    const [btnStats, btnBracket] = document.querySelectorAll("#teamStatsModal .tab-btn");
    const panelStats = document.getElementById("tabPanelStats");
    const panelBracket = document.getElementById("tabPanelBracket");
    const showStats = tabName === "stats";

    btnStats.classList.toggle("active", showStats);
    btnBracket.classList.toggle("active", !showStats);
    panelStats.classList.toggle("active", showStats);
    panelBracket.classList.toggle("active", !showStats);
};

// Сітки плей-оф турнірів, у яких команда грала (дані з API)
async function renderTeamBrackets(teamName) {
    const container = document.getElementById("modalBracketContent");
    if (!container) return;

    const message = (text) => `<p style="color: var(--text-gray);">${text}</p>`;
    container.innerHTML = message("Завантаження...");

    const tab = document.querySelectorAll("#teamStatsModal .tab-btn")[1];
    tab.style.display = "none"; // вкладку показуємо, лише якщо для команди є сітка

    let html;
    let hasBrackets = false;
    try {
        const brackets = await apiGet(`/teams/${encodeURIComponent(teamName)}/brackets`);
        hasBrackets = brackets.length > 0;
        html = hasBrackets
            ? brackets.map(item => teamBracketHtml(item, teamName)).join("")
            : message("У базі немає сіток плей-оф за участю цієї команди.");
    } catch (error) {
        html = API_ERROR_HTML;
    }

    // Поки чекали відповідь, користувач міг відкрити іншу команду
    if (document.getElementById("modalTeamName").textContent === teamName) {
        container.innerHTML = html;
        tab.style.display = hasBrackets ? "" : "none";
    }
}

function teamBracketHtml({ tournament, bracket }, selectedTeam) {
    const teamRow = (team, score, isWinner) => {
        let cls = "bracket-team";
        if (team === selectedTeam) cls += " highlight-team";
        if (isWinner) cls += " highlight-win";
        return `<div class="${cls}"><span>${escapeHtml(team)}</span><span>${escapeHtml(score)}</span></div>`;
    };

    // Переможець визначається за рахунком, а не за позицією
    const matchHtml = (match) => `
        <div class="bracket-match">
            ${teamRow(match.t1, match.s1, match.s1 > match.s2)}
            ${teamRow(match.t2, match.s2, match.s2 > match.s1)}
        </div>
    `;

    return `
        <p style="color: #8b949e; margin: 15px 0; font-size: 14px;">
            Плей-оф турніру <strong>${escapeHtml(tournament)}</strong>:
        </p>
        <div class="bracket-container">
            <div class="bracket-round">
                <div class="round-title">Півфінали</div>
                ${matchHtml(bracket.semi1)}
                ${matchHtml(bracket.semi2)}
            </div>
            <div style="color: #30363d; font-weight: bold;">&rarr;</div>
            <div class="bracket-round">
                <div class="round-title">Гранд-фінал</div>
                ${matchHtml(bracket.final)}
            </div>
        </div>
    `;
}

window.addEventListener("click", (e) => {
    const modal = document.getElementById("teamStatsModal");
    if (e.target === modal) closeTeamModal();
});

// ============================================================
// Модалка турніру (tournaments.html)
// ============================================================
function tournamentMatchesHtml(matches) {
    if (matches.length === 0) return "";
    return `
        <h3>Матчі</h3>
        <table>
            <thead><tr><th>Дата</th><th>Команда 1</th><th style="text-align: center;">Рахунок</th><th>Команда 2</th></tr></thead>
            <tbody>
                ${matches.map(m => `
                    <tr>
                        <td style="color: var(--text-gray); font-size: 13px;">${escapeHtml(formatDate(m.date))}</td>
                        <td style="${m.score1 > m.score2 ? "color: #00ff00;" : ""}">${escapeHtml(m.team1)}</td>
                        <td style="text-align: center; font-weight: bold; white-space: nowrap;">${m.score1}:${m.score2}</td>
                        <td style="${m.score2 > m.score1 ? "color: #00ff00;" : ""}">${escapeHtml(m.team2)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

window.openTournamentModal = async function (tournamentName) {
    const modal = document.getElementById("tournamentModal");
    if (!modal) return;

    let data;
    try {
        data = await apiGet(`/tournaments/${encodeURIComponent(tournamentName)}`);
    } catch (error) {
        alert("Не вдалося завантажити дані турніру. Перевірте, що бекенд запущений.");
        return;
    }

    document.getElementById("modalTournamentName").textContent = tournamentName;
    document.getElementById("modalDiscipline").textContent = data.discipline;
    document.getElementById("modalLocation").textContent = data.location;
    document.getElementById("modalPrize").textContent = data.prize;

    // OpenDota не має місця, призових і сіток: порожні блоки ховаємо
    const show = (element, visible) => { element.style.display = visible ? "" : "none"; };
    show(document.getElementById("rowLocation"), data.location);
    show(document.getElementById("rowPrize"), data.prize);
    show(document.getElementById("prizeSection"), data.distribution.length > 0);
    show(document.querySelectorAll("#tournamentModal .tab-btn")[1], data.bracket);
    document.getElementById("tournamentMatches").innerHTML = tournamentMatchesHtml(data.matches);

    document.getElementById("modalPrizeTableBody").innerHTML = data.distribution.map((d, index) => `
        <tr>
            <td class="place-${index + 1}">${escapeHtml(d.place)}</td>
            <td style="font-weight: bold; color: #fff;">${escapeHtml(d.cash)}</td>
            <td style="color: var(--accent); font-weight: bold;">${escapeHtml(d.team)}</td>
        </tr>
    `).join("");

    const bracketContainer = document.getElementById("modalTournamentBracket");
    if (!data.bracket) {
        bracketContainer.innerHTML = `
            <div style="text-align: center; width: 100%; color: #8b949e; padding: 20px;">
                Турнірна сітка ще не сформована або стадія плей-офф не розпочалась.
            </div>
        `;
    } else {
        const b = data.bracket;
        const winnerOf = (m) => parseInt(m.s1) > parseInt(m.s2) ? m.t1 : m.t2;

        const teamRow = (team, score, isWinner, extraStyle = "") => `
            <div class="bracket-team${isWinner ? " winner" : ""}" ${extraStyle ? `style="${extraStyle}"` : ""}>
                <span>${escapeHtml(team)}</span><span>${escapeHtml(score)}</span>
            </div>
        `;

        const matchHtml = (m, isFinal = false) => {
            const winner = winnerOf(m);
            const goldStyle = "border: 1px solid #ffd700; background: rgba(255,215,0,0.05);";
            return `
                <div class="bracket-match"${isFinal ? ' style="margin-top: 10px;"' : ""}>
                    ${teamRow(m.t1, m.s1, m.t1 === winner, isFinal && m.t1 === winner ? goldStyle : "")}
                    ${teamRow(m.t2, m.s2, m.t2 === winner, isFinal && m.t2 === winner ? goldStyle : "")}
                </div>
            `;
        };

        bracketContainer.innerHTML = `
            <div class="bracket-round">
                <div class="round-title">Півфінали</div>
                ${matchHtml(b.semi1)}
                ${matchHtml(b.semi2)}
            </div>

            <div class="bracket-divider">&rarr;</div>

            <div class="bracket-round">
                <div class="round-title">Гранд-Фінал</div>
                ${matchHtml(b.final, true)}
            </div>
        `;
    }

    switchTournamentTab("info");
    modal.classList.add("active");
};

window.closeTournamentModal = function () {
    const modal = document.getElementById("tournamentModal");
    if (modal) modal.classList.remove("active");
};

window.switchTournamentTab = function (tabName) {
    const [btnInfo, btnBracket] = document.querySelectorAll("#tournamentModal .tab-btn");
    const panelInfo = document.getElementById("tourPanelInfo");
    const panelBracket = document.getElementById("tourPanelBracket");
    const showInfo = tabName === "info";

    btnInfo.classList.toggle("active", showInfo);
    btnBracket.classList.toggle("active", !showInfo);
    panelInfo.classList.toggle("active", showInfo);
    panelBracket.classList.toggle("active", !showInfo);
};

window.addEventListener("click", (e) => {
    const modal = document.getElementById("tournamentModal");
    if (e.target === modal) closeTournamentModal();
});

// ============================================================
// Картки з API: головна, команди, гравці, турніри
// ============================================================
// Заповнює контейнер, якщо він є на цій сторінці
async function fillFromApi(containerId, path, toHtml) {
    const container = document.getElementById(containerId);
    if (!container) return;
    try {
        container.innerHTML = toHtml(await apiGet(path)) || "<p>Даних поки немає.</p>";
    } catch (error) {
        container.innerHTML = API_ERROR_HTML;
    }
}

const winrate = (team) => team.total > 0 ? `${(100 * team.wins / team.total).toFixed(1)}%` : "немає матчів";

const infoLine = (label, value) => value
    ? `<p><span style="color: var(--text-gray);">${label}:</span> ${escapeHtml(value)}</p>`
    : "";

const logoHtml = (team) => /^https:\/\//.test(team.logo_url || "")
    ? `<img class="team-logo" src="${escapeHtml(team.logo_url)}" alt="" loading="lazy" onerror="this.remove()">`
    : "";

function teamCardHtml(team) {
    return `
        <div class="card">
            ${logoHtml(team)}
            <h3 style="color: var(--accent);">${escapeHtml(team.name)}</h3>
            ${infoLine("Регіон", team.region)}
            ${infoLine("Статус", team.status)}
            ${infoLine("Рейтинг OpenDota", team.rating && Math.round(team.rating))}
            ${infoLine("Матчів", team.total)}
            ${infoLine("Вінрейт", winrate(team))}
            <button class="btn" data-team="${escapeHtml(team.name)}">Детальніше</button>
        </div>
    `;
}

function playerCardHtml(player) {
    return `
        <div class="card">
            <h3>${escapeHtml(player.nickname)}</h3>
            ${infoLine("Роль", player.role)}
            ${infoLine("Команда", player.team)}
        </div>
    `;
}

function tournamentCardHtml(t) {
    const dates = t.first_day && `${formatDate(t.first_day)} – ${formatDate(t.last_day)}`;
    return `
        <div class="card">
            <h3>${escapeHtml(t.name)}</h3>
            ${infoLine("Дисципліна", t.discipline)}
            ${infoLine("Дати матчів", dates)}
            ${infoLine("Матчів", t.matches)}
            ${infoLine("Призовий фонд", t.prize)}
            ${infoLine("Локація", t.location)}
            <button class="btn" data-tournament="${escapeHtml(t.name)}">Детальніше</button>
        </div>
    `;
}

function recentMatchHtml(m) {
    return `
        <div class="match-card upcoming">
            <div class="match-status time">${escapeHtml(formatDate(m.date))}</div>
            <div class="teams-versus" style="margin-top: 35px;">
                <div class="team-vs"><span class="team-name">${escapeHtml(m.team1)}</span></div>
                <div class="score-box"><span class="team-name">${m.score1} : ${m.score2}</span></div>
                <div class="team-vs"><span class="team-name">${escapeHtml(m.team2)}</span></div>
            </div>
            <div class="match-tournament">${escapeHtml(m.tournament)}</div>
        </div>
    `;
}

// Головна: три перші команди і склад лідера
async function loadTopTeams() {
    const container = document.getElementById("topTeams");
    if (!container) return;

    const roster = document.getElementById("topRoster");
    try {
        const teams = await apiGet("/teams");
        container.innerHTML = teams.slice(0, 3).map(teamCardHtml).join("");
        const leader = await apiGet(`/teams/${encodeURIComponent(teams[0].name)}`);
        document.getElementById("topRosterTitle").textContent = `Склад лідера: ${leader.name}`;
        roster.innerHTML = leader.roster.map(p => playerCardHtml({ ...p, team: leader.name })).join("");
    } catch (error) {
        container.innerHTML = API_ERROR_HTML;
        roster.innerHTML = "";
    }
}

async function loadDataStatus() {
    const box = document.getElementById("dataStatus");
    if (!box) return;
    try {
        const { source, last_sync } = await apiGet("/status");
        box.textContent = source === "demo"
            ? "Демонстраційні дані"
            : `OpenDota · оновлено ${last_sync
                ? new Date(last_sync * 1000).toLocaleString("uk-UA", { dateStyle: "short", timeStyle: "short" })
                : "ще не було"}`;
    } catch (error) {
        box.textContent = "";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadTopTeams();
    loadDataStatus();
    fillFromApi("recentMatches", "/matches/recent?limit=6", list => list.map(recentMatchHtml).join(""));
    fillFromApi("teamsGrid", "/teams", list => list.map(teamCardHtml).join(""));
    fillFromApi("playersGrid", "/players", list => list.map(playerCardHtml).join(""));
    fillFromApi("tournamentsGrid", "/tournaments", list => list.map(tournamentCardHtml).join(""));
});

// Кнопки «Детальніше»: на сторінці команд відкривають модалку, на головній історію матчів
document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-team], [data-tournament]");
    if (!button) return;
    const { team, tournament } = button.dataset;
    if (tournament) openTournamentModal(tournament);
    else if (document.getElementById("teamStatsModal")) openTeamModal(team);
    else openDetails(team);
});
