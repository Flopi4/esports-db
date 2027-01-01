// ============================================================
// Адреси сайту й API
// ============================================================
// Стара адреса на GitHub Pages віддає лише сторінки, без API, тому веде на справжній сайт
const LIVE_SITE = "https://dotabase.onrender.com";
if (window.location.hostname.endsWith(".github.io")) {
    const page = window.location.pathname.split("/").pop();
    window.location.replace(`${LIVE_SITE}/${page}${window.location.search}`);
}

// Локально сторінки відкриває Live Server (порт 5500), а API працює на порту 8000 того самого хоста:
// з іншим хостом браузер не надішле cookie входу. На хостингу сторінки й API мають одну адресу.
const API_URL = window.location.port === "5500" ? `http://${window.location.hostname}:8000/api` : "/api";

async function apiGet(path) {
    return apiSend("GET", path);
}

async function apiSend(method, path, data) {
    const options = { method, credentials: "include" };
    if (data) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(data);
    }
    const response = await fetch(`${API_URL}${path}`, options);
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
    '<p class="message error">Не вдалося завантажити дані. ' +
    (API_URL === "/api" ? "Спробуйте оновити сторінку за хвилину." : "Перевірте, що бекенд запущений (uvicorn main:app --reload).") +
    "</p>";

// API віддає дату як РРРР-ММ-ДД, на сторінці показуємо ДД.ММ.РРРР
function formatDate(iso) {
    const [year, month, day] = String(iso).split("-");
    return `${day}.${month}.${year}`;
}

// ============================================================
// Спільні шматочки сторінок
// ============================================================
const teamUrl = (name) => `history.html?team=${encodeURIComponent(name)}`;
const playerUrl = (name) => `player.html?name=${encodeURIComponent(name)}`;
const compareUrl = (a, b) => `compare.html?${new URLSearchParams(Object.entries({ a, b }).filter(([, name]) => name))}`;
const matchUrl = (mapId) => `match.html?id=${mapId}`;
const heroUrl = (key) => `hero.html?key=${encodeURIComponent(key)}`;
const itemUrl = (key) => `item.html?key=${encodeURIComponent(key)}`;
const tournamentUrl = (name) => `tournaments.html?open=${encodeURIComponent(name)}`;

// OpenDota має різні команди з однаковою назвою, у базі до них дописано номер: "NaiLong #10121935".
// У таблицях номер лише заважає, тому показуємо його тільки в підказці
const shortName = (name) => String(name).replace(/ #\d{5,}$/, "");

function logoHtml(name, url, extraClass = "") {
    const letter = escapeHtml([...String(name).trim()][0]?.toUpperCase() ?? "?");
    return /^https:\/\//.test(url || "")
        ? `<img class="logo ${extraClass}" src="${escapeHtml(url)}" alt="" loading="lazy" data-letter="${letter}">`
        : `<span class="logo logo-empty ${extraClass}" aria-hidden="true">${letter}</span>`;
}

// Логотип не завантажився: замість нього перша літера назви
document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.letter) return;
    const span = document.createElement("span");
    span.className = `${img.className} logo-empty`;
    span.textContent = img.dataset.letter;
    img.replaceWith(span);
}, true);

function teamHtml(name, logo, extraClass = "") {
    return `<a class="team ${extraClass}" href="${teamUrl(name)}" title="${escapeHtml(name)}">
        ${logoHtml(name, logo)}<span>${escapeHtml(shortName(name))}</span></a>`;
}

const eventHtml = (m) => m.has_page
    ? `<a href="${tournamentUrl(m.tournament)}">${escapeHtml(m.tournament)}</a>`
    : escapeHtml(m.tournament);

const messageHtml = (text) => `<p class="message">${text}</p>`;

function panelHtml(title, body, side = "") {
    return `
        <section class="panel">
            <div class="panel-head"><h2>${title}</h2>${side ? `<div class="side">${side}</div>` : ""}</div>
            <div>${body}</div>
        </section>
    `;
}

const statHtml = (value, label, extra = "") =>
    `<div class="stat"><b>${value}</b><span class="muted small">${label}</span>${extra}</div>`;

// Значки позицій 1–5: меч, блискавка, щит, крилатий чобіт, серце. Колір дає клас p1–p5 довкола
const POSITION_ICONS = [
    "M21.6 2.4 21 7.7l-9 9L7.3 12l9-9zM5.6 10.9l7.5 7.5-1.7 1.7-7.5-7.5zM3.2 19.1l4-4 1.7 1.7-4 4zM5.5 20.4a1.9 1.9 0 1 1-3.8 0 1.9 1.9 0 0 1 3.8 0z",
    "M14 1.5 4 13.6h6.6L8.8 22.5 20 9.4h-7.2z",
    "M12 1.8 20.6 5v6.6c0 5.2-3.7 8.8-8.6 10.8-4.9-2-8.6-5.6-8.6-10.8V5zM13 4.9V19c3.4-1.8 5.2-4.2 5.2-7.4V6.8z",
    "M10 3h6.3v7.6c0 1.4.7 2.2 2.3 2.7 2.7.8 4.4 2 4.4 4.7v.8H10zM10 20h13v.5c0 .9-.6 1.5-1.5 1.5H11.2c-.7 0-1.2-.5-1.2-1.2zM8.7 5.5C5.5 6 2.6 4.9 1 3c0 2 .7 3.5 1.9 4.6-.6.1-1.1 0-1.5-.2.4 1.6 1.4 2.7 2.8 3.3-.4.1-.8.1-1.2 0 .7 1.8 2.9 3.2 5.7 3.3z",
    "M12 21.8C9.5 20 2 15 2 8.8c0-3.3 2.5-5.6 5.4-5.6 2 0 3.7 1.1 4.6 2.8.9-1.7 2.6-2.8 4.6-2.8 2.9 0 5.4 2.3 5.4 5.6 0 6.2-7.5 11.2-10 13zM10.8 8.2v2.5H8.3v2.4h2.5v2.5h2.4v-2.5h2.5v-2.4h-2.5V8.2z",
];
const positionIcon = (position) =>
    `<svg class="position-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${POSITION_ICONS[position - 1]}"/></svg>`;

const number = (value) => Number(value).toLocaleString("uk-UA");
const kdaRatio = (kills, deaths, assists) => ((kills + assists) / Math.max(deaths, 1)).toFixed(2);
const percent = (part, total) => total > 0 ? `${(100 * part / total).toFixed(1)}%` : "–";

// 1 матч, 2 матчі, 5 матчів
function plural(count, one, few, many) {
    const tens = count % 100, units = count % 10;
    if (tens >= 11 && tens <= 14) return many;
    return units === 1 ? one : units >= 2 && units <= 4 ? few : many;
}
const matchesCount = (count) => `${number(count)} ${plural(count, "матч", "матчі", "матчів")}`;

// Смужка: перемоги, нічиї, поразки
function barHtml({ wins, draws = 0, losses }) {
    const total = wins + draws + losses || 1;
    return `<div class="bar"><i style="width: ${100 * wins / total}%"></i>` +
        `<i class="d" style="width: ${100 * draws / total}%"></i>` +
        `<i class="l" style="width: ${100 * losses / total}%"></i></div>`;
}

// Результати, найновіший ліворуч: В виграш, Н нічия, П поразка
const RESULT = { W: ["В", "перемога"], D: ["Н", "нічия"], L: ["П", "поразка"] };
const formHtml = (form) => `<span class="form">${form.map(r =>
    `<i class="${r}" title="${RESULT[r][1]}">${RESULT[r][0]}</i>`).join("")}</span>`;
const resultOf = (own, other) => own > other ? "W" : own < other ? "L" : "D";

// Недограна серія (ще триває, або в OpenDota бракує її карт): не перемога, не поразка й не нічия
const UNFINISHED = "Серію ще не дограно, або в OpenDota бракує її карт";
const decided = (s) => s.wins + s.draws + s.losses;
const unfinishedText = (s) => s.total > decided(s)
    ? `, ще ${s.total - decided(s)} ${plural(s.total - decided(s), "недограний", "недограні", "недограних")}` : "";
const FORMATS = { 1: "Одна карта", 2: "Дві карти", 3: "Серія до 2 перемог", 5: "Серія до 3 перемог" };

