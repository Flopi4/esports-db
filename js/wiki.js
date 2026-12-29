// ============================================================
// Довідник: герої та предмети. Підключається після script.js і користується його функціями
// ============================================================
const pageKey = () => new URLSearchParams(window.location.search).get("key") ?? "";

// Опис, якого немає в довіднику, не помилка сервера: показуємо шлях назад
async function apiGetOrNull(path) {
    const response = await fetch(API_URL + path);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}

const notFoundHtml = (text, href, link) => `<p class="message panel">${text} <a class="link" href="${href}">${link}</a></p>`;

// Колір числа за змістом підпису. Перший збіг виграє; самі кольори в css/style.css (.tone-...)
const TONES = [
    ["time", /^(трив|період|частот|дія |час )/],
    ["range", /^рад/],
    ["defense", /блокув|брон|опір|опор|ухилен/],
    ["physical", /шкод/],
    ["mana", /(^|\s)ман[аиуі](?!\p{L})/u],
    ["health", /здоров|лікув|вампіризм/],
    ["str", /(^|\s)сил[аиу](?!\p{L})/u],
    ["agi", /спритн/],
    ["int", /інтелект/],
    ["all", /атрибут|золот/],
    ["time", /тривал|зарядк|інтервал|затрим|(^|\s)час(?!т)/],
    ["speed", /швидк|сповільн|уповільн/],
    ["range", /дальн|радіус|відстан|огляд/],
];
const DAMAGE_TONES = { "фізична": "physical", "магічна": "magical", "абсолютна": "pure" };
const ANSWER_TONES = { "так": "yes", "ні": "no", "лише сильне": "partly" };

// damageType: шкода здібності має колір свого типу, а не загальний
function toneClass(label, damageType) {
    const tone = TONES.find(([, words]) => words.test(label.toLowerCase()))?.[0];
    return tone ? `tone-${tone === "physical" && DAMAGE_TONES[damageType] || tone}` : "";
}

const factHtml = (label, value, tone = toneClass(label)) => value
    ? `<span><span class="muted">${label}:</span> <b class="${tone}">${escapeHtml(value)}</b></span>` : "";
const answerHtml = (label, value) => factHtml(label, value, `tone-${ANSWER_TONES[value]}`);
const blocksHtml = (blocks) => blocks.map(b =>
    `${b.title ? `<h4>${escapeHtml(b.title)}</h4>` : ""}${b.text ? `<p class="lines">${escapeHtml(b.text)}</p>` : ""}`).join("");
const notesHtml = (notes) => notes.length
    ? `<details><summary>Примітки</summary><ul class="notes">${notes.map(n => `<li>${escapeHtml(n)}</li>`).join("")}</ul></details>` : "";

// ---------------------------------------------------------------- герої

const attributeHtml = (attribute, name) => `<span class="attribute ${attribute}">${escapeHtml(name)}</span>`;

const heroTileHtml = (h) => `
    <a class="tile" href="${heroUrl(h.key)}">
        <img src="${escapeHtml(h.img)}" alt="" loading="lazy" width="256" height="144"><span>${escapeHtml(h.name)}</span>
    </a>`;

const MIN_PRO_PICKS = 5; // вінрейт за одну-дві гри нічого не каже, тому такі герої йдуть у кінці
const HERO_SORTS = {
    pick: h => h.pro.pick,
    ban: h => h.pro.ban,
    contest: h => h.pro.pick + h.pro.ban,
    win: h => h.pro.pick >= MIN_PRO_PICKS ? h.pro.win / h.pro.pick : -1,
    public: h => h.public.pick ? h.public.win / h.public.pick : -1,
};

// byPublic: на телефоні вміщується один вінрейт, тоді показуємо той, за яким упорядковано
function heroTableHtml(heroes, byPublic) {
    const [pro, open] = byPublic ? [" opt", ""] : ["", " opt"];
    return `<table class="hero-table">
        <thead><tr>
            <th>Герой</th><th class="num">Вибори</th><th class="num">Заборони</th><th class="num${pro}">Вінрейт у про</th>
            <th class="num${open}">Вінрейт у звичайних іграх</th>
        </tr></thead>
        <tbody>${heroes.map(h => `
            <tr>
                <td>${heroHtml(h)}</td>
                <td class="num">${h.pro.pick}</td>
                <td class="num">${h.pro.ban}</td>
                <td class="num${pro}${h.pro.pick < MIN_PRO_PICKS ? " muted" : ""}">${percent(h.pro.win, h.pro.pick)}</td>
                <td class="num${open}">${percent(h.public.win, h.public.pick)}</td>
            </tr>`).join("")}
        </tbody></table>`;
}

