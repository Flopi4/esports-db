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

    renderTeamBrackets(teamName);
    switchModalTab("stats");
    modal.classList.add("active");

    try {
        const data = await apiGet(`/entities/${encodeURIComponent(teamName)}/matches`);
        document.getElementById("statTotalGames").textContent = data.total;
        document.getElementById("statWins").textContent = data.wins;
        document.getElementById("statLosses").textContent = data.losses;
        tableContainer.innerHTML = data.matches.length > 0
            ? matchesTableHtml(data.matches)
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

    let html;
    try {
        const brackets = await apiGet(`/teams/${encodeURIComponent(teamName)}/brackets`);
        html = brackets.length > 0
            ? brackets.map(item => teamBracketHtml(item, teamName)).join("")
            : message("У базі немає сіток плей-оф за участю цієї команди.");
    } catch (error) {
        html = API_ERROR_HTML;
    }

    // Поки чекали відповідь, користувач міг відкрити іншу команду
    if (document.getElementById("modalTeamName").textContent === teamName) {
        container.innerHTML = html;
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
// Найкращі команди (index.html): справжній рейтинг з API
// ============================================================
async function loadTopTeams() {
    const container = document.getElementById("topTeams");
    if (!container) return;

    try {
        const teams = await apiGet("/teams/ranking?min_matches=5");
        container.innerHTML = teams.slice(0, 3).map((team, index) => `
            <div class="card">
                <h3>${escapeHtml(team.name)}</h3>
                <p style="color: #b0b0b0;">Рейтинг: Топ-${index + 1} · ${team.played} матчів</p>
                <p style="color: var(--soft-blue); font-weight: bold; margin-top: 10px;">Вінрейт: ${team.winrate}%</p>
            </div>
        `).join("");
    } catch (error) {
        container.innerHTML = API_ERROR_HTML;
    }
}

document.addEventListener("DOMContentLoaded", loadTopTeams);