function dayLabel(iso) {
    const date = new Date(`${iso}T00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const text = date.toLocaleDateString("uk-UA", {
        day: "numeric", month: "long",
        ...(date.getFullYear() !== today.getFullYear() && { year: "numeric" }),
    });
    const daysAgo = Math.round((today - date) / 86400000);
    return daysAgo === 0 ? `Сьогодні, ${text}` : daysAgo === 1 ? `Вчора, ${text}` : text;
}

function matchHtml(m, showEvent) {
    const side = (own, other) => !m.finished || own === other ? "" : own > other ? "won" : "lost";
    const hint = [FORMATS[m.best_of] && `${FORMATS[m.best_of]} (Bo${m.best_of})`, !m.finished && UNFINISHED].filter(Boolean).join(". ");
    // У демо-даних карт немає, тому й сторінки матчу теж
    const tag = m.map_id ? `a href="${matchUrl(m.map_id)}" aria-label="Матч ${escapeHtml(shortName(m.team1))} – ${escapeHtml(shortName(m.team2))}, ${m.score1}:${m.score2}"` : "span";
    return `
        <div class="match${showEvent ? "" : " no-event"}">
            ${teamHtml(m.team1, m.logo1, `left ${side(m.score1, m.score2)}`)}
            <${tag} class="score${m.finished ? "" : " unfinished"}"${hint && ` title="${hint}"`}>${m.score1}:${m.score2}</${m.map_id ? "a" : "span"}>
            ${teamHtml(m.team2, m.logo2, side(m.score2, m.score1))}
            ${showEvent ? `<span class="event">${eventHtml(m)}</span>` : ""}
        </div>
    `;
}

// Матчі, згруповані за днями
function matchListHtml(matches, showEvent = true) {
    let day = null;
    return matches.map(m => {
        const header = m.date !== day ? `<div class="day">${escapeHtml(dayLabel(m.date))}</div>` : "";
        day = m.date;
        return header + matchHtml(m, showEvent);
    }).join("") || messageHtml("Матчів поки немає.");
}

function tournamentRowHtml(t) {
    const details = [
        t.first_day && `${formatDate(t.first_day)} – ${formatDate(t.last_day)}`,
        t.location, !t.first_day && t.discipline,
    ].filter(Boolean).map(escapeHtml).join(" · ");
    const side = t.prize
        ? `<span class="gold">${escapeHtml(t.prize)}</span>`
        : t.matches ? `<span class="muted small">${matchesCount(t.matches)}</span>` : "";
    return `
        <a class="row" href="${tournamentUrl(t.name)}">
            <span class="grow">${escapeHtml(t.name)}<br><span class="muted small">${details}</span></span>${side}
        </a>
    `;
}

const playerRowHtml = (p, current) => `
    <a class="row${p.nickname === current ? " current" : ""}" data-nick="${escapeHtml(p.nickname.toLowerCase())}"
        data-role="${escapeHtml(p.role || "")}" href="${playerUrl(p.nickname)}">
        ${logoHtml(p.nickname, p.avatar_url, "avatar")}
        <span class="grow">${escapeHtml(p.nickname)}</span>
        ${p.role ? `<span class="role">${escapeHtml(p.role)}</span>` : ""}
    </a>
`;

function teamsTableHtml(teams) {
    const rated = teams.some(t => t.rating);
    return `
        <table>
            <thead><tr>
                <th>#</th><th>Команда</th>
                ${rated ? '<th class="num" title="Рейтинг OpenDota">Рейтинг</th>' : '<th class="opt">Регіон</th>'}
                <th class="num opt">Матчі</th><th class="num opt">В – Н – П</th><th class="num">Вінрейт</th>
                <th class="opt" title="Останні 5 матчів, найновіший ліворуч">Форма</th>
            </tr></thead>
            <tbody>${teams.map((t, i) => `
                <tr>
                    <td class="muted">${i + 1}</td>
                    <td>${teamHtml(t.name, t.logo_url)}</td>
                    ${rated
                        ? `<td class="num gold"><b>${t.rating ? Math.round(t.rating) : "–"}</b></td>`
                        : `<td class="opt muted">${escapeHtml(t.region || "–")}</td>`}
                    <td class="num opt">${t.total}</td>
                    <td class="num opt"><span class="win">${t.wins}</span> – ${t.draws} – <span class="loss">${t.losses}</span></td>
                    <td class="num">${percent(t.wins, decided(t))}${barHtml(t)}</td>
                    <td class="opt">${formHtml(t.form)}</td>
                </tr>`).join("")}
            </tbody>
        </table>
    `;
}

// ============================================================
// Завантаження сторінок
// ============================================================
// Заповнює контейнер, якщо він є на цій сторінці. render може бути асинхронним
async function fillPage(id, render) {
    const container = document.getElementById(id);
    if (!container) return;
    try {
        container.innerHTML = await render();
    } catch (error) {
        console.error(error);
        container.innerHTML = API_ERROR_HTML;
    }
}

// Головна. Лічильники й мета спершу показують порожні місця такої самої висоти, щоб сторінка під ними не стрибала
const homeCountersHtml = (counts = {}) => [
    ["matches", "матч", "матчі", "матчів"], ["teams", "команда", "команди", "команд"],
    ["tournaments", "турнір", "турніри", "турнірів"], ["players", "гравець", "гравці", "гравців"],
].map(([key, ...forms]) => statHtml(key in counts ? number(counts[key]) : "–", plural(counts[key] ?? 0, ...forms))).join("");

async function homeStatsHtml() {
    document.getElementById("homeStats").innerHTML = homeCountersHtml();
    const { source, last_sync, counts } = await apiGet("/status");
    const updated = last_sync
        ? new Date(last_sync * 1000).toLocaleString("uk-UA", { dateStyle: "short", timeStyle: "short" })
        : "ще не було";
    document.getElementById("dataStatus").textContent =
        source === "demo" ? "Демонстраційні дані" : `Дані OpenDota, оновлено ${updated}`;
    return homeCountersHtml(counts);
}

const EMPTY_META = {
    positions: ["Керрі", "Мід", "Хардлейн", "Софт-сапорт", "Фул-сапорт"].map(name => ({ name, heroes: Array(5).fill(null) })),
    bans: Array(6).fill(null),
};

// Мета: кого команди беруть на кожній позиції та кого банять
function metaHtml({ patch, since, maps, drafts, positions, bans }) {
    const share = (part, total) => `${Math.round(100 * part / total)}%`;
    const portrait = (h) => `<img src="${escapeHtml(h.img)}" alt="" width="256" height="144">`;
    const pickHtml = (h, i, [first]) => h ? `
        <a class="meta-hero" href="${heroUrl(h.key)}" title="${escapeHtml(h.name)}: ${number(h.games)} ${plural(h.games, "карта", "карти", "карт")} із ${number(maps)}, виграно ${number(h.wins)}">
            ${portrait(h)}
            <div><b>${escapeHtml(h.name)}</b><small class="muted">вінрейт ${share(h.wins, h.games)}</small>
                <i style="--part: ${share(h.games, first.games)}"></i></div>
            <strong>${share(h.games, maps)}</strong>
        </a>` : '<div class="meta-hero"></div>';
    const banHtml = (h) => h ? `
        <a href="${heroUrl(h.key)}" title="${escapeHtml(h.name)}: забанено ${number(h.bans)} ${plural(h.bans, "раз", "рази", "разів")} за ${number(drafts)} карт">
            ${portrait(h)}<span>${escapeHtml(h.name)}</span><b>${share(h.bans, drafts)}</b>
        </a>` : "<div></div>";
    const counted = maps ? `${number(maps)} ${plural(maps, "турнірна карта", "турнірні карти", "турнірних карт")} з ${
        new Date(since * 1000).toLocaleDateString("uk-UA", { day: "numeric", month: "long" })}` : "Рахую турнірні карти...";
    return `
        <section class="panel meta">
            <div class="panel-head"><h2>Мета ${patch ? `патча ${escapeHtml(patch)}` : "турнірів"}</h2>
                <div class="side muted">Як часто команди беруть героя на цій позиції. ${counted}</div></div>
            <div class="meta-columns">${positions.map((p, i) =>
                `<div class="p${i + 1}"><h3>${positionIcon(i + 1)}${p.name}</h3>${p.heroes.map(pickHtml).join("")}</div>`).join("")}</div>
            ${bans.length ? `<div class="meta-bans"><h3>Найчастіше банять</h3>${bans.map(banHtml).join("")}</div>` : ""}
        </section>`;
}

async function homeMetaHtml() {
    document.getElementById("homeMeta").innerHTML = metaHtml(EMPTY_META);
    try {
        return metaHtml(await apiGet("/meta"));
    } catch (error) {
        console.error(error);
        return "";  // решта головної від мети не залежить
    }
}

// Список команд на головній потрібен двом блокам, а запит один
let teamsRequest = null;
const getTeams = () => teamsRequest ??= apiGet("/teams");

const homeTeamsHtml = async () =>
    panelHtml("Рейтинг команд", teamsTableHtml((await getTeams()).slice(0, 8)), allLink("teams.html", "Усі команди"));

async function homeRosterHtml() {
    const [leader] = await getTeams();
    if (!leader) return "";
    const { roster } = await apiGet(`/teams/${encodeURIComponent(leader.name)}`);
    return panelHtml("Склад лідера", roster.map(p => playerRowHtml(p)).join("") || messageHtml("Склад невідомий."),
        `<a class="link" href="${teamUrl(leader.name)}">${escapeHtml(leader.name)}</a>`);
}

const allLink = (href, text) => `<a class="link" href="${href}">${text}</a>`;

// Гравці, згруповані за командами
async function playersHtml() {
    const teams = new Map();
    for (const p of await apiGet("/players")) {
        if (!teams.has(p.team)) teams.set(p.team, []);
        teams.get(p.team).push(p);
    }
    setupPlayerFilter();
    return [...teams].map(([team, players]) => `
        <section class="panel" data-team="${escapeHtml(team.toLowerCase())}">
            <div class="panel-head">
                ${logoHtml(team, players[0].logo_url)}
                <h2><a href="${teamUrl(team)}">${escapeHtml(team)}</a></h2>
                ${players[0].rating ? `<div class="side gold" title="Рейтинг OpenDota">${Math.round(players[0].rating)}</div>` : ""}
            </div>
            <div>${players.map(p => playerRowHtml(p)).join("")}</div>
        </section>
    `).join("") || messageHtml("Гравців поки немає.");
}

function setupPlayerFilter() {
    const nick = document.getElementById("playerFilter");
    const role = document.getElementById("roleFilter");
    const empty = document.getElementById("playersEmpty");
    const apply = () => {
        const text = nick.value.trim().toLowerCase();
        let found = 0;
        for (const panel of document.querySelectorAll("#playersPage .panel")) {
            // Збіг із назвою команди показує весь її склад
            const wholeTeam = panel.dataset.team.includes(text);
            let visible = 0;
            for (const row of panel.querySelectorAll(".row")) {
                row.hidden = !((wholeTeam || row.dataset.nick.includes(text)) && (!role.value || row.dataset.role === role.value));
                if (!row.hidden) visible++;
            }
            panel.hidden = visible === 0;
            found += visible;
        }
        empty.hidden = found > 0;
    };
    nick.oninput = role.onchange = apply;
}

// ============================================================
// Турніри (tournaments.html): список або один турнір (?open=Назва)
// ============================================================
const ACTIVE_DAYS = 3;

async function tournamentsHtml() {
    const name = new URLSearchParams(window.location.search).get("open");
    if (name) return tournamentHtml(name);

    const list = await apiGet("/tournaments");
    const table = (items) => `<table>
        <thead><tr><th>Турнір</th><th>Дати матчів</th><th class="num">Матчі</th></tr></thead>
        <tbody>${items.map(t => `
            <tr>
                <td><a href="${tournamentUrl(t.name)}"><b>${escapeHtml(t.name)}</b></a></td>
                <td class="muted">${formatDate(t.first_day)} – ${formatDate(t.last_day)}</td>
                <td class="num">${t.matches}</td>
            </tr>`).join("")}
        </tbody></table>`;
    const head = `<div class="page-head"><h1>Турніри</h1><span class="muted">Турніри, де грали провідні команди</span></div>`;
    if (!list.some(t => t.last_day)) return head + panelHtml("Усі турніри", list.map(tournamentRowHtml).join(""));

    // OpenDota не каже, чи турнір завершено, тому дивимося на дату останнього матчу
    const edge = Date.now() - (ACTIVE_DAYS + 1) * 86400000;
    const active = list.filter(t => new Date(t.last_day) >= edge);
    const past = list.filter(t => new Date(t.last_day) < edge);
    return `${head}<div class="stack">
        ${active.length ? panelHtml("Грають зараз", table(active), `<span class="muted">матчі за останні ${ACTIVE_DAYS} дні</span>`) : ""}
        ${panelHtml("Раніше", table(past))}
    </div>`;
}

// Скільки матчів виграла й програла кожна команда турніру
function standings(matches) {
    const teams = new Map();
    const add = (name, logo, own, other) => {
        if (!teams.has(name)) teams.set(name, { name, logo, wins: 0, draws: 0, losses: 0 });
        teams.get(name)[{ W: "wins", D: "draws", L: "losses" }[resultOf(own, other)]] += 1;
    };
    for (const m of matches.filter(m => m.finished)) {
        add(m.team1, m.logo1, m.score1, m.score2);
        add(m.team2, m.logo2, m.score2, m.score1);
    }
    return [...teams.values()].sort((a, b) => b.wins - a.wins || a.losses - b.losses || a.name.localeCompare(b.name));
}

function bracketHtml(b) {
    const team = (name, own, other) =>
        `<div class="${own > other ? "won" : ""}"><span>${escapeHtml(name)}</span><span>${escapeHtml(own)}</span></div>`;
    const match = (m) => `<div class="bracket-match">${team(m.t1, m.s1, m.s2)}${team(m.t2, m.s2, m.s1)}</div>`;
    return `
        <div class="bracket">
            <div class="bracket-round"><span class="muted small">Півфінали</span>${match(b.semi1)}${match(b.semi2)}</div>
            <span class="muted">&rarr;</span>
            <div class="bracket-round"><span class="muted small">Гранд-фінал</span>${match(b.final)}</div>
        </div>
    `;
}

async function tournamentHtml(name) {
    const crumbs = `<p class="crumbs"><a class="link" href="tournaments.html">Турніри</a> / ${escapeHtml(name)}</p>`;
    let t;
    try {
        t = await apiGet(`/tournaments/${encodeURIComponent(name)}`);
    } catch (error) {
        if (error.message !== "API 404") throw error;
        return crumbs + messageHtml("Такого турніру в базі немає.");
    }
    document.title = `${t.name} | DOTABASE`;

    const teams = standings(t.matches);
    const last = t.matches[0], first = t.matches[t.matches.length - 1];
    const stats = [
        first && statHtml(`${formatDate(first.date)} – ${formatDate(last.date)}`, "дати матчів"),
        t.matches.length && statHtml(number(t.matches.length), plural(t.matches.length, "матч", "матчі", "матчів")),
        teams.length && statHtml(teams.length, plural(teams.length, "команда", "команди", "команд")),
        t.location && statHtml(escapeHtml(t.location), "місце"),
        t.prize && statHtml(`<span class="gold">${escapeHtml(t.prize)}</span>`, "призовий фонд"),
    ].filter(Boolean).join("");

    const main = [
        t.bracket && panelHtml("Плей-оф", bracketHtml(t.bracket)),
        t.matches.length && panelHtml("Матчі", matchListHtml(t.matches, false)),
    ].filter(Boolean).join("") || panelHtml("Матчі", messageHtml("Матчів цього турніру в базі немає."));

    const side = [
        t.distribution.length && panelHtml("Призові", `<table><tbody>${t.distribution.map(d => `
            <tr><td class="muted">${escapeHtml(d.place)}</td><td>${escapeHtml(d.team)}</td><td class="num gold">${escapeHtml(d.cash)}</td></tr>
        `).join("")}</tbody></table>`),
        teams.length && panelHtml("Команди", `<table>
            <thead><tr><th>Команда</th><th class="num">В – Н – П</th></tr></thead>
            <tbody>${teams.map(s => `
                <tr><td>${teamHtml(s.name, s.logo)}</td>
                <td class="num"><span class="win">${s.wins}</span> – ${s.draws} – <span class="loss">${s.losses}</span></td></tr>
            `).join("")}</tbody></table>`, '<span class="muted">за кількістю перемог</span>'),
    ].filter(Boolean).join("");

    return `
        ${crumbs}
        <div class="profile"><div class="grow"><h1>${escapeHtml(t.name)}</h1><span class="muted">${escapeHtml(t.discipline)}</span></div></div>
        <div class="stats">${stats}</div>
        <div class="layout"><div class="stack">${main}</div><div class="stack">${side}</div></div>
    `;
}

// ============================================================
// Сторінка команди або гравця (history.html?team=Назва)
// ============================================================
const MATCHES_STEP = 25;

// Результат, з якого відкривається сторінка матчу
const resultLinkHtml = (mapId, kind, text, title = "Деталі матчу") => mapId
    ? `<a class="result ${kind}" href="${matchUrl(mapId)}" title="${title}">${text}</a>`
    : `<span class="result ${kind}">${text}</span>`;

const teamMatchRowHtml = (m) => `
    <tr>
        <td class="muted small">${escapeHtml(formatDate(m.date))}</td>
        <td>${resultLinkHtml(m.map_id, m.outcome || "unfinished", `${m.score_for}:${m.score_against}`, m.outcome ? undefined : UNFINISHED)}</td>
        <td>${teamHtml(m.opponent, m.opponent_logo)}</td>
        <td class="muted opt">${eventHtml(m)}</td>
    </tr>
`;

function teamTournamentsHtml(matches) {
    const events = new Map(); // матчі йдуть від найновіших, тож і турніри теж
    for (const m of matches) {
        if (!events.has(m.tournament)) events.set(m.tournament, { ...m, wins: 0, draws: 0, losses: 0 });
        if (m.outcome) events.get(m.tournament)[{ W: "wins", D: "draws", L: "losses" }[m.outcome]] += 1;
    }
    return [...events.values()].slice(0, 8).map(e => `
        <div class="row">
            <span class="grow">${eventHtml(e)}</span>
            <span class="num"><span class="win">${e.wins}</span> – ${e.draws} – <span class="loss">${e.losses}</span></span>
        </div>
    `).join("");
}

async function teamPageHtml() {
    const name = new URLSearchParams(window.location.search).get("team");
    if (!name) return messageHtml('Команду не вибрано. <a class="link" href="teams.html">Усі команди</a>');

    // Сітки є лише в турнірів із демо-даних. Запит одразу, щоб не чекати двічі
    const bracketsRequest = apiGet(`/teams/${encodeURIComponent(name)}/brackets`).catch(() => []);
    let data;
    try {
        data = await apiGet(`/entities/${encodeURIComponent(name)}/matches`);
    } catch (error) {
        if (error.message !== "API 404") throw error;
        return messageHtml(`«${escapeHtml(name)}» немає в базі. <a class="link" href="teams.html">Усі команди</a>`);
    }

    if (data.kind === "player") {  // старі посилання на гравців
        window.location.replace(playerUrl(data.name));
        return messageHtml("Завантаження...");
    }

    const title = shortName(data.name);
    document.title = `${title} | DOTABASE`;
    document.querySelector(`.nav-links a[href="teams.html"]`)?.classList.add("active");

    const brackets = await bracketsRequest;
    const subtitle = [data.region, "Dota 2"].filter(Boolean).map(escapeHtml).join(" · ");
    const recent = data.matches.map(m => m.outcome).filter(Boolean).slice(0, 10);

    const stats = [
        data.rating && statHtml(`<span class="gold">${Math.round(data.rating)}</span>`,
            `рейтинг OpenDota${data.rank ? `, ${data.rank} місце` : ""}`),
        statHtml(number(data.total), `${plural(data.total, "матч", "матчі", "матчів")} у базі`),
        statHtml(percent(data.wins, decided(data)), "вінрейт", barHtml(data)),
        statHtml(`<span class="win">${data.wins}</span> – ${data.draws} – <span class="loss">${data.losses}</span>`,
            `перемоги, нічиї, поразки${unfinishedText(data)}`),
    ].filter(Boolean).join("");

    const more = data.matches.length > MATCHES_STEP
        ? `<button class="show-more" type="button" id="moreMatches">Показати ще</button>` : "";
    const matches = data.matches.length
        ? `<table>
               <thead><tr><th>Дата</th><th>Рахунок</th><th>Суперник</th><th class="opt">Турнір</th></tr></thead>
               <tbody id="teamMatches">${data.matches.slice(0, MATCHES_STEP).map(teamMatchRowHtml).join("")}</tbody>
           </table>${more}`
        : messageHtml("Матчів у базі поки немає.");

    const user = await currentUser;

    // Кнопки з'являться на сторінці після повернення з цієї функції
    let shown = MATCHES_STEP;
    document.getElementById("teamPage").onclick = (e) => {
        if (e.target.id === "favorite") toggleFavorite(e.target, user, "favorites", data.team);
        if (e.target.id !== "moreMatches") return;
        document.getElementById("teamMatches").insertAdjacentHTML("beforeend",
            data.matches.slice(shown, shown + MATCHES_STEP).map(teamMatchRowHtml).join(""));
        shown += MATCHES_STEP;
        if (shown >= data.matches.length) e.target.remove();
    };

    return `
        <p class="crumbs"><a class="link" href="teams.html">Команди</a> / ${escapeHtml(title)}</p>
        <div class="profile">
            ${logoHtml(data.team, data.logo_url, "big")}
            <div class="grow"><h1>${escapeHtml(title)}</h1><span class="muted">${subtitle}</span></div>
            ${recent.length ? `<div><p class="muted small" style="margin-bottom: 4px;">Форма, найновіший матч ліворуч</p>${formHtml(recent)}</div>` : ""}
            ${favoriteButtonHtml(user, "favorites", data.team)}
        </div>
        <div class="stats">${stats}</div>
        <div class="layout">
            <div class="stack">
                ${panelHtml("Матчі", matches, allLink(`matches.html?team=${encodeURIComponent(data.team)}`, "Відібрати за умовами"))}
            </div>
            <div class="stack">
                ${data.roster.length || data.rank ? panelHtml("Склад", data.roster.map(p => playerRowHtml(p)).join("")
                    + (data.roster.length < 5 && data.rank ? messageHtml(`${data.roster.length ? "Решта складу невідома" : "Склад зараз невідомий"}:
                        гравці, які виходили на останній матч, уже в інших командах.`) : "")) : ""}
                ${brackets.map(b => panelHtml(`Плей-оф: ${escapeHtml(b.tournament)}`, bracketHtml(b.bracket))).join("")}
                ${data.matches.length ? panelHtml("Останні турніри", teamTournamentsHtml(data.matches), '<span class="muted">В – Н – П</span>') : ""}
            </div>
        </div>
    `;
}

// ============================================================
// Акаунт: кнопка в шапці, профіль (profile.html), улюблені команди
// ============================================================
const currentUser = apiGet("/me").catch(() => null); // null: не увійшли або сервер недоступний

function showUserLink(user) {
    const link = document.getElementById("userLink");
    if (!link) return;
    link.innerHTML = user
        ? `${logoHtml(user.name || "П", user.avatar_url, "avatar")}<span>${escapeHtml(user.name || "Профіль")}</span>`
        : "Увійти";
}

document.addEventListener("DOMContentLoaded", async () => showUserLink(await currentUser));

// list: "favorites" (команди) або "favorite_players"
function favoriteButtonHtml(user, list, name) {
    if (!user) return "";
    const added = user[list].includes(name);
    return `<button class="btn ghost" type="button" id="favorite" aria-pressed="${added}">${
        added ? "★ В улюблених" : "☆ В улюблені"}</button>`;
}

async function toggleFavorite(button, user, list, name) {
    const added = user[list].includes(name);
    button.disabled = true;
    try {
        await apiSend(added ? "DELETE" : "PUT", `/me/${list.replace("_", "-")}/${encodeURIComponent(name)}`);
        user[list] = added ? user[list].filter(other => other !== name) : [...user[list], name];
        button.outerHTML = favoriteButtonHtml(user, list, name);
    } catch (error) {
        console.error(error);
        button.disabled = false;
        button.textContent = "Не вдалося, спробуйте ще";
    }
}

const loginHtml = (failed) => `
    <section class="panel login-panel">
        <div class="panel-head"><h1>Мій профіль</h1></div>
        <div class="panel-body">
            ${failed ? '<p class="loss">Увійти не вдалося. Спробуйте ще раз.</p>' : ""}
            <p>Увійдіть через Steam, щоб побачити свою статистику в Dota 2: ранг, вінрейт, останні матчі та найкращих героїв.
               Також можна зберігати улюблені команди.</p>
            <p class="muted small">Пароль ви вводите лише на сайті Steam. DOTABASE отримує тільки ваш публічний Steam ID.</p>
            <p><a class="btn" href="${API_URL}/auth/steam/login">Увійти через Steam</a></p>
        </div>
    </section>
`;

function timeAgo(seconds) {
    const format = new Intl.RelativeTimeFormat("uk", { numeric: "auto" });
    const minutes = Math.round((seconds - Date.now() / 1000) / 60);
    if (minutes > -60) return format.format(minutes, "minute");
    if (minutes > -60 * 24) return format.format(Math.round(minutes / 60), "hour");
    if (minutes > -60 * 24 * 30) return format.format(Math.round(minutes / 60 / 24), "day");
    return new Date(seconds * 1000).toLocaleDateString("uk-UA");
}

function clock(seconds) {
    const total = Math.round(seconds); // спершу округлення, щоб 39:59.7 було 40:00, а не 39:00
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

const heroHtml = (hero) => `
    <span class="team">
        ${hero.img ? `<img class="hero" src="${escapeHtml(hero.img)}" alt="" loading="lazy" data-letter="${escapeHtml(hero.name[0])}">` : ""}
        ${hero.key ? `<a href="${heroUrl(hero.key)}">${escapeHtml(hero.name)}</a>` : `<span>${escapeHtml(hero.name)}</span>`}
    </span>`;

const wonClass = (won) => won === null ? "D" : won ? "W" : "L";

function myMatchesHtml(matches) {
    return `<table>
        <thead><tr>
            <th>Герой</th><th>Результат</th><th class="num" title="Вбивства / смерті / допомоги">K / D / A</th>
            <th class="num opt" title="Золото за хвилину">GPM</th><th class="num opt" title="Досвід за хвилину">XPM</th>
            <th class="opt">Режим</th><th class="num opt">Тривалість</th><th class="num">Коли</th>
        </tr></thead>
        <tbody>${matches.map(m => `
            <tr>
                <td>${heroHtml(m.hero)}</td>
                <td><span class="result ${wonClass(m.won)}">${m.won === null ? "–" : m.won ? "В" : "П"}</span></td>
                <td class="num"><span class="win">${m.kills}</span> / <span class="loss">${m.deaths}</span> / ${m.assists}</td>
                <td class="num opt">${m.gold_per_min ?? "–"}</td>
                <td class="num opt">${m.xp_per_min ?? "–"}</td>
                <td class="muted opt">${escapeHtml(m.mode)}</td>
                <td class="num opt">${clock(m.duration)}</td>
                <td class="num muted small when">${escapeHtml(timeAgo(m.started_at))}</td>
            </tr>`).join("")}
        </tbody></table>`;
}

function myHeroesHtml(heroes) {
    return `<table>
        <thead><tr><th>Герой</th><th class="num">Матчі</th><th class="num">Вінрейт</th></tr></thead>
        <tbody>${heroes.map(h => `
            <tr>
                <td>${heroHtml(h)}</td>
                <td class="num">${number(h.games)}</td>
                <td class="num">${percent(h.wins, h.games)}<div class="bar short"><i style="width: ${100 * h.wins / h.games}%"></i></div></td>
            </tr>`).join("")}
        </tbody></table>`;
}

function averagesHtml(a) {
    const rows = [
        ["Вбивства / смерті / допомоги", a.kills !== undefined && [a.kills, a.deaths, a.assists].map(v => v.toFixed(1)).join(" / ")],
        ["Золото за хвилину", a.gold_per_min !== undefined && Math.round(a.gold_per_min)],
        ["Досвід за хвилину", a.xp_per_min !== undefined && Math.round(a.xp_per_min)],
        ["Добиті кріпи", a.last_hits !== undefined && Math.round(a.last_hits)],
        ["Шкода героям", a.hero_damage !== undefined && number(Math.round(a.hero_damage))],
        ["Тривалість матчу", a.duration !== undefined && clock(a.duration)],
    ];
    return rows.filter(([, value]) => value !== false).map(([label, value]) =>
        `<div class="row"><span class="grow muted">${label}</span><b class="num">${value}</b></div>`).join("");
}

function favoritesHtml({ teams, players, matches }) {
    const list = teams.map(t => `
        <a class="row" href="${teamUrl(t.name)}">
            ${logoHtml(t.name, t.logo_url)}<span class="grow">${escapeHtml(shortName(t.name))}</span>
        </a>`).join("")
        || messageHtml('Поки порожньо. Відкрийте <a class="link" href="teams.html">команду</a> й натисніть «В улюблені».');
    return panelHtml("Улюблені команди", list)
        + (players.length ? panelHtml("Улюблені гравці", players.map(p => playerRowHtml(p)).join("")) : "")
        + (matches.length ? panelHtml("Матчі улюблених", `<div class="compact">${matchListHtml(matches)}</div>`) : "");
}

const NO_MATCHES_HTML = messageHtml(`OpenDota поки не бачить ваших матчів. У Dota 2 відкрийте Налаштування → Спільнота
    й увімкніть «Expose Public Match Data» (відкриті дані матчів), а потім натисніть «Оновити».`);

// Табличка позиції: коло з вінрейтом, три найчастіші герої та середні показники
function positionHtml(p, position) {
    const a = p.averages;
    const winrate = p.wins + p.losses ? p.wins / (p.wins + p.losses) : 0;
    const round = (value) => value === undefined ? "–" : number(Math.round(value));
    const tiles = [
        ["gold", round(a.gold_per_min), "золото/хв"], ["xp", round(a.xp_per_min), "досвід/хв"], ["hits", round(a.last_hits), "кріпи"],
        ["damage", round(a.hero_damage), "шкода"], ["length", a.duration === undefined ? "–" : clock(a.duration), "тривалість"],
        ["kills", a.kills === undefined ? "–" : a.kills.toFixed(1), "вбивства"],
    ];
    return `
        <section class="panel position p${position}">
            <div class="position-head">
                <svg viewBox="0 0 64 64" role="img" aria-label="Вінрейт ${percent(p.wins, p.wins + p.losses)}">
                    <circle cx="32" cy="32" r="27"/>
                    <circle class="part" cx="32" cy="32" r="27" pathLength="100" stroke-dasharray="${(100 * winrate).toFixed(1)} 100"/>
                    <text x="32" y="37" text-anchor="middle">${p.games ? `${Math.round(100 * winrate)}%` : "–"}</text>
                </svg>
                <div><h2>${p.name}</h2>
                    <span class="muted">${p.games ? matchesCount(p.games) : "матчів не знайдено"}</span>
                    ${p.games ? `<b title="Вбивства / смерті / допомоги"><span class="win">${a.kills?.toFixed(1)}</span> / <span class="loss">${a.deaths?.toFixed(1)}</span> / ${a.assists?.toFixed(1)}</b>` : ""}
                </div>
            </div>
            ${p.games ? `
            <div class="position-heroes">${p.heroes.map(h => `
                <a href="${heroUrl(h.key)}" title="${escapeHtml(h.name)}: ${matchesCount(h.games)}, вінрейт ${percent(h.wins, h.wins + h.losses)}">
                    <img src="${escapeHtml(h.img)}" alt="" loading="lazy" width="256" height="144">
                    <span>${escapeHtml(h.name)}</span><small class="muted">${number(h.games)} · ${percent(h.wins, h.wins + h.losses)}</small>
                </a>`).join("")}</div>
            <div class="position-tiles">${tiles.map(([kind, value, label]) =>
                `<div><b class="${kind}">${value}</b><span class="muted">${label}</span></div>`).join("")}</div>` : ""}
        </section>`;
}

// Середнє за кожну з п'яти позицій: окремі таблички під загальною
async function setupMyPositions() {
    const box = document.getElementById("myPositions");
    if (!box) return;
    let data;
    try {
        data = await apiGet("/me/positions");
    } catch (error) {
        console.error(error);
        box.innerHTML = '<p class="message panel">Середнє за позиціями зараз недоступне: OpenDota не відповідає.</p>';
        return;
    }
    box.innerHTML = data.positions.map((p, i) => positionHtml(p, i + 1)).join("")
        + `<p class="muted small">Позицію визначено за лінією та фармом у ${number(data.known)} з ${number(data.total)} матчів.
            Решта: OpenDota не знає лінії або режим незвичайний, як-от Turbo.</p>`;
}

const filterHtml = (name, label, options) => `
    <div class="drop"><select name="${name}" aria-label="${label}" disabled hidden>${options.map(([value, text]) =>
        `<option value="${value}">${text}</option>`).join("")}</select></div>`;

const myFiltersHtml = `
    <form class="my-filters" id="myFilters" aria-label="Фільтри моїх матчів">
        <label class="switch"><input type="checkbox" name="noturbo" disabled><i></i><span>Без Turbo</span></label>
        ${filterHtml("days", "Період", [["", "Увесь час"], ["7", "7 днів"], ["30", "1 місяць"], ["90", "3 місяці"],
            ["180", "6 місяців"], ["365", "12 місяців"], ["custom", "Свої дати"]])}
        ${filterHtml("hero", "Герой", [["", "Усі герої"]])}
        ${filterHtml("position", "Позиція", [["", "Усі позиції"]])}
        ${filterHtml("mode", "Режим", [["", "Усі режими"]])}
        ${filterHtml("result", "Результат", [["", "Усі результати"], ["win", "Перемоги"], ["loss", "Поразки"]])}
        <div class="my-dates" hidden><label>Від <input type="date" name="from"></label><label>До <input type="date" name="to"></label></div>
    </form>
    <div class="my-summary"><p class="muted" id="mySummary" aria-live="polite">Завантажую всю історію матчів...</p>
        <button class="drop-reset" type="reset" form="myFilters" hidden>Скинути фільтри</button></div>`;

// Кнопка з віконцем замість звичайного списку. Вибране зберігає прихований select.
// search: підказка для поля пошуку у віконці. Повертає функцію, що оновлює напис на кнопці
function setupDropdown(select, search = "") {
    const label = select.getAttribute("aria-label");
    const id = `drop-${select.name}`;
    select.insertAdjacentHTML("afterend", `
        <button class="drop-button" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}"><span></span><i></i></button>
        <div class="drop-box" hidden>
            ${search ? `<input type="text" placeholder="${search}" aria-label="${search}" autocomplete="off" spellcheck="false"
                role="combobox" aria-expanded="true" aria-controls="${id}">` : ""}
            <div class="drop-list" id="${id}" role="listbox" aria-label="${label}" tabindex="-1"></div>
        </div>`);
    const root = select.parentElement;
    const button = root.querySelector(".drop-button");
    const box = root.querySelector(".drop-box");
    const list = root.querySelector(".drop-list");
    const input = root.querySelector(".drop-box input");
    const target = input || list; // тут фокус, поки віконце відкрите
    const simple = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""); // «antimage» знаходить Anti-Mage
    let active = -1;

    // Точні скорочення (pa, qop), далі початок назви, слова всередині, неповні скорочення і збіг будь-де
    const rank = (name, query) => {
        const words = name.split(/[\s-]+/);
        const initials = simple(words.map(w => w[0]).join(""));
        const tails = words.map((_, i) => simple(words.slice(i).join("")));
        return [words.length > 1 && initials === query, tails[0].startsWith(query), tails.some(t => t.startsWith(query)),
            initials.startsWith(query), tails[0].includes(query)].indexOf(true);
    };
    const items = () => list.querySelectorAll(".drop-item");

    const show = () => {
        const text = select.selectedOptions[0]?.textContent ?? "";
        button.querySelector("span").textContent = text;
        button.setAttribute("aria-label", `${label}: ${text}`);
        button.classList.toggle("used", select.value !== "");
    };
    const setActive = (index) => {
        active = index;
        items().forEach((item, i) => {
            item.classList.toggle("active", i === index);
            if (i === index) item.scrollIntoView({ block: "nearest" });
        });
        if (index >= 0) target.setAttribute("aria-activedescendant", `${id}-${index}`);
        else target.removeAttribute("aria-activedescendant");
    };
    const render = (text = "") => {
        const query = simple(text);
        let found = [...select.options];
        if (query) found = found.filter(o => o.value).map(o => [rank(o.textContent, query), o]).filter(([order]) => order >= 0)
            .sort((a, b) => a[0] - b[0]).map(([, option]) => option);
        list.innerHTML = found.map((o, i) => `
            <div class="drop-item" id="${id}-${i}" role="option" aria-selected="${o.selected}" data-value="${escapeHtml(o.value)}">
                ${o.dataset.img ? `<img class="hero" src="${escapeHtml(o.dataset.img)}" alt="" loading="lazy">` : ""}
                <span>${markMatch(o.textContent, text.trim())}</span>
                ${o.dataset.games ? `<small>${number(Number(o.dataset.games))}</small>` : ""}
            </div>`).join("") || '<p class="drop-empty">Нічого не знайдено.</p>';
        list.scrollTop = 0;
        setActive(query ? (found.length ? 0 : -1) : found.findIndex(o => o.selected));
    };
    const close = (focus = false) => {
        if (box.hidden) return;
        box.hidden = true;
        button.setAttribute("aria-expanded", "false");
        if (focus) button.focus();
    };
    const open = () => {
        box.hidden = false;
        button.setAttribute("aria-expanded", "true");
        if (input) input.value = "";
        render();
        box.style.left = "0"; // біля правого краю екрана зсуваємо ліворуч
        box.style.left = `${Math.min(0, document.documentElement.clientWidth - 12 - box.getBoundingClientRect().right)}px`;
        target.focus({ preventScroll: true });
    };
    const choose = (item) => {
        const changed = select.value !== item.dataset.value;
        select.value = item.dataset.value;
        close(true);
        if (changed) select.dispatchEvent(new Event("change", { bubbles: true }));
    };

    button.addEventListener("click", () => box.hidden ? open() : close());
    button.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        open();
    });
    input?.addEventListener("input", () => render(input.value));
    input?.addEventListener("change", (e) => e.stopPropagation()); // саме набирання тексту фільтрів не змінює
    box.addEventListener("keydown", (e) => {
        const count = items().length;
        if (e.key === "Enter" || (e.key === " " && !input)) {
            e.preventDefault();
            if (items()[active]) choose(items()[active]);
        } else if (e.key === "Escape") close(true);
        else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && count) {
            e.preventDefault();
            setActive(e.key === "ArrowDown" ? (active + 1) % count : (active <= 0 ? count : active) - 1);
        }
    });
    list.addEventListener("mousedown", (e) => { if (e.target.closest(".drop-item")) e.preventDefault(); }); // фокус лишається на місці
    list.addEventListener("click", (e) => {
        const item = e.target.closest(".drop-item");
        if (item) choose(item);
    });
    root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) close(); });
    document.addEventListener("click", (e) => { if (!root.contains(e.target)) close(); });
    show();
    return show;
}

// Фільтри в профілі. Поки історія завантажується, у таблиці останні матчі зі статистики
async function setupMyMatches() {
    const form = document.getElementById("myFilters");
    if (!form) return;
    const list = document.getElementById("myMatches");
    const summary = document.getElementById("mySummary");
    const lists = ["days", "hero", "position", "mode", "result"];
    const keys = [...lists, "noturbo", "from", "to"];
    const fields = form.elements;
    const reset = document.querySelector(".drop-reset");
    const saved = new URLSearchParams(window.location.search);
    let matches = [];
    let request = 0; // відповіді на застарілі запити пропускаємо
    const showAll = lists.map(key => setupDropdown(form.elements[key], key === "hero" ? "Пошук героя" : ""));
    for (const button of form.querySelectorAll(".drop-button")) button.disabled = true; // до завантаження історії
    const valueOf = (key) => fields[key].type === "checkbox" ? (fields[key].checked ? "1" : "") : fields[key].value;

    const dayStart = (iso, plusDays = 0) => {
        const [year, month, day] = iso.split("-").map(Number);
        return Math.floor(new Date(year, month - 1, day + plusDays) / 1000); // північ за часом користувача
    };
    const apiQuery = () => {
        const query = new URLSearchParams({ offset: matches.length });
        for (const key of ["hero", "position", "mode", "result"]) if (valueOf(key)) query.set(key, valueOf(key));
        if (valueOf("noturbo")) query.set("turbo", "false");
        const days = fields.days.value;
        if (days === "custom") {
            if (fields.from.value) query.set("since", dayStart(fields.from.value));
            if (fields.to.value) query.set("until", dayStart(fields.to.value, 1));
        } else if (days) query.set("since", Math.floor(Date.now() / 1000) - days * 86400);
        return query;
    };

    const load = async (more = false) => {
        const current = ++request;
        if (!more) matches = [];
        try {
            const data = await apiGet(`/me/matches?${apiQuery()}`);
            if (current !== request) return null;
            matches.push(...data.matches);
            const a = data.averages;
            summary.innerHTML = data.total ? `Знайдено <b>${number(data.total)}</b> ${plural(data.total, "матч", "матчі", "матчів")}`
                + ` · вінрейт <b>${percent(data.wins, data.wins + data.losses)}</b>`
                + ` (<span class="win">${number(data.wins)}</span> – <span class="loss">${number(data.losses)}</span>)`
                + ` · у середньому <b>${[a.kills, a.deaths, a.assists].map(v => v.toFixed(1)).join(" / ")}</b>` : "";
            list.innerHTML = data.total ? myMatchesHtml(matches)
                + (matches.length < data.total ? '<div class="more"><button class="btn ghost" type="button">Показати ще</button></div>' : "")
                : messageHtml("За цими умовами матчів немає.");
            return data;
        } catch (error) {
            if (current !== request) return null;
            console.error(error);
            summary.textContent = "OpenDota зараз не відповідає, тому фільтри не працюють. Спробуйте за кілька хвилин.";
            return null;
        }
    };

    const showState = () => {
        for (const show of showAll) show();
        form.querySelector(".my-dates").hidden = fields.days.value !== "custom";
        reset.hidden = !keys.some(valueOf);
    };
    const apply = () => {
        showState();
        const used = keys.filter(key => valueOf(key) && (!["from", "to"].includes(key) || fields.days.value === "custom"));
        const query = new URLSearchParams(used.map(key => [key, valueOf(key)]));
        window.history.replaceState(null, "", query.size ? `?${query}` : window.location.pathname);
        return load();
    };

    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener("change", (e) => {
        // «Без Turbo» і режим Turbo виключають одне одного, лишаємо те, що вибрали останнім
        if (fields.noturbo.checked && fields.mode.value === "Turbo") {
            if (e.target === fields.mode) fields.noturbo.checked = false;
            else fields.mode.value = "";
        }
        apply();
    });
    form.addEventListener("reset", () => setTimeout(apply)); // поля очищуються після цієї події
    list.addEventListener("click", (e) => {
        if (!e.target.closest(".more button")) return;
        e.target.disabled = true;
        load(true);
    });

    const data = await load();
    if (!data) return;
    if (!data.heroes.length) {  // OpenDota не бачить жодного матчу, фільтрувати нічого
        form.hidden = true;
        summary.textContent = "";
        list.innerHTML = NO_MATCHES_HTML;
        return;
    }
    const addOptions = (key, options) => fields[key].insertAdjacentHTML("beforeend", options.map(o =>
        `<option value="${escapeHtml(String(o.key ?? o.name))}" data-games="${o.games}" data-img="${escapeHtml(o.img || "")}">${escapeHtml(o.name)}</option>`).join(""));
    addOptions("hero", data.heroes);
    addOptions("position", data.positions.filter(p => p.games));
    addOptions("mode", data.modes);
    form.querySelector(".switch").hidden = !data.modes.some(m => m.name === "Turbo");
    for (const field of form.querySelectorAll(":disabled")) field.disabled = false;
    for (const key of keys) {
        if (fields[key].type === "checkbox") { fields[key].checked = saved.has(key); continue; }
        fields[key].value = saved.get(key) ?? "";
        if (fields[key].selectedIndex === -1) fields[key].value = ""; // у посиланні невідоме значення
    }
    showState();
    if (!reset.hidden) apply();
}

async function profilePageHtml() {
    const failed = new URLSearchParams(window.location.search).get("login") === "failed";
    const user = await apiGet("/me");
    myProfile = null;
    if (!user) return loginHtml(failed);

    // Улюблені беремо з нашої бази, тож сторінка відкривається одразу. Статистику довантажує loadMyStats
    myProfile = { user, favorites: await apiGet("/me/favorites") };

    document.getElementById("profilePage").onclick = async (e) => {
        if (e.target.id === "logout") {
            await apiSend("POST", "/auth/logout");
            window.location.href = "profile.html";
        }
        if (e.target.id === "refreshStats") {
            e.target.disabled = true;
            e.target.textContent = "Оновлюю...";
            try {
                await apiSend("POST", "/me/refresh");
                loadMyStats();
            } catch (error) {
                e.target.textContent = error.message === "API 429" ? "Щойно оновлено" : "Не вдалося оновити";
            }
        }
    };
    return myProfileHtml();
}

let myProfile = null;
let statsRun = 0;       // після «Оновити» попереднє завантаження вже не потрібне
const STATS_ATTEMPTS = 5;
const STATS_RETRY = 35; // секунд між спробами, коли OpenDota не відповідає

// Спершу збережена копія, потім свіжі дані. Якщо немає ні того, ні іншого, пробуємо ще кілька разів
async function loadMyStats(attempt = 0, run = ++statsRun) {
    const get = (path) => apiGet(path).catch(error => { console.error(error); return null; });
    const show = (stats) => {
        if (run !== statsRun || !myProfile) return false;
        if (stats?.name && stats.fresh) {
            myProfile.user = { ...myProfile.user, name: stats.name, avatar_url: stats.avatar_url };
            showUserLink(myProfile.user);
        }
        document.getElementById("profilePage").innerHTML = myProfileHtml(stats, attempt);
        setupMyMatches();
        setupMyPositions();
        return true;
    };
    const stats = await get("/me/stats");
    if (!show(stats)) return;
    if (!stats) {
        if (attempt < STATS_ATTEMPTS) setTimeout(() => run === statsRun && loadMyStats(attempt + 1, run), STATS_RETRY * 1000);
        return;
    }
    if (stats.fresh) return;
    const newer = await get("/me/stats?wait=true");
    if (newer?.fresh) { show(newer); return; }
    const note = document.getElementById("myLoaded");
    if (note && run === statsRun) note.textContent = `OpenDota не відповідає, дані: ${timeAgo(stats.loaded_at)}`;
}

// stats: undefined, поки завантажуються, null, якщо не вдалося
function myProfileHtml(stats, attempt = 0) {
    const { user, favorites } = myProfile;
    const name = user.name || `Гравець ${user.account_id}`;
    const head = `
        <div class="profile">
            ${logoHtml(name, user.avatar_url, "big")}
            <div class="grow">
                <h1>${escapeHtml(name)}</h1>
                <span class="muted">${stats?.rank ? `<span class="gold">${escapeHtml(stats.rank)}</span> · ` : ""}Dota ID ${user.account_id}</span>
            </div>
            <div class="actions">
                <button class="btn ghost" type="button" id="refreshStats">Оновити</button>
                <button class="btn ghost" type="button" id="logout">Вийти</button>
            </div>
        </div>`;
    const side = favoritesHtml(favorites);
    if (!stats) {
        const text = stats === undefined ? '<p class="message">Завантажую статистику з OpenDota...</p>'
            : `<p class="message error">OpenDota, звідки сайт бере статистику, зараз не відповідає. ${attempt < STATS_ATTEMPTS
                ? "Сторінка сама спробує ще раз за пів хвилини." : "Спробуйте за кілька хвилин."}</p>`;
        return `${head}<div class="layout"><div>${panelHtml("Статистика", text)}</div><div class="stack">${side}</div></div>`;
    }

    const total = stats.wins + stats.losses;
    const recent = stats.matches.slice(0, 20).filter(m => m.won !== null);
    const recentWins = recent.filter(m => m.won).length;
    const tiles = total === 0 ? "" : `<div class="stats">
        ${statHtml(number(stats.total), plural(stats.total, "матч", "матчі", "матчів"))}
        ${statHtml(percent(stats.wins, total), "вінрейт за весь час", barHtml(stats))}
        ${statHtml(`<span class="win">${number(stats.wins)}</span> – <span class="loss">${number(stats.losses)}</span>`, "перемоги, поразки")}
        ${recent.length ? statHtml(percent(recentWins, recent.length), `вінрейт за останні ${recent.length}`,
            barHtml({ wins: recentWins, losses: recent.length - recentWins })) : ""}
        ${statHtml(stats.heroes_played, plural(stats.heroes_played, "герой зіграний", "герої зіграні", "героїв зіграно"))}
    </div>`;

    return `
        ${head}${tiles}
        <div class="layout">
            <div class="stack">
                ${panelHtml("Мої матчі", total || stats.matches.length
                    ? `${myFiltersHtml}<div id="myMatches">${myMatchesHtml(stats.matches)}</div>` : NO_MATCHES_HTML,
                    `<span class="muted" id="myLoaded">OpenDota, ${escapeHtml(timeAgo(stats.loaded_at))}${stats.fresh ? "" : ", оновлюю..."}</span>`)}
                ${stats.heroes.length ? panelHtml("Найчастіші герої", myHeroesHtml(stats.heroes)) : ""}
            </div>
            <div class="stack">
                ${side}
                ${total ? panelHtml("У середньому за матч", averagesHtml(stats.averages), '<span class="muted">усі матчі</span>')
                    + '<div class="stack positions" id="myPositions"><p class="message panel">Рахую середнє за позиціями...</p></div>' : ""}
            </div>
        </div>
    `;
}

// ============================================================
// Сторінка гравця (player.html?name=Нік)
// ============================================================
function playerMapsHtml(maps) {
    return `<table class="player-maps">
        <thead><tr>
            <th>Герой</th><th>Результат</th><th class="num" title="Вбивства / смерті / допомоги">K / D / A</th>
            <th class="num opt" title="Золото за хвилину">GPM</th><th class="num opt" title="Досвід за хвилину">XPM</th>
            <th>Суперник</th><th class="opt">Турнір</th><th class="num opt">Коли</th>
        </tr></thead>
        <tbody>${maps.map(m => `
            <tr>
                <td>${heroHtml(m.hero)}</td>
                <td>${resultLinkHtml(m.map_id, wonClass(m.won), m.won ? "В" : "П")}</td>
                <td class="num"><span class="win">${m.kills}</span> / <span class="loss">${m.deaths}</span> / ${m.assists}</td>
                <td class="num opt">${m.gold_per_min ?? "–"}</td>
                <td class="num opt">${m.xp_per_min ?? "–"}</td>
                <td>${teamHtml(m.opponent, m.opponent_logo)}</td>
                <td class="opt small">${eventHtml(m)}</td>
                <td class="num opt muted small">${escapeHtml(timeAgo(m.started_at))}</td>
            </tr>`).join("")}
        </tbody></table>`;
}

let playerPage = null;  // кого відкрито: статистику після показу сторінки довантажує loadPlayerStats

async function playerPageHtml() {
    const name = new URLSearchParams(window.location.search).get("name");
    if (!name) return messageHtml('Гравця не вибрано. <a class="link" href="players.html">Усі гравці</a>');
    const path = `/players/${encodeURIComponent(name)}`;
    // OpenDota може відповідати довго, тому запит іде одразу, а сторінка його не чекає
    const stats = apiGet(`${path}/stats`).catch(error => { console.error(error); return false; });
    let player;
    try {
        player = await apiGet(path);
    } catch (error) {
        if (error.message !== "API 404") throw error;
        return messageHtml(`Гравця «${escapeHtml(name)}» немає серед складів провідних команд. <a class="link" href="players.html">Усі гравці</a>`);
    }
    document.title = `${player.nickname} | DOTABASE`;
    document.querySelector('.nav-links a[href="players.html"]')?.classList.add("active");

    const user = await currentUser;
    document.getElementById("playerPage").onclick = (e) => {
        if (e.target.id === "favorite") toggleFavorite(e.target, user, "favorite_players", player.nickname);
    };
    // Збережена на сервері статистика приходить майже одразу, тоді показуємо сторінку за один раз
    const ready = await Promise.race([stats, new Promise(done => setTimeout(done, 400))]);
    playerPage = { player, user, stats, complete: ready !== undefined };
    return playerHtml(ready);
}

async function loadPlayerStats() {
    const stats = await playerPage.stats;
    if (!playerPage.complete) document.getElementById("playerPage").innerHTML = playerHtml(stats);
}

// stats: undefined, поки завантажується; false, якщо OpenDota не відповіла; null, якщо її не буває (демо-дані)
function playerHtml(stats) {
    const { player, user } = playerPage;
    const canFavorite = user && player.account_id;
    const head = `
        <p class="crumbs"><a class="link" href="players.html">Гравці</a> / ${escapeHtml(player.nickname)}</p>
        <div class="profile">
            ${logoHtml(player.nickname, player.avatar_url, "big avatar")}
            <div class="grow">
                <h1>${escapeHtml(player.nickname)}</h1>
                <div class="player-team">${teamHtml(player.team, player.logo_url)}${player.role ? `<span class="role">${escapeHtml(player.role)}</span>` : ""}</div>
            </div>
            ${player.account_id ? `<a class="btn ghost" href="${compareUrl(player.nickname)}">⇄ Порівняти</a>` : ""}
            ${canFavorite ? favoriteButtonHtml(user, "favorite_players", player.nickname) : ""}
        </div>`;
    const teammates = player.roster.length > 1
        ? panelHtml(`Склад ${escapeHtml(shortName(player.team))}`, player.roster.map(p => playerRowHtml(p, player.nickname)).join(""))
        : "";

    const total = stats ? stats.wins + stats.losses : 0;
    if (!total) {
        const text = stats === undefined ? messageHtml("Завантажую статистику з OpenDota...")
            : stats === false ? '<p class="message error">OpenDota зараз не відповідає. Спробуйте за кілька хвилин.</p>'
            : messageHtml(`Особистої статистики немає. <a class="link" href="${teamUrl(player.team)}">Матчі команди</a>`);
        return `${head}<div class="layout"><div>${panelHtml("Офіційні карти", text)}</div><div class="stack">${teammates}</div></div>`;
    }

    const a = stats.averages;
    const since = new Date(stats.since * 1000).toLocaleDateString("uk-UA", { timeZone: "UTC" });
    return `
        ${head}
        <div class="stats">
            ${statHtml(number(total), `${plural(total, "офіційна карта", "офіційні карти", "офіційних карт")} з ${since}`)}
            ${statHtml(percent(stats.wins, total), "вінрейт", barHtml(stats))}
            ${statHtml(`<span class="win">${stats.wins}</span> – <span class="loss">${stats.losses}</span>`, "перемоги, поразки")}
            ${statHtml(kdaRatio(a.kills, a.deaths, a.assists), "KDA: (вбивства + допомоги) / смерті")}
            ${statHtml(stats.heroes_played, plural(stats.heroes_played, "герой зіграний", "герої зіграні", "героїв зіграно"))}
        </div>
        <div class="layout">
            <div class="stack">
                ${panelHtml("Останні офіційні карти", playerMapsHtml(stats.matches),
                    `<span class="muted">OpenDota, ${escapeHtml(timeAgo(stats.loaded_at))}</span>`)}
                ${panelHtml("Найчастіші герої", myHeroesHtml(stats.heroes))}
            </div>
            <div class="stack">
                ${panelHtml("У середньому за карту", averagesHtml(a))}
                ${teammates}
            </div>
        </div>
    `;
}

// ============================================================
// Порівняння двох гравців (compare.html?a=НІК&b=НІК)
// ============================================================
const whole = (value) => number(Math.round(value));
const tenths = (value) => value.toFixed(1);
const mapsCount = (count) => `${number(count)} ${plural(count, "карта", "карти", "карт")}`;

// Осі радара: підпис, що саме рахуємо, як показати число
const AXES = {
    gold: ["Золото", "золото за хвилину", whole],
    damage: ["Шкода", "шкода героям за хвилину", whole],
    kills: ["Вбивства", "вбивства за карту", tenths],
    deaths: ["Живучість", "смерті за карту, краще менше", tenths],
    fights: ["Бійки", "участь у вбивствах команди", (value) => `${Math.round(100 * value)}%`],
    buildings: ["Будівлі", "шкода будівлям за карту", whole],
    wards: ["Обсервери", "обсервери за карту", tenths],
    stacks: ["Стаки", "застаковані табори за карту", tenths],
    assists: ["Допомоги", "допомоги за карту", tenths],
    healing: ["Лікування", "лікування за карту", whole],
    control: ["Контроль", "секунди контролю за карту", tenths],
};
const CORE_AXES = ["gold", "damage", "kills", "deaths", "fights", "buildings"];
const SUPPORT_AXES = ["wards", "stacks", "assists", "deaths", "healing", "control"];
const isSupport = (player) => player.role?.endsWith("сапорт");
// Серед кого гравець посідає своє місце
const PEERS = { "Мід": "мідерів", "Хардлейн": "хардлейнерів", "Софт-сапорт": "софт-сапортів", "Фул-сапорт": "фул-сапортів" };
const peers = (role) => PEERS[role] || role?.toLowerCase() || "гравців";

function radarHtml({ a, b }, narrow) {
    const axes = isSupport(a) && isSupport(b) ? SUPPORT_AXES : CORE_AXES;
    const [width, height, radius, gap] = narrow ? [380, 264, 86, 14] : [520, 400, 142, 24]; // на телефоні більше місця підписам
    const [centerX, centerY] = [width / 2, height / 2 - 4]; // знизу підписи трохи довші
    const point = (i, distance) => {
        const angle = 2 * Math.PI * i / axes.length - Math.PI / 2;
        return [centerX + distance * Math.cos(angle), centerY + distance * Math.sin(angle)].map(v => +v.toFixed(1));
    };
    // Хто не випереджає нікого, теж має лишитися видимим, тому шкала починається трохи далі від центра
    const scale = (ahead) => radius * (0.08 + 0.92 * ahead / 100);
    const polygon = (className, distances) => `<polygon class="${className}" points="${distances.map((d, i) => point(i, d)).join(" ")}"/>`;
    const value = (player, key) => player.values[key].value === null ? "–" : AXES[key][2](player.values[key].value);
    const details = (player, key) => `${player.nickname} ${value(player, key)}${
        player.values[key].place ? ` (${player.values[key].place}-й із ${player.values[key].of})` : ""}`;
    const title = (key) => `${AXES[key][0]}, ${AXES[key][1]}: ${details(a, key)}, ${details(b, key)}`;

    const shape = (player, n) => `<g class="t${n}">${polygon("shape", axes.map(key => scale(player.values[key].ahead)))}${
        axes.map((key, i) => {
            const [x, y] = point(i, scale(player.values[key].ahead));
            return `<circle cx="${x}" cy="${y}" r="4.5"/>`;
        }).join("")}</g>`;
    const label = (key, i) => {
        const [x, y] = point(i, radius + gap);
        const middle = Math.abs(x - centerX) < 1;
        const anchor = middle ? "middle" : x > centerX ? "start" : "end";
        const top = y + (!middle ? -4 : y < centerY ? -16 : 8);
        return `<g><title>${escapeHtml(title(key))}</title>
            <text x="${x}" y="${top}" text-anchor="${anchor}">${AXES[key][0]}</text>
            <text class="value" x="${x}" y="${top + 17}" text-anchor="${anchor}"><tspan class="t1">●</tspan> ${value(a, key)}  <tspan class="t2">●</tspan> ${value(b, key)}</text></g>`;
    };
    return `
        <svg class="radar" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(axes.map(title).join(". "))}">
            ${[25, 50, 75, 100].map(part => polygon("grid", axes.map(() => scale(part)))).join("")}
            ${axes.map((_, i) => `<line class="grid" x1="${centerX}" y1="${centerY}" x2="${point(i, radius)[0]}" y2="${point(i, radius)[1]}"/>`).join("")}
            ${shape(a, 1)}${shape(b, 2)}${axes.map(label).join("")}
        </svg>
        <p class="note">Що далі від центру, то більше гравців своєї позиції він випереджає. ${axes === CORE_AXES
            ? "Золото й шкода героям за хвилину, решта за карту." : "Усі числа за карту, контроль у секундах."}
            Біля «Живучості» стоять смерті: їх краще мати менше.</p>`;
}

function duelHtml({ a, b, against, together }) {
    const side = (player, n) => `
        <a class="duel-side t${n}" href="${playerUrl(player.nickname)}">
            ${logoHtml(player.nickname, player.avatar_url, "avatar")}
            <span>
                <b>${escapeHtml(player.nickname).replaceAll("_", "_<wbr>")}</b>
                <span>${escapeHtml(shortName(player.team))}</span>
                <small>${player.role ? `${escapeHtml(player.role)}, ` : ""}${mapsCount(player.games)}, вінрейт ${percent(player.wins, player.games)}</small>
            </span>
        </a>`;
    const [score, text] = against.maps
        ? [`${against.wins} : ${against.maps - against.wins}`, `${mapsCount(against.maps)} одне проти одного${together.maps ? `, ще ${together.maps} в одній команді` : ""}`]
        : together.maps ? [number(together.maps), `${plural(together.maps, "карта", "карти", "карт")} в одній команді, вінрейт ${percent(together.wins, together.maps)}`]
        : ["–", "ще не грали одне проти одного"];
    return `<section class="duel" aria-label="Рахунок">${side(a, 1)}<div class="duel-score"><b>${score}</b><span>${text}</span></div>${side(b, 2)}</section>`;
}

const comparedHeroHtml = (hero, body) => hero.key ? `<a href="${heroUrl(hero.key)}">${body}</a>` : `<div>${body}</div>`;
const roundPercent = (part, total) => `${Math.round(100 * part / total)}%`;

const comparedHtml = (player, n) => `
    <section class="panel compared t${n}" aria-label="${escapeHtml(player.nickname)}">
        <div class="compared-numbers">
            <div><b>${percent(player.wins, player.games)}</b><span>вінрейт</span></div>
            <div><b>${number(player.games)}</b><span>${plural(player.games, "карта", "карти", "карт")}</span></div>
            <div title="(вбивства + допомоги) / смерті"><b>${kdaRatio(player.values.kills.value, player.values.deaths.value, player.values.assists.value)}</b><span>KDA</span></div>
        </div>
        <div class="compared-form"><span>${plural(player.form.length, "Остання", "Останні", "Останні")} ${mapsCount(player.form.length)}</span>${formHtml(player.form)}</div>
        <div class="compared-heroes">${player.heroes.map(h => comparedHeroHtml(h,
            `${imageHtml("hero", h)}<span>${escapeHtml(h.name)}</span><small title="Карт на цьому герої">${h.games}</small><b>${roundPercent(h.wins, h.games)}</b>`)).join("")}</div>
    </section>`;

const meetingsHtml = ({ a, b, against }) => panelHtml("Очні матчі", `
    <div class="meetings">${against.series.map(({ date, tournament, maps }) => `
        <div title="${escapeHtml(tournament)}">
            <div>${maps.map(m => `<a class="t${m.won ? 1 : 2}" href="${matchUrl(m.map_id)}" title="${
                escapeHtml(`${m.a.name} проти ${m.b.name}, перемога ${(m.won ? a : b).nickname}. ${tournament}`)}"></a>`).join("")}</div>
            <span>${formatDate(date)}</span>
        </div>`).join("")}
    </div>`, '<span class="muted">квадрат це карта, колір показує переможця</span>');