async function heroesHtml() {
    const { heroes, attributes, roles, pro_games: games } = await apiGet("/heroes");
    const [name, attribute, attack, role, sort] = ["heroName", "heroAttribute", "heroAttack", "heroRole", "heroSort"]
        .map(id => document.getElementById(id));
    attribute.insertAdjacentHTML("beforeend", Object.entries(attributes).map(([key, title]) =>
        `<option value="${key}">${escapeHtml(title)}</option>`).join(""));
    role.insertAdjacentHTML("beforeend", roles.map(r => `<option>${escapeHtml(r)}</option>`).join(""));

    const render = () => {
        const text = name.value.trim().toLowerCase();
        const found = heroes.filter(h => h.name.toLowerCase().includes(text)
            && (!attribute.value || h.attribute === attribute.value)
            && (!attack.value || h.melee === (attack.value === "melee"))
            && (!role.value || h.roles.includes(role.value)));
        if (!found.length) return messageHtml("Таких героїв немає. Змініть фільтри.");
        const value = HERO_SORTS[sort.value];
        if (value) {
            found.sort((a, b) => value(b) - value(a) || a.name.localeCompare(b.name));
            return panelHtml("Статистика героїв", heroTableHtml(found, sort.value === "public"), `останні ігри профі: ${number(games)}`);
        }
        return Object.entries(attributes).map(([key, title]) => {
            const group = found.filter(h => h.attribute === key);
            return group.length ? panelHtml(attributeHtml(key, title), `<div class="tiles">${group.map(heroTileHtml).join("")}</div>`, group.length) : "";
        }).join("");
    };
    const page = document.getElementById("heroesPage");
    for (const field of [name, attribute, attack, role, sort]) field.oninput = () => { page.innerHTML = render(); };
    return render();
}

const USED_FOR = { scepter: "Скіпетр Аганіма", shard: "Шард Аганіма" };

function abilityHtml(a) {
    const tags = [a.innate && "вроджена", a.ultimate && "ультимейт", a.granted && USED_FOR[a.granted]].filter(Boolean);
    return `
        <article class="ability">
            <img src="${escapeHtml(a.img)}" alt="" loading="lazy" width="64" height="64">
            <div class="grow">
                <h3>${escapeHtml(a.name_en ?? a.name)} ${a.name_en ? `<span class="muted">${escapeHtml(a.name)}</span>` : ""}
                    ${tags.map(t => `<span class="tag">${t}</span>`).join("")}</h3>
                <div class="facts">
                    ${factHtml("Перезарядка", a.cooldown && `${a.cooldown} с`)}
                    ${factHtml("Мана", a.mana)}
                    ${factHtml("Шкода", a.damage, toneClass("Шкода", a.damage_type))}
                    ${factHtml("Тип шкоди", a.damage_type, toneClass("Шкода", a.damage_type))}
                    ${factHtml("Дальність", a.range)}
                    ${factHtml("Застосування", a.use)}
                    ${answerHtml("Діє крізь імунітет", a.pierces)}
                    ${answerHtml("Розвіювання", a.dispellable)}
                </div>
                ${blocksHtml(a.text)}
                ${a.values.length ? `<dl class="values">${a.values.map(v =>
                    `<div><dt>${escapeHtml(v.title)}</dt><dd class="${toneClass(v.title, a.damage_type)}">${escapeHtml(v.value)}</dd></div>`).join("")}</dl>` : ""}
                ${notesHtml(a.notes)}
            </div>
        </article>`;
}

function upgradesHtml(abilities) {
    const rows = Object.entries(USED_FOR).flatMap(([key, title]) => abilities
        .filter(a => a[key] || a.granted === key)
        .map(a => `
            <div class="upgrade">
                <img src="${escapeHtml(a.img)}" alt="" loading="lazy" width="40" height="40">
                <div><b>${title}</b> <span class="muted">${a.granted === key ? "нова здібність" : "покращує"}: ${escapeHtml(a.name_en ?? a.name)}</span>
                    <p class="lines">${escapeHtml(a[key] ?? a.text.map(b => b.text).join("\n"))}</p></div>
            </div>`));
    return rows.length ? panelHtml("Покращення Аганіма", rows.join("")) : "";
}

