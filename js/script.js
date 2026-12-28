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
    "<p style='padding: 20px; color: var(--loss);'>Не вдалося завантажити дані. " +
    "Перевірте, що бекенд запущений (uvicorn main:app --reload).</p>";

// Колір результату: перемога / нічия / поразка
function resultColor(result) {
    const [a, b] = result.split(":").map(Number);
    if (a === b) return "var(--text-gray)";
    return a > b ? "var(--win)" : "var(--loss)";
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

// Рядок під заголовком: статистика, а для гравця ще й пояснення, чиї це матчі
function renderHistoryInfo(data) {
    const info = document.getElementById("historyInfo");
    if (!info) return;

    const stats = `Матчів: ${data.total} · перемоги: ${data.wins} · нічиї: ${data.draws} · поразки: ${data.losses}`;
    if (data.kind !== "player") {
        info.textContent = stats;
        return;
    }

    const role = data.role ? ` · роль: ${escapeHtml(data.role)}` : "";
    info.innerHTML = `
        Гравець команди <a href="history.html?team=${encodeURIComponent(data.team)}">${escapeHtml(data.team)}</a>${role}<br>
        Нижче всі матчі цієї команди за рік, а не особиста статистика гравця.<br>${stats}
    `;
    const back = document.getElementById("historyBack");
    back.href = "players.html";
    back.textContent = "Назад до гравців";
}

window.renderFullHistory = async function (teamName) {
    const container = document.getElementById("historyContent");
    if (!container) return;

    container.innerHTML = "<p style='padding: 20px;'>Завантаження...</p>";

    try {
        const data = await apiGet(`/entities/${encodeURIComponent(teamName)}/matches`);
        renderHistoryInfo(data);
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
// Пошук із підказками (index.html)
// ============================================================
const SEARCH_KINDS = {
    team: { label: "Команда", icon: "🛡️", url: name => `history.html?team=${encodeURIComponent(name)}` },
    player: { label: "Гравець", icon: "👤", url: name => `history.html?team=${encodeURIComponent(name)}` },
    tournament: { label: "Турнір", icon: "🏆", url: name => `tournaments.html?open=${encodeURIComponent(name)}` },
};

// Виділяє в назві частину, що збіглася із запитом
function markMatch(name, query) {
    const start = name.toLowerCase().indexOf(query.toLowerCase());
    if (start < 0) return escapeHtml(name);
    const end = start + query.length;
    return `${escapeHtml(name.slice(0, start))}<mark>${escapeHtml(name.slice(start, end))}</mark>${escapeHtml(name.slice(end))}`;
}

function suggestionHtml(item, index, query) {
    const kind = SEARCH_KINDS[item.kind];
    const icon = /^https:\/\//.test(item.logo_url || "")
        ? `<img src="${escapeHtml(item.logo_url)}" alt="" onerror="this.remove()">`
        : kind.icon;
    return `
        <a class="suggestion" id="suggestion-${index}" role="option" aria-selected="false" href="${kind.url(item.name)}">
            <span class="suggestion-icon">${icon}</span>
            <span class="suggestion-name">${markMatch(item.name, query)}</span>
            <span class="suggestion-note">${kind.label} · ${escapeHtml(item.note)}</span>
        </a>
    `;
}

document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("teamSearch");
    const box = document.getElementById("suggestionsBox");
    if (!input || !box) return;

    let timer;
    let shownQuery = null; // запит, для якого зараз показано підказки
    let active = -1;

    const items = () => box.querySelectorAll(".suggestion");

    const setOpen = (open) => {
        box.classList.toggle("open", open);
        input.setAttribute("aria-expanded", String(open));
        if (!open) setActive(-1);
    };

    const setActive = (index) => {
        active = index;
        items().forEach((item, i) => {
            item.classList.toggle("active", i === index);
            item.setAttribute("aria-selected", String(i === index));
            if (i === index) item.scrollIntoView({ block: "nearest" });
        });
        if (index >= 0) input.setAttribute("aria-activedescendant", `suggestion-${index}`);
        else input.removeAttribute("aria-activedescendant");
    };

    const showMessage = (text) => { box.innerHTML = `<div class="suggestion-empty">${text}</div>`; };

    const load = async () => {
        clearTimeout(timer);
        const query = input.value.trim();
        if (!query) {
            shownQuery = null;
            box.innerHTML = "";
            setOpen(false);
            return;
        }
        let results = [];
        let failed = false;
        try {
            results = (await apiGet(`/search?q=${encodeURIComponent(query)}`)).results;
        } catch (error) {
            failed = true;
        }
        if (input.value.trim() !== query) return; // поки чекали, запит змінився

        if (results.length > 0) box.innerHTML = results.map((item, i) => suggestionHtml(item, i, query)).join("");
        else showMessage(failed ? "Сервер недоступний. Спробуйте пізніше." : "Нічого не знайдено. Перевірте запит.");
        shownQuery = failed ? null : query;
        active = -1;
        input.removeAttribute("aria-activedescendant");
        setOpen(true);
    };

    // Enter або лупа: вибрана підказка, а якщо не вибрано, то перша
    window.executeSearch = async () => {
        if (shownQuery !== input.value.trim()) await load();
        const target = items()[Math.max(active, 0)];
        if (target && shownQuery) window.location.href = target.href;
        else input.focus();
    };

    input.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(load, 200); // чекаємо паузу в наборі, щоб не слати запит на кожну літеру
    });
    input.addEventListener("focus", () => { if (box.innerHTML && input.value.trim()) setOpen(true); });
    input.addEventListener("keydown", (e) => {
        const count = items().length;
        if (e.key === "Enter") {
            e.preventDefault();
            executeSearch();
        } else if (e.key === "Escape") {
            setOpen(false);
        } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && count > 0) {
            e.preventDefault();
            setOpen(true);
            setActive(e.key === "ArrowDown" ? (active + 1) % count : (active <= 0 ? count : active) - 1);
        }
    });
    document.addEventListener("click", (e) => {
        if (!e.target.closest(".search-wrapper")) setOpen(false);
    });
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
        <p style="color: var(--text-gray); margin: 15px 0; font-size: 14px;">
            Плей-оф турніру <strong>${escapeHtml(tournament)}</strong>:
        </p>
        <div class="bracket-container">
            <div class="bracket-round">
                <div class="round-title">Півфінали</div>
                ${matchHtml(bracket.semi1)}
                ${matchHtml(bracket.semi2)}
            </div>
            <div style="color: var(--line); font-weight: bold;">&rarr;</div>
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
                        <td style="${m.score1 > m.score2 ? "color: var(--win);" : ""}">${escapeHtml(m.team1)}</td>
                        <td style="text-align: center; font-weight: bold; white-space: nowrap;">${m.score1}:${m.score2}</td>
                        <td style="${m.score2 > m.score1 ? "color: var(--win);" : ""}">${escapeHtml(m.team2)}</td>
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
            <div style="text-align: center; width: 100%; color: var(--text-gray); padding: 20px;">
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

// Посилання з пошуку: tournaments.html?open=Назва одразу відкриває турнір
document.addEventListener("DOMContentLoaded", () => {
    const name = new URLSearchParams(window.location.search).get("open");
    if (name) openTournamentModal(name);
});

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
        <a class="card" href="history.html?team=${encodeURIComponent(player.nickname)}">
            <h3>${escapeHtml(player.nickname)}</h3>
            ${infoLine("Роль", player.role)}
            ${infoLine("Команда", player.team)}
            <span class="card-more">Матчі команди &rarr;</span>
        </a>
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