function commonHeroesHtml({ heroes }) {
    const won = (side) => side.wins / side.games;
    // Кращий вінрейт виділяємо, лише коли в обох досить карт: інакше різниця випадкова
    const best = (own, other) => Math.min(own.games, other.games) >= 5 && won(own) > won(other) ? " best" : "";
    return panelHtml("Спільні герої: вінрейт обох", `<div class="common-heroes">${heroes.map(h => comparedHeroHtml(h, `
        ${imageHtml("portrait", h)}
        <span>${escapeHtml(h.name)}</span>
        <div>
            <span class="t1${best(h.a, h.b)}"><b>${roundPercent(h.a.wins, h.a.games)}</b> <small>${h.a.games}</small></span>
            <span class="t2${best(h.b, h.a)}"><small>${h.b.games}</small> <b>${roundPercent(h.b.wins, h.b.games)}</b></span>
        </div>`)).join("")}</div>`, '<span class="muted">мале число це кількість карт</span>');
}

function compareHtml(data, narrow) {
    const { a, b } = data;
    const title = a.role === b.role ? `Серед ${peers(a.role)} провідних команд` : "Серед гравців своєї позиції";
    const names = [a, b].map((player, i) => `<span class="team-key t${i + 1}">${escapeHtml(player.nickname)}</span>`).join(" ");
    return `
        ${data.chosen ? "" : `<p class="muted small">${escapeHtml(b.nickname)} ${data.against.maps
            ? `грає проти ${escapeHtml(a.nickname)} найчастіше серед ${peers(b.role)}` : "на тій самій позиції"}. Щоб вибрати іншого гравця, натисніть на поле з ніком.</p>`}
        ${duelHtml(data)}
        <div class="compare">
            ${comparedHtml(a, 1)}
            <div class="compare-radar">${panelHtml(title, radarHtml(data, narrow), names)}</div>
            ${comparedHtml(b, 2)}
        </div>
        ${data.against.maps ? meetingsHtml(data) : ""}
        ${data.heroes.length ? commonHeroesHtml(data) : ""}`;
}