const talentsHtml = (talents) => `<div class="talents">${[...talents].reverse().map(t =>
    `<span>${escapeHtml(t.left)}</span><b>${t.level}</b><span>${escapeHtml(t.right)}</span>`).join("")}</div>`;

function heroStatsHtml(h) {
    const s = h.stats;
    const rows = [
        ["Сила", `${s.str_base} <span class="muted">+${s.str_gain.toFixed(1)} за рівень</span>`],
        ["Спритність", `${s.agi_base} <span class="muted">+${s.agi_gain.toFixed(1)} за рівень</span>`],
        ["Інтелект", `${s.int_base} <span class="muted">+${s.int_gain.toFixed(1)} за рівень</span>`],
        ["Здоров'я", `${s.max_health} <span class="muted">+${s.health_regen}/с</span>`],
        ["Мана", `${s.max_mana} <span class="muted">+${s.mana_regen}/с</span>`],
        ["Шкода атаки", `${s.damage_min}–${s.damage_max}`],
        ["Інтервал атаки", `${Number(s.attack_rate.toFixed(2))} с`],
        ["Дальність атаки", s.attack_range],
        ["Броня", s.armor],
        ["Опір магії", `${Math.round(s.magic_resistance)}%`],
        ["Швидкість руху", s.movement_speed],
        ["Огляд удень / вночі", `${s.sight_range_day} / ${s.sight_range_night}`],
    ];
    return `<dl class="values one">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd class="${toneClass(k)}">${v}</dd></div>`).join("")}</dl>`;
}

async function heroPageHtml() {
    const h = pageKey() && await apiGetOrNull(`/heroes/${encodeURIComponent(pageKey())}`);
    if (!h) return notFoundHtml("Такого героя немає.", "heroes.html", "Усі герої");
    document.title = `${h.name} | DOTABASE`;
    const winrate = (part, total) => `<div class="bar"><i style="width: ${total ? 100 * part / total : 0}%"></i></div>`;
    return `
        <div class="profile hero-head">
            <img class="hero-portrait" src="${escapeHtml(h.img)}" alt="" width="256" height="144">
            <div class="grow">
                <h1>${escapeHtml(h.name)}</h1>
                <p>${attributeHtml(h.attribute, h.attribute_name)} <span class="muted">· ${h.melee ? "ближній бій" : "дальній бій"}
                    · складність ${h.complexity} з 3</span></p>
                <p class="muted">${h.roles.map(escapeHtml).join(", ")}</p>
                <p class="summary">${escapeHtml(h.summary)}</p>
            </div>
        </div>
        <div class="stats">
            ${statHtml(h.pro.pick, `разів вибрали профі, останні ігри: ${number(h.pro_games)}`)}
            ${statHtml(h.pro.ban, `разів заборонили профі, останні ігри: ${number(h.pro_games)}`)}
            ${statHtml(percent(h.pro.win, h.pro.pick), "вінрейт у профі", winrate(h.pro.win, h.pro.pick))}
            ${statHtml(percent(h.public.win, h.public.pick), "вінрейт у звичайних іграх", winrate(h.public.win, h.public.pick))}
        </div>
        <div class="wiki-layout">
            <div class="stack">
                ${panelHtml("Здібності", h.abilities.map(abilityHtml).join(""))}
                ${upgradesHtml(h.abilities)}
            </div>
            <div class="stack">
                ${panelHtml("Характеристики", heroStatsHtml(h), "1 рівень")}
                ${panelHtml("Таланти", talentsHtml(h.talents))}
                ${panelHtml("Історія", `<div class="panel-body"><details><summary>Читати</summary><p class="lines">${escapeHtml(h.lore)}</p></details></div>`)}
            </div>
        </div>`;
}

// ---------------------------------------------------------------- предмети

const costHtml = (cost) => cost ? `<span class="gold">${number(cost)}</span>` : "";

// Крамниця: групи предметів зібрано в три частини
const BASIC_SECTIONS = ["Витратні", "Атрибути", "Спорядження", "Різне", "Таємна крамниця"];
const SHOP_PARTS = [
    ["Базові предмети", g => !g.neutral && BASIC_SECTIONS.includes(g.title)],
    ["Складені предмети", g => !g.neutral && !BASIC_SECTIONS.includes(g.title)],
    ["Нейтральні предмети", g => g.neutral],
];

const shopItemHtml = (i, neutral) => `
    <a class="shop-item" href="${itemUrl(i.key)}" data-key="${escapeHtml(i.key)}" aria-label="${escapeHtml(i.name)}">
        ${i.img ? `<img src="${escapeHtml(i.img)}" alt="" loading="lazy" width="88" height="64">` : '<span class="no-image">?</span>'}
        ${neutral || i.cost === null ? "" : `<span class="gold">${number(i.cost)}</span>`}
    </a>`;

// Час ступенів і зачарування. Без них сторінки предметів усе одно відкриваються
const neutralsOrNull = () => apiGet("/neutrals").catch(error => { console.error(error); return null; });

// Заголовок групи. У нейтральних ще й хвилина, з якої їх можна виготовити, та ціна в лютиті
function shopHeadHtml(group, neutrals) {
    const tier = group.neutral && neutrals?.find(t => group.title.endsWith(` ${t.tier}`));
    return `<h3>${escapeHtml(group.title.replace("Нейтральні, ступінь", "Ступінь"))}${
        tier ? `<span>з <b class="tone-time">${tier.start}</b> · ${tier.cost} лютиту</span>` : ""}</h3>`;
}

// Хто які зачарування може отримати на цьому ступені
const enhancementGroupsHtml = (tier) => `
    <div class="enhancements">${tier.enhancements.map((group, i) => `
        <section class="for${i}"><h3>${group.title}</h3>${group.items.map(e => `
            <div class="enhancement">${imageHtml("item", e)}
                <div><b>${escapeHtml(e.name)}</b> <span class="muted small">${escapeHtml(e.name_uk)}</span>
                    <ul>${e.bonuses.map(b => `<li><b class="${b.value.startsWith("-") && !b.title.includes("часу атаки") ? "loss" : toneClass(b.title)}">${
                        escapeHtml(b.value)}</b> ${escapeHtml(b.title)}</li>`).join("")}</ul></div>
            </div>`).join("")}</section>`).join("")}</div>`;

const ENHANCEMENT_NOTE = "Разом із нейтральним предметом вибирають зачарування. Спільні може отримати будь-який герой, решту лише герої з відповідним основним атрибутом.";

const enhancementsHtml = (neutrals, current) => `
    <h2>Зачарування нейтральних предметів</h2>
    <p class="muted enhancement-note">${ENHANCEMENT_NOTE}</p>
    <div class="toggle" role="group" aria-label="Ступінь">${neutrals.map(t =>
        `<button type="button" data-tier="${t.tier}" aria-pressed="${t.tier === current}">Ступінь ${t.tier}, з ${t.start}</button>`).join("")}</div>
    ${enhancementGroupsHtml(neutrals.find(t => t.tier === current))}`;

async function itemsHtml() {
    const [groups, neutrals] = await Promise.all([apiGet("/items"), neutralsOrNull()]);
    let tier = 1; // ступінь, для якого показано зачарування
    const [name, kind] = ["itemName", "itemKind"].map(id => document.getElementById(id));
    const render = () => {
        const text = name.value.trim().toLowerCase();
        const found = groups.filter(g => !kind.value || g.neutral === (kind.value === "neutral"))
            .map(g => ({ ...g, items: g.items.filter(i => i.name.toLowerCase().includes(text)) }))
            .filter(g => g.items.length);
        return SHOP_PARTS.map(([title, belongs]) => {
            const part = found.filter(belongs);
            return part.length ? `
                <h2>${title}</h2>
                <div class="shop${part[0].neutral ? " neutral" : ""}">${part.map(g => `
                    <section>${shopHeadHtml(g, neutrals)}
                        <div class="shop-items">${g.items.map(i => shopItemHtml(i, g.neutral)).join("")}</div></section>`).join("")}</div>` : "";
        }).join("") + (neutrals && !text && kind.value !== "shop" ? `<div id="enhancements">${enhancementsHtml(neutrals, tier)}</div>` : "")
            || messageHtml("Таких предметів немає. Перевірте назву.");
    };
    const page = document.getElementById("itemsPage");
    page.addEventListener("click", (e) => {
        const button = e.target.closest("[data-tier]");
        if (!button) return;
        tier = Number(button.dataset.tier);
        document.getElementById("enhancements").innerHTML = enhancementsHtml(neutrals, tier);
        page.querySelector(`[data-tier="${tier}"]`).focus({ preventScroll: true });
    });
    name.oninput = kind.oninput = () => { page.innerHTML = render(); };
    setupItemCards(page, new Map(groups.flatMap(g => g.items.map(i => [i.key, { ...i, section: g.title }]))));
    return render();
}

// Віконце з описом біля предмета. Мишкою: під час наведення, на телефоні: після дотику
function setupItemCards(page, items) {
    const card = document.createElement("div");
    card.className = "item-card";
    card.id = "itemCard";
    card.hidden = true;
    document.body.append(card);
    const details = new Map(); // уже завантажені описи
    const touch = window.matchMedia("(hover: none)");
    let shown = null;
    let timer;

    const cardHtml = (i, full) => `
        <div class="item-card-head">${imageHtml("item-portrait", i)}
            <div><b>${escapeHtml(i.name)}</b>
                <span class="muted small">${[full?.name_uk, i.section ?? full?.section].filter(Boolean).map(escapeHtml).join(" · ")}</span>${costHtml(i.cost)}</div>
        </div>
        ${full ? `
            ${full.bonuses.length ? bonusesHtml(full.bonuses) : ""}
            ${full.text.length ? `<div class="panel-body item-text">${blocksHtml(full.text)}</div>` : ""}
            ${full.recipes.length ? `<div class="item-card-parts"><span class="muted small">Складається з</span>${full.recipes[0].parts.map(p =>
                imageHtml("item", p)).join("")}${full.recipes[0].recipe_cost ? `<span class="small">+ рецепт ${costHtml(full.recipes[0].recipe_cost)}</span>` : ""}</div>` : ""}` : ""}
        ${touch.matches ? `<a class="btn ghost" href="${itemUrl(i.key)}">Уся сторінка предмета</a>` : ""}`;

    // Праворуч від предмета, якщо там тісно, то ліворуч, а на вузькому екрані під ним або над ним
    const place = (link) => {
        if (touch.matches) return; // на телефоні віконце закріплено внизу екрана
        const box = link.getBoundingClientRect();
        const [width, height] = [card.offsetWidth, card.offsetHeight];
        const screen = { width: document.documentElement.clientWidth, height: window.innerHeight };
        let left = box.right + 10;
        let top = box.top - 10;
        if (left + width > screen.width - 8) left = box.left - width - 10;
        if (left < 8) {
            left = Math.min(Math.max(box.left + box.width / 2 - width / 2, 8), screen.width - width - 8);
            top = box.bottom + 8 + height <= screen.height ? box.bottom + 8 : box.top - height - 8;
        }
        card.style.left = `${left}px`;
        card.style.top = `${Math.max(8, Math.min(top, screen.height - height - 8))}px`;
    };
    const hide = () => {
        clearTimeout(timer);
        shown?.classList.remove("active");
        shown = null;
        card.hidden = true;
    };
    const show = async (link) => {
        if (shown === link) return;
        hide();
        shown = link;
        link.classList.add("active");
        const { key } = link.dataset;
        const draw = () => {
            card.innerHTML = cardHtml(items.get(key), details.get(key));
            card.hidden = false;
            card.scrollTop = 0;
            place(link);
        };
        draw();
        if (details.has(key)) return;
        timer = setTimeout(async () => { // мишка просто пробігає повз: опис не завантажуємо
            try {
                details.set(key, await apiGet(`/items/${encodeURIComponent(key)}`));
                if (shown === link) draw();
            } catch (error) {
                console.error(error); // назва й ціна у віконці лишаються
            }
        }, 80);
    };
    const linkOf = (e) => e.target.closest?.(".shop-item");

    page.addEventListener("mouseover", (e) => {
        if (touch.matches) return;
        if (linkOf(e)) show(linkOf(e));
        else hide();
    });
    page.addEventListener("mouseleave", () => { if (!touch.matches) hide(); });
    page.addEventListener("focusin", (e) => { if (linkOf(e)?.matches(":focus-visible") && !touch.matches) show(linkOf(e)); });
    page.addEventListener("focusout", () => { if (!touch.matches) hide(); });
    page.addEventListener("click", (e) => {
        if (!touch.matches || !linkOf(e)) return;
        e.preventDefault();
        show(linkOf(e));
    });
    document.addEventListener("click", (e) => { if (touch.matches && !linkOf(e) && !card.contains(e.target)) hide(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
    window.addEventListener("scroll", () => { if (!touch.matches) hide(); }, { passive: true });
    for (const id of ["itemName", "itemKind"]) document.getElementById(id)?.addEventListener("input", hide);
}

const bonusesHtml = (bonuses) => `<ul class="bonuses">${bonuses.map(b =>
    `<li><b class="${toneClass(b.title)}">${escapeHtml(b.value)}</b> ${escapeHtml(b.title)}</li>`).join("")}</ul>`;

// Бонуси плашками, здібності предмета окремими блоками
const bonusChipsHtml = (bonuses) => bonuses.length ? `<ul class="bonus-chips">${bonuses.map(b =>
    `<li><b class="${toneClass(b.title)}">${escapeHtml(b.value)}</b> ${escapeHtml(b.title)}</li>`).join("")}</ul>` : "";
const abilitiesHtml = (blocks) => blocks.map(b => `
    <div class="item-ability">${b.title ? `<h3>${escapeHtml(b.title)}</h3>` : ""}<p>${escapeHtml(b.text.replace(/\n\s*\n/g, "\n"))}</p></div>`).join("");

const itemBlockHtml = (title, body) => `<section class="item-block"><h2>${title}</h2>${body}</section>`;

// Складники в рядок: частина + частина + рецепт
const recipeHtml = (recipe) => `<div class="recipe-line">${[
    ...recipe.parts.map(p => shopItemHtml(p)),
    ...recipe.recipe_cost ? [`<div class="shop-item"><span class="no-image recipe">рецепт</span><span class="gold">${number(recipe.recipe_cost)}</span></div>`] : [],
].join('<span class="plus">+</span>')}</div>`;

// ------------ хто й коли купує предмет, за розібраними матчами OpenDota

const FEW_GAMES = 30; // за меншої кількості покупок вінрейт випадковий
const winrateHtml = ({ games, wins }) => games < FEW_GAMES ? '<span class="muted">–</span>'
    : `<span class="${wins * 2 >= games ? "win" : "loss"}">${percent(wins, games)}</span>`;
const numberTileHtml = (value, label) => `<div><b>${value}</b><span class="muted small">${label}</span></div>`;
const minute = (seconds) => seconds % 60 ? clock(seconds) : seconds / 60;

function timesHtml(data) {
    const most = Math.max(...data.times.map(t => t.games));
    return `<div class="time-columns">${data.times.map((t, n) => `
        <div${t.games === most ? ' class="top"' : ""}><b>${percent(t.games, data.games)}</b><i style="height:${Math.round(100 * t.games / most)}px"></i>
            <span>${n ? `${minute(data.times[n - 1].until)}–` : "до "}${minute(t.until)}</span>${winrateHtml(t)}</div>`).join("")}</div>
        <p class="muted small">Хвилина гри: зверху частка покупок, знизу вінрейт. Лише до 30-ї хвилини, пізніших покупок OpenDota не рахує.</p>`;
}

const heroStripHtml = (title, note, heroes, value) => `
    <section class="hero-strip"><h2>${title}</h2>${note ? `<p class="muted small">${note}</p>` : ""}
        <div>${heroes.slice(0, 10).map(h => `<a href="${heroUrl(h.key)}">${imageHtml("portrait", h)}${escapeHtml(h.name)}<b>${value(h)}</b></a>`).join("")}</div>
    </section>`;

function buyersHtml(data) {
    const enough = Math.max(FEW_GAMES, Math.round(data.games / 100)); // щоб угору не потрапляли герої з кількома вдалими іграми
    const best = data.heroes.filter(h => h.games >= enough).sort((a, b) => b.wins / b.games - a.wins / a.games);
    return heroStripHtml("Купують найчастіше", "", data.heroes, h => number(h.games))
        + (best.length > 2 ? heroStripHtml("Найкращий вінрейт із ним", `Найменше покупок на героя: ${number(enough)}`, best, winrateHtml) : "");
}

// Окремо від сторінки, бо OpenDota відповідає не одразу
async function loadPurchases(key) {
    const [times, buyers, numbers] = ["itemTimes", "itemBuyers", "itemNumbers"].map(id => document.getElementById(id));
    if (!times) return;
    try {
        const data = await apiGet(`/items/${encodeURIComponent(key)}/purchases`);
        if (data.games >= 50) { // з меншої кількості покупок нічого не видно
            const wins = data.times.reduce((sum, t) => sum + t.wins, 0);
            numbers.insertAdjacentHTML("beforeend", numberTileHtml(winrateHtml({ games: data.games, wins }), "вінрейт") + numberTileHtml(number(data.games), "покупок"));
            times.innerHTML = itemBlockHtml("Коли купують", timesHtml(data));
            buyers.innerHTML = buyersHtml(data);
            return;
        }
    } catch (error) {
        console.error(error);
    }
    if (times.parentElement.children.length === 1) times.parentElement.remove(); // у колонці більше нічого немає
    else times.remove();
    buyers.remove();
}

async function itemPageHtml() {
    const i = pageKey() && await apiGetOrNull(`/items/${encodeURIComponent(pageKey())}`);
    if (!i) return notFoundHtml("Такого предмета немає.", "items.html", "Усі предмети");
    document.title = `${i.name} | DOTABASE`;
    const tier = i.tier && (await neutralsOrNull())?.find(t => t.tier === i.tier);
    const place = i.tier ? `Нейтральний предмет, ступінь ${i.tier}` : i.section ?? "";
    const facts = factHtml("Перезарядка", i.cooldown && `${i.cooldown} с`) + factHtml("Мана", i.mana) + factHtml("Дальність", i.range);
    setupItemCards(document.getElementById("itemPage"),
        new Map([...i.recipes.flatMap(r => r.parts), ...i.builds_into].map(o => [o.key, o])));
    const side = i.recipes.map((r, n) => itemBlockHtml(i.recipes.length > 1 ? `Складання, варіант ${n + 1}` : "Складання", recipeHtml(r))).join("")
        + (i.builds_into.length ? itemBlockHtml("Входить до складу", `<div class="recipe-line">${i.builds_into.map(o => shopItemHtml(o)).join("")}</div>`) : "")
        + (tier ? itemBlockHtml("Як отримати", `<p>Виготовляють за <b>${tier.cost}</b> лютиту, починаючи з <b class="tone-time">${tier.start}</b>. Лютит дають зачищені табори нейтральних кріпів.</p>`) : "")
        + (i.section && i.cost >= 1400 ? '<div id="itemTimes"></div>' : "");
    return `
        ${i.current ? "" : '<p class="message panel">Цього предмета немає в переліку крамниці: його отримують іншим способом або вже прибрали з гри.</p>'}
        <div class="item-top">
            <div class="item-face">
                ${imageHtml("item-portrait", i)}
                <h1>${escapeHtml(i.name)}</h1>
                <p class="muted">${[i.name_uk, place].filter(Boolean).map(escapeHtml).join(" · ")}</p>
                <div class="item-numbers" id="itemNumbers">${i.cost && !i.tier ? numberTileHtml(`<span class="gold">${number(i.cost)}</span>`, "золота") : ""}${
                    tier ? numberTileHtml(`<span class="tone-time">з ${tier.start}</span>`, "доступний") + numberTileHtml(tier.cost, "лютиту") : ""}</div>
                ${facts ? `<div class="facts">${facts}</div>` : ""}
            </div>
            <div class="item-about">
                ${bonusChipsHtml(i.bonuses)}
                ${abilitiesHtml(i.text)}
                ${notesHtml(i.notes)}
                ${i.lore ? `<p class="muted lore">${escapeHtml(i.lore)}</p>` : ""}
            </div>
            ${side ? `<div class="item-side">${side}</div>` : ""}
        </div>
        <div id="itemBuyers"></div>
        ${tier ? `<div class="item-enhancements"><h2>Зачарування ступеня ${i.tier}</h2><p class="muted enhancement-note">${ENHANCEMENT_NOTE}</p>${enhancementGroupsHtml(tier)}</div>` : ""}`;
}

document.addEventListener("DOMContentLoaded", () => {
    fillPage("heroesPage", heroesHtml);
    fillPage("heroPage", heroPageHtml);
    fillPage("itemsPage", itemsHtml);
    fillPage("itemPage", itemPageHtml).then(() => loadPurchases(pageKey()));
});