// ============================================================
// Матч (match.html?id=ID карти): серія, драфт, гравці, перевага, події
// ============================================================
const thousands = (value) => Math.abs(value) >= 1000
    ? `${(value / 1000).toLocaleString("uk-UA", { maximumFractionDigits: 1 })} тис.` : number(value);

const imageHtml = (className, { name, img }) => img
    ? `<img class="${className}" src="${escapeHtml(img)}" alt="${escapeHtml(name)}" title="${escapeHtml(name)}" loading="lazy">`
    : `<span class="${className} no-image" title="${escapeHtml(name)}">?</span>`;

// Те саме зображення з посиланням на сторінку героя (heroUrl) або предмета (itemUrl)
const linkedImageHtml = (url, className, thing) => thing.key
    ? `<a class="pic" href="${url(thing.key)}">${imageHtml(className, thing)}</a>` : imageHtml(className, thing);

const matchPlayerName = (p) => p.nickname || p.name || "Невідомий гравець";
const matchPlayerHtml = (p) => p.nickname
    ? `<a href="${playerUrl(p.nickname)}">${escapeHtml(p.nickname)}</a>` : `<span>${escapeHtml(matchPlayerName(p))}</span>`;
const kdaHtml = (p) => `<span class="win">${p.kills}</span> / <span class="loss">${p.deaths}</span> / ${p.assists}`;

const LANES = { top: "верх", mid: "центр", bot: "низ" };
function eventText(e) {
    const lane = e.lane ? `, ${LANES[e.lane]}` : "";
    if (e.kind.startsWith("tower")) return `Вежа T${e.kind.slice(-1)}${lane}`;
    return {
        melee_rax: `Казарма ближнього бою${lane}`, range_rax: `Казарма дальнього бою${lane}`, fort: "Трон",
        roshan: "Рошан", tormentor: "Торментор",
        first_blood: `Перша кров: ${escapeHtml(e.hero?.name)}`,
        fight: `Бійка ${e.kills?.join(":")}, +${thousands(e.gold)} золота`,
    }[e.kind] ?? "";
}

function mapTabsHtml(series, current) {
    return `<nav class="map-tabs" aria-label="Карти серії">${series.maps.map((m, i) => `
        <a href="${matchUrl(m.map_id)}"${m === current ? ' class="active" aria-current="page"' : ""}>
            <b>Карта ${i + 1}</b>
            <span class="muted small">${escapeHtml(shortName(series[`team${m.winner}`]))}${m.duration ? `, ${clock(m.duration)}` : ""}</span>
        </a>`).join("")}</nav>`;
}

function lineupHtml(players) {
    const cards = (team) => players.filter(p => p.team === team).map(p => `
        <div class="hero-card t${team}">
            ${p.hero.key ? `<a href="${heroUrl(p.hero.key)}">${imageHtml("portrait", p.hero)}</a>` : imageHtml("portrait", p.hero)}
            <span class="kda">${kdaHtml(p)}</span>
            <span class="gold small" title="Загальна цінність">${number(p.net_worth ?? 0)}</span>
            <span class="nick small">${matchPlayerHtml(p)}</span>
        </div>`).join("");
    return `<div class="lineup"><div class="side-cards">${cards(1)}</div><span class="muted">проти</span><div class="side-cards">${cards(2)}</div></div>`;
}

function matchTableHtml(players) {
    const cell = (value) => value == null ? "–" : number(value);
    return `<table class="match-players">
        <thead><tr>
            <th>Гравець</th><th class="num">Рів.</th><th class="num" title="Вбивства / смерті / допомоги">K / D / A</th>
            <th class="num" title="Загальна цінність: золото і предмети">Цінність</th>
            <th class="num c1" title="Добиті кріпи / не віддані супернику">LH / DN</th>
            <th class="num c1" title="Золото / досвід за хвилину">GPM / XPM</th>
            <th class="num c2" title="Шкода героям">Героям</th><th class="num c3" title="Шкода вежам">Вежам</th>
            <th class="num c3" title="Лікування">Лікув.</th><th class="items">Предмети</th>
        </tr></thead>
        <tbody>${players.map(p => `
            <tr>
                <td><div class="who">${linkedImageHtml(heroUrl, "hero", p.hero)}<div>${matchPlayerHtml(p)}<br><span class="muted small">${escapeHtml(p.hero.name)}</span></div></div></td>
                <td class="num">${p.level ?? "–"}</td>
                <td class="num">${kdaHtml(p)}</td>
                <td class="num gold">${cell(p.net_worth)}</td>
                <td class="num c1">${cell(p.last_hits)} / ${cell(p.denies)}</td>
                <td class="num c1">${cell(p.gold_per_min)} / ${cell(p.xp_per_min)}</td>
                <td class="num c2">${cell(p.hero_damage)}</td>
                <td class="num c3">${cell(p.tower_damage)}</td>
                <td class="num c3">${cell(p.hero_healing)}</td>
                <td class="items"><div>${p.items.map(i => linkedImageHtml(itemUrl, "item", i)).join("")}${p.neutral ? linkedImageHtml(itemUrl, "item neutral", p.neutral) : ""}</div></td>
            </tr>`).join("")}
        </tbody></table>`;
}

function draftHtml(draft, series) {
    const heroes = (team, pick) => draft.map((d, i) => ({ ...d, order: i + 1 }))
        .filter(d => d.team === team && d.pick === pick)
        .map(d => `<span class="${pick ? "pick" : "ban"}">${linkedImageHtml(heroUrl, "hero", d.hero)}<i>${d.order}</i></span>`).join("");
    return [1, 2].map(team => `
        <div class="draft-team">
            <b class="team-key t${team}">${escapeHtml(shortName(series[`team${team}`]))}</b>
            <div class="draft-row"><span class="muted small">Вибір</span><div>${heroes(team, true)}</div></div>
            <div class="draft-row"><span class="muted small">Заборони</span><div>${heroes(team, false)}</div></div>
        </div>`).join("") + '<p class="muted small draft-note">Число показує, яким за рахунком героя вибрали або заборонили.</p>';
}

const eventsHtml = (events, series) => `<ol class="events">${events.map(e => `
    <li><span class="muted">${clock(Math.max(0, e.time))}</span><i class="t${e.team}"></i><span>${eventText(e)}</span>
        <span class="muted small">${escapeHtml(shortName(series[`team${e.team}`]))}</span></li>`).join("")}</ol>`;

let advantage = null;   // дані графіка для setupAdvantageChart

function advantageHtml(map, series) {
    advantage = { gold: map.gold, xp: map.xp, names: [shortName(series.team1), shortName(series.team2)] };
    // Ті самі значення таблицею: для клавіатури, читача з екрана й точних чисел
    const minutes = map.gold.map((_, i) => i).filter(i => i % 5 === 0 || i === map.gold.length - 1);
    const lead = (value) => value === 0 || value == null ? "порівну"
        : `<i class="key t${value > 0 ? 1 : 2}"></i>${escapeHtml(advantage.names[value > 0 ? 0 : 1])} +${number(Math.abs(value))}`;
    return `<div class="panel-body">
        <div class="legend small"><span><i class="key t1"></i>попереду ${escapeHtml(advantage.names[0])}</span>
            <span><i class="key t2"></i>попереду ${escapeHtml(advantage.names[1])}</span></div>
        <div class="chart" id="advantageChart"></div>
        <details class="small"><summary>Показати таблицею</summary>
            <table><thead><tr><th>Хвилина</th><th>Золото</th><th>Досвід</th></tr></thead>
            <tbody>${minutes.map(i => `<tr><td>${i}</td><td>${lead(map.gold[i])}</td><td>${lead(map.xp[i])}</td></tr>`).join("")}</tbody></table>
        </details></div>`;
}

// Крок сітки: 1, 2 або 5 із нулями, щоб підписи були круглими
function niceStep(max) {
    const power = 10 ** Math.floor(Math.log10(max));
    return [1, 2, 5, 10].map(n => n * power).find(step => step * 2 >= max);
}

function setupAdvantageChart() {
    const box = document.getElementById("advantageChart");
    if (!box) return;
    let kind = "gold", selected = null, width = 0;

    const draw = () => {
        const values = advantage[kind];
        const height = 240, left = 58, right = 18, top = 10, bottom = 24;
        const step = niceStep(Math.max(1000, ...values.map(Math.abs)));
        const max = Math.max(1000, ...values.map(Math.abs)) > step ? 2 * step : step;
        const last = Math.max(1, values.length - 1);
        const x = (i) => left + i / last * (width - left - right);
        const y = (v) => top + (max - v) / (2 * max) * (height - top - bottom);
        const line = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" L");
        const area = `M${x(0)},${y(0)} L${line} L${x(values.length - 1)},${y(0)} Z`;
        const ticks = []; for (let v = -max; v <= max; v += max / 2) ticks.push(v);
        const every = width < 420 ? 10 : 5;
        const minutes = values.map((_, i) => i).filter(i => i % every === 0);
        box.innerHTML = `
            <svg width="${width}" height="${height}" tabindex="0" role="img"
                 aria-label="Перевага за ${kind === "gold" ? "золотом" : "досвідом"} по хвилинах. Стрілки ліворуч і праворуч показують значення">
                <clipPath id="ahead1"><rect x="0" y="0" width="${width}" height="${y(0)}"/></clipPath>
                <clipPath id="ahead2"><rect x="0" y="${y(0)}" width="${width}" height="${height}"/></clipPath>
                ${ticks.map(v => `<line class="${v ? "grid" : "zero"}" x1="${left}" x2="${width - right}" y1="${y(v)}" y2="${y(v)}"/>
                    <text x="${left - 8}" y="${y(v) + 4}" text-anchor="end">${v ? thousands(Math.abs(v)) : 0}</text>`).join("")}
                ${minutes.map(i => `<text x="${x(i)}" y="${height - 6}" text-anchor="middle">${i}:00</text>`).join("")}
                ${[1, 2].map(t => `<g clip-path="url(#ahead${t})" class="t${t}"><path class="area" d="${area}"/><path class="line" d="M${line}"/></g>`).join("")}
                <g class="cursor" hidden><line y1="${top}" y2="${height - bottom}"/><circle r="5"/></g>
            </svg><div class="chart-tip" role="status" hidden><b></b><span></span></div>`;

        const svg = box.querySelector("svg"), cursor = box.querySelector(".cursor"), tip = box.querySelector(".chart-tip");
        const show = (i) => {
            selected = i;
            cursor.toggleAttribute("hidden", i === null);
            tip.hidden = i === null;
            if (i === null) return;
            const value = values[i];
            const px = x(i);
            cursor.setAttribute("class", `cursor t${value >= 0 ? 1 : 2}`);
            cursor.querySelector("line").setAttribute("x1", px);
            cursor.querySelector("line").setAttribute("x2", px);
            cursor.querySelector("circle").setAttribute("cx", px);
            cursor.querySelector("circle").setAttribute("cy", y(value));
            tip.querySelector("b").textContent = value ? `+${number(Math.abs(value))}` : "Порівну";
            tip.querySelector("span").textContent = `${value ? `${advantage.names[value > 0 ? 0 : 1]}, ` : ""}${i}:00`;
            const half = tip.offsetWidth / 2;
            tip.style.left = `${Math.min(Math.max(px, half), width - half)}px`;
        };
        svg.onpointermove = svg.onpointerdown = (e) => {
            const at = e.clientX - svg.getBoundingClientRect().left;
            show(Math.min(values.length - 1, Math.max(0, Math.round((at - left) / (width - left - right) * last))));
        };
        svg.onpointerleave = svg.onblur = () => show(null);
        svg.onkeydown = (e) => {
            const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!move) return;
            e.preventDefault();
            show(selected === null ? values.length - 1 : Math.min(values.length - 1, Math.max(0, selected + move)));
        };
    };

    for (const button of document.querySelectorAll("[data-advantage]")) {
        button.onclick = () => {
            kind = button.dataset.advantage;
            for (const other of document.querySelectorAll("[data-advantage]")) {
                other.setAttribute("aria-pressed", String(other === button));
            }
            draw();
        };
    }
    new ResizeObserver(() => {
        if (box.clientWidth === width) return;
        width = box.clientWidth;
        draw();
    }).observe(box);
}

function mapHtml(map, series) {
    const name = (team) => escapeHtml(shortName(series[`team${team}`]));
    const side = (team) => `${map.radiant === team ? "Radiant" : "Dire"}${map.winner === team ? ' · <span class="win">перемога</span>' : ""}`;
    const players = [...map.players].sort((a, b) => (b.net_worth ?? 0) - (a.net_worth ?? 0));
    const table = (team) => panelHtml(`<span class="team-key t${team}">${name(team)}</span>`,
        matchTableHtml(players.filter(p => p.team === team)), `<span class="muted">${side(team)}</span>`);
    const toggle = `<span class="toggle"><button type="button" data-advantage="gold" aria-pressed="true">Золото</button>`
        + `<button type="button" data-advantage="xp" aria-pressed="false">Досвід</button></span>`;
    const chart = map.gold.length > 1;
    const analysis = chart || map.events.length ? `
        <div class="layout">
            ${chart ? panelHtml("Перевага", advantageHtml(map, series), toggle) : ""}
            ${map.events.length ? panelHtml("Події", eventsHtml(map.events, series)) : ""}
        </div>` : "";
    return `
        <section class="panel">
            <div class="map-score">
                <div><b class="team-key t1">${name(1)}</b><span class="muted small">${side(1)}</span></div>
                <div class="kills"><b>${map.kills[0]}</b><span class="muted small">вбивства<br>${clock(map.duration)}</span><b>${map.kills[1]}</b></div>
                <div><b class="team-key t2">${name(2)}</b><span class="muted small">${side(2)}</span></div>
            </div>
            ${lineupHtml(players)}
        </section>
        ${map.parsed ? "" : `<p class="message panel">OpenDota ще не обробила запис цієї гри, тому графіка переваги й подій немає. Зазвичай вони з'являються пізніше.</p>`}
        ${analysis}
        ${table(1)}${table(2)}
        ${map.draft.length ? panelHtml("Драфт", draftHtml(map.draft, series)) : ""}`;
}

async function matchPageHtml() {
    const id = new URLSearchParams(window.location.search).get("id");
    const missing = messageHtml('Такого матчу немає. <a class="link" href="matches.html">Усі матчі</a>');
    if (!/^\d{1,18}$/.test(id ?? "")) return missing;

    let series;
    // Обидва запити одразу, щоб не чекати двічі. Без деталей показуємо хоча б рахунок
    const details = apiGet(`/maps/${id}/details`).catch(() => null);
    try {
        series = await apiGet(`/maps/${id}`);
    } catch (error) {
        if (error.message !== "API 404") throw error;
        return missing;
    }
    const current = series.maps.find(m => String(m.map_id) === id);
    const names = [shortName(series.team1), shortName(series.team2)];
    document.title = `${names.join(" – ")} | DOTABASE`;

    const map = await details;
    const started = new Date(current.started_at * 1000).toLocaleString("uk-UA", { dateStyle: "long", timeStyle: "short" });
    const winner = series.finished ? resultOf(series.score1, series.score2) : "";
    const latest = series.maps[series.maps.length - 1];
    const live = Date.now() / 1000 - latest.started_at < 4 * 3600;
    const note = series.finished ? "" : live ? "Серія ще триває"
        : `Рахунок неповний: в OpenDota є лише ${series.maps.length} ${plural(series.maps.length, "карта", "карти", "карт")} цієї серії`;
    return `
        <p class="crumbs"><a class="link" href="matches.html">Матчі</a> / ${eventHtml(series)}</p>
        <div class="series">
            <h1 class="sr-only">${escapeHtml(names.join(" – "))}</h1>
            <a class="series-team${winner === "L" ? " lost" : ""}" href="${teamUrl(series.team1)}">${logoHtml(series.team1, series.logo1, "big")}<b>${escapeHtml(names[0])}</b></a>
            <div class="series-score"><b>${series.score1} : ${series.score2}</b>
                <span class="muted small">${series.best_of ? `Bo${series.best_of} · ` : ""}${escapeHtml(started)}</span>
                ${note && `<span class="series-note">${note}</span>`}</div>
            <a class="series-team${winner === "W" ? " lost" : ""}" href="${teamUrl(series.team2)}">${logoHtml(series.team2, series.logo2, "big")}<b>${escapeHtml(names[1])}</b></a>
        </div>
        ${mapTabsHtml(series, current)}
        <div class="stack">${map ? mapHtml(map, series)
            : '<p class="message panel">OpenDota зараз не віддає деталі цієї карти. Спробуйте оновити сторінку за хвилину.</p>'}</div>
    `;
}

// ============================================================
// Запуск: кожна сторінка має лише свої контейнери
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
    fillPage("homeStats", homeStatsHtml);
    fillPage("homeMeta", homeMetaHtml);
    // Нижній блок колонки з'являється після верхнього, щоб той його потім не зсунув
    const after = async (upper, lower) => { const html = await lower; await upper; return html; };
    const homeMatches = fillPage("homeMatches", async () => panelHtml("Останні матчі",
        matchListHtml(await apiGet("/matches/recent?limit=12")), allLink("matches.html", "Усі матчі")));
    const homeTournaments = fillPage("homeTournaments", async () => panelHtml("Турніри",
        (await apiGet("/tournaments")).slice(0, 8).map(tournamentRowHtml).join(""), allLink("tournaments.html", "Усі турніри")));
    fillPage("homeTeams", () => after(homeMatches, homeTeamsHtml()));
    fillPage("homeRoster", () => after(homeTournaments, homeRosterHtml()));

    fillPage("teamsPage", async () => panelHtml("Рейтинг команд", teamsTableHtml(await apiGet("/teams"))));
    fillPage("playersPage", playersHtml);
    fillPage("tournamentsPage", tournamentsHtml);
    fillPage("teamPage", teamPageHtml);
    fillPage("playerPage", playerPageHtml).then(() => { if (playerPage) loadPlayerStats(); });
    fillPage("matchPage", matchPageHtml).then(setupAdvantageChart);
    fillPage("profilePage", profilePageHtml).then(() => { if (myProfile) loadMyStats(); });
});

// ============================================================
// Пошук із підказками (шапка всіх сторінок)
// ============================================================
const SEARCH_KINDS = {
    team: { label: "Команда", url: name => teamUrl(name) },
    player: { label: "Гравець", url: name => playerUrl(name) },
    tournament: { label: "Турнір", url: name => tournamentUrl(name) },
    hero: { label: "Герой", url: (name, key) => heroUrl(key) },
    item: { label: "Предмет", url: (name, key) => itemUrl(key) },
};

// Виділяє в назві частину, що збіглася із запитом
function markMatch(name, query) {
    const start = name.toLowerCase().indexOf(query.toLowerCase());
    if (start < 0) return escapeHtml(name);
    const end = start + query.length;
    return `${escapeHtml(name.slice(0, start))}<mark>${escapeHtml(name.slice(start, end))}</mark>${escapeHtml(name.slice(end))}`;
}

function suggestionHtml(item, index, query, boxId, showKind = true) {
    const kind = SEARCH_KINDS[item.kind];
    const note = [showKind && kind.label, !item.key && escapeHtml(item.note)].filter(Boolean).join(" · ");
    return `
        <a class="suggestion" id="${boxId}-${index}" role="option" aria-selected="false"
            data-name="${escapeHtml(item.name)}" href="${kind.url(item.name, item.key)}">
            ${item.kind === "tournament" ? '<span class="logo logo-empty">🏆</span>' : logoHtml(item.name, item.logo_url)}
            <span class="suggestion-name">${markMatch(item.name, query)}</span>
            <span class="suggestion-note">${note}</span>
        </a>
    `;
}

// Поле з підказками. Повертає функцію, що вибирає позначену підказку, а якщо не позначено, то першу.
// kind: шукати лише "team", "player" або "tournament"; onChoose(назва, посилання) отримує вибране;
// ideas(): що запропонувати, поки поле порожнє
function setupSuggestions(input, box, onChoose, kind = "", ideas = () => "") {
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
        if (index >= 0) input.setAttribute("aria-activedescendant", `${box.id}-${index}`);
        else input.removeAttribute("aria-activedescendant");
    };

    const showMessage = (text) => { box.innerHTML = `<div class="suggestion-empty">${text}</div>`; };

    const load = async () => {
        clearTimeout(timer);
        const query = input.value.trim();
        if (!query) {
            shownQuery = "";
            box.innerHTML = ideas();
            setActive(-1);
            setOpen(box.innerHTML !== "");
            return;
        }
        let results = [];
        let failed = false;
        try {
            results = (await apiGet(`/search?q=${encodeURIComponent(query)}${kind && `&kind=${kind}`}`)).results;
        } catch (error) {
            failed = true;
        }
        if (input.value.trim() !== query) return; // поки чекали, запит змінився

        if (results.length > 0) box.innerHTML = results.map((item, i) => suggestionHtml(item, i, query, box.id, kind !== "player")).join("");
        else showMessage(failed ? "Сервер недоступний. Спробуйте пізніше." : "Нічого не знайдено. Перевірте запит.");
        shownQuery = failed ? null : query;
        active = -1;
        input.removeAttribute("aria-activedescendant");
        setOpen(true);
    };

    // Enter або лупа: вибрана підказка, а якщо не вибрано, то перша
    const chooseBest = async () => {
        if (shownQuery !== input.value.trim()) await load();
        const target = items()[Math.max(active, 0)];
        if (!target || !shownQuery && active < 0) return false; // у порожньому полі лише те, що справді позначили
        choose(target);
        return true;
    };

    const choose = (item) => {
        onChoose(item.dataset.name, item.href);
        setOpen(false);
    };

    input.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(load, 200); // чекаємо паузу в наборі, щоб не слати запит на кожну літеру
    });
    input.addEventListener("focus", () => {
        if (!input.value.trim()) load();
        else if (box.innerHTML) setOpen(true);
    });
    input.addEventListener("keydown", (e) => {
        const count = items().length;
        if (e.key === "Enter") {
            e.preventDefault();
            chooseBest();
        } else if (e.key === "Escape") {
            setOpen(false);
        } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && count > 0) {
            e.preventDefault();
            setOpen(true);
            setActive(e.key === "ArrowDown" ? (active + 1) % count : (active <= 0 ? count : active) - 1);
        }
    });
    box.addEventListener("mousedown", (e) => e.preventDefault()); // поле не втрачає фокус до вибору
    box.addEventListener("click", (e) => {
        const item = e.target.closest(".suggestion");
        if (!item || e.ctrlKey || e.metaKey || e.shiftKey) return; // Ctrl: відкрити в новій вкладці
        e.preventDefault();
        choose(item);
    });
    document.addEventListener("click", (e) => {
        if (!input.parentElement.contains(e.target) && !box.contains(e.target)) setOpen(false);
    });
    return { chooseBest, close: () => setOpen(false) };
}

document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("teamSearch");
    const box = document.getElementById("suggestionsBox");
    if (!input || !box) return;
    const { chooseBest } = setupSuggestions(input, box, (name, url) => { window.location.href = url; });
    document.querySelector(".search-icon").addEventListener("click", async () => { if (!await chooseBest()) input.focus(); });
});

// ============================================================
// Матчі з фільтрами (matches.html). Умови зберігаються в адресі сторінки
// ============================================================
const FILTER_KEYS = ["team", "opponent", "tournament", "days", "from", "to", "bo", "result", "level"];

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("matchFilters");
    if (!form) return;

    const summary = document.getElementById("matchSummary");
    const list = document.getElementById("matchList");
    const toggle = document.getElementById("filtersToggle");
    const fields = form.elements;
    const filters = Object.fromEntries(new URLSearchParams(window.location.search));
    let matches = [];
    let request = 0; // відповіді на застарілі запити пропускаємо

    // Поля показують те, що у filters
    const showFields = () => {
        for (const key of ["team", "opponent", "tournament", "from", "to", "bo", "result", "level"]) {
            fields[key].value = filters[key] || "";
        }
        fields.period.value = filters.days || (filters.from || filters.to ? "custom" : "");
        showState();
    };
    const showState = () => {
        document.getElementById("customDates").hidden = fields.period.value !== "custom";
        fields.opponent.disabled = fields.result.disabled = !filters.team;
        fields.opponent.placeholder = filters.team ? "Будь-який" : "Спершу виберіть команду";
        const count = ["team", "opponent", "tournament", "bo", "result", "level"].filter(key => filters[key]).length
            + (filters.days || filters.from || filters.to ? 1 : 0);
        toggle.textContent = count ? `Фільтри: ${count}` : "Фільтри";
        document.getElementById("resetFilters").disabled = count === 0;
    };

    const apiQuery = () => {
        const query = new URLSearchParams({ offset: matches.length });
        for (const key of ["team", "opponent", "tournament", "from", "to", "result"]) {
            if (filters[key]) query.set(key, filters[key]);
        }
        if (filters.days) query.set("from", new Date(Date.now() - filters.days * 86400000).toISOString().slice(0, 10));
        if (filters.bo) query.set("best_of", filters.bo);
        if (filters.level) query.set("featured", "true");
        return query;
    };

    const load = async (more = false) => {
        const current = ++request;
        if (!more) matches = [];
        try {
            const data = await apiGet(`/matches?${apiQuery()}`);
            if (current !== request) return;
            // Вибрана команда завжди ліворуч
            matches.push(...data.matches.map(m => m.team2.toLowerCase() !== filters.team?.toLowerCase() ? m : {
                ...m, team1: m.team2, team2: m.team1, logo1: m.logo2, logo2: m.logo1, score1: m.score2, score2: m.score1,
            }));
            summary.innerHTML = statHtml(number(data.total), `${plural(data.total, "матч", "матчі", "матчів")} знайдено`)
                + (filters.team && !filters.result && data.total ? statHtml(percent(data.wins, decided(data)), `вінрейт ${escapeHtml(shortName(filters.team))}`, barHtml(data))
                    + statHtml(`<span class="win">${data.wins}</span> – ${data.draws} – <span class="loss">${data.losses}</span>`,
                        `перемоги, нічиї, поразки${unfinishedText(data)}`) : "");
            list.innerHTML = panelHtml("Матчі", data.total ? matchListHtml(matches) : messageHtml("За цими умовами матчів немає."))
                + (matches.length < data.total ? '<button class="btn ghost" type="button" id="moreFound">Показати ще</button>' : "");
        } catch (error) {
            if (current !== request) return;
            summary.innerHTML = "";
            list.innerHTML = {
                "API 404": messageHtml("Такої команди немає в базі. Виберіть назву з підказок."),
                "API 422": messageHtml("Перевірте умови: одна з них має неправильне значення."),
            }[error.message] || API_ERROR_HTML;
            if (!["API 404", "API 422"].includes(error.message)) console.error(error);
        }
    };

    const apply = () => {
        if (!filters.team) delete filters.opponent, delete filters.result;
        const query = new URLSearchParams(FILTER_KEYS.filter(key => filters[key]).map(key => [key, filters[key]]));
        window.history.replaceState(null, "", query.size ? `?${query}` : window.location.pathname);
        load();
    };

    for (const [key, kind] of [["team", "team"], ["opponent", "team"], ["tournament", "tournament"]]) {
        const input = fields[key];
        const choose = (name) => {
            filters[key] = input.value = name;
            apply();
            showFields();
        };
        const suggestions = setupSuggestions(input, document.getElementById(`${key}Suggestions`), choose, kind);
        // Назву ввели, але підказку не вибрали: беремо найкращий збіг. Саме blur: change мовчить, коли назву
        // вибрали з підказок і стерли, не виходячи з поля
        input.addEventListener("blur", async () => {
            const text = input.value.trim();
            if (text === (filters[key] || "")) return;
            if (!text || !await suggestions.chooseBest()) choose(text);
            suggestions.close();
        });
    }
    for (const key of ["bo", "result", "level", "from", "to"]) {
        fields[key].addEventListener("change", () => {
            filters[key] = fields[key].value;
            showState();
            apply();
        });
    }
    fields.period.addEventListener("change", () => {
        const period = fields.period.value;
        filters.days = period === "custom" ? "" : period;
        filters.from = filters.to = "";
        fields.from.value = fields.to.value = "";
        showState();
        apply();
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    document.getElementById("resetFilters").addEventListener("click", () => {
        for (const key of FILTER_KEYS) delete filters[key];
        showFields();
        apply();
    });
    toggle.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", String(form.classList.toggle("open")));
    });
    list.addEventListener("click", (e) => {
        if (e.target.id !== "moreFound") return;
        e.target.disabled = true;
        load(true);
    });

    showFields();
    summary.innerHTML = statHtml("–", "матчів знайдено"); // місце під підсумок, щоб список під ним не стрибав
    load();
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
    links.before(button);
});

// ============================================================
// Підвал: сайт працює з 2026 року
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
    const year = new Date().getFullYear();
    const copyright = document.querySelector(".footer-inner span");
    if (copyright && year > 2026) copyright.textContent = `© 2026–${year} DOTABASE`;
});

// ============================================================
// Форма контактів (contact.html)
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
    const contactForm = document.getElementById("contactForm");
    if (!contactForm) return;

    const response = document.getElementById("responseText");
    const button = contactForm.querySelector("button");
    const value = (id) => document.getElementById(id).value;

    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        button.disabled = true;
        response.className = "";
        response.textContent = "";
        try {
            await apiSend("POST", "/messages", {
                name: value("name"), email: value("email"), subject: value("subject"), text: value("message"),
            });
            contactForm.hidden = true;
            response.textContent = `Дякуємо, ${value("name")}! Повідомлення збережено.`;
        } catch (error) {
            console.error(error);
            response.className = "loss";
            response.textContent = {
                "API 422": "Перевірте, чи правильно заповнено всі поля.",
                "API 429": "Забагато повідомлень. Спробуйте пізніше.",
            }[error.message] || "Не вдалося надіслати. Текст залишився у формі, спробуйте ще раз.";
        }
        button.disabled = false;
    });
});

// ============================================================
// Порівняння гравців: вибір ніків
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
    const page = document.getElementById("comparePage");
    if (!page) return;
    document.querySelector('.nav-links a[href="players.html"]')?.classList.add("active");
    const inputs = [document.getElementById("playerA"), document.getElementById("playerB")];
    const narrow = window.matchMedia("(max-width: 640px)");
    let names = ["", ""];
    let data = null;
    let request = 0; // відповіді на застарілі запити пропускаємо

    const showNames = () => inputs.forEach((input, i) => { input.value = names[i]; });
    const draw = () => { if (data) page.innerHTML = compareHtml(data, narrow.matches); };
    const showError = (html) => { data = null; page.innerHTML = html; };

    const load = async () => {
        const current = ++request;
        const query = new URLSearchParams(window.location.search);
        names = ["a", "b"].map(key => query.get(key) || "");
        showNames();
        page.setAttribute("aria-busy", "true");
        try {
            const found = await apiGet(`/compare${window.location.search}`);
            if (current !== request) return;
            if (found.missing) {
                showError(messageHtml(`Офіційних карт у статистиці ще немає: ${found.missing.map(escapeHtml).join(", ")}. Виберіть іншого гравця.`));
            } else {
                data = found;
                names = [data.a.nickname, data.b.nickname];
                showNames();
                draw();
                document.title = `${names.join(" – ")}: порівняння | DOTABASE`;
                document.getElementById("compareNote").textContent =
                    `Офіційні карти з ${new Date(data.since * 1000).toLocaleDateString("uk-UA", { timeZone: "UTC" })}, оновлено ${timeAgo(data.loaded_at)}`;
            }
        } catch (error) {
            if (current !== request) return;
            if (error.message !== "API 404") console.error(error);
            showError(error.message !== "API 404" ? API_ERROR_HTML : messageHtml(names.some(Boolean)
                ? "Такого гравця немає у складах провідних команд. Виберіть нік із підказок." : "Статистики гравців ще немає."));
        }
        page.removeAttribute("aria-busy");
    };

    const open = (a, b) => {
        window.history.pushState(null, "", compareUrl(a, b));
        load();
    };

    inputs.forEach((input, i) => {
        const box = document.getElementById(`${input.id}Suggestions`);
        // Порожнє поле одразу пропонує тих, хто найчастіше грав проти другого гравця
        const ideas = () => {
            const other = data && (i ? data.a : data.b);
            if (!other?.rivals.length) return "";
            return `<div class="suggestion-empty">Найчастіші суперники ${escapeHtml(other.nickname)}</div>${other.rivals.map((rival, n) => {
                const score = [rival.wins, rival.maps - rival.wins];
                const note = `${mapsCount(rival.maps)}, рахунок ${(i ? score : score.reverse()).join(" : ")}`;
                return suggestionHtml({ kind: "player", name: rival.nickname, logo_url: rival.avatar_url, note }, n, "", box.id, false);
            }).join("")}`;
        };
        const choose = (name) => {
            input.blur(); // на телефоні ховає клавіатуру
            const other = names[1 - i];
            if (name === other) open(names[1], names[0]); // вибрали того, хто вже навпроти: міняємо місцями
            else open(...(i ? [other, name] : [name, other]));
        };
        input.addEventListener("focus", () => {
            input.placeholder = names[i] || input.placeholder;
            input.value = "";
        });
        const suggestions = setupSuggestions(input, box, choose, "player", ideas);
        input.addEventListener("blur", () => {
            suggestions.close();
            showNames();
        });
    });
    document.getElementById("swapPlayers").addEventListener("click", () => { if (data) open(names[1], names[0]); });
    window.addEventListener("popstate", load);
    narrow.addEventListener("change", draw);
    load();
});
