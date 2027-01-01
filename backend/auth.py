"""Вхід через Steam (OpenID 2.0) і сесії.

1. /login відправляє браузер на сайт Steam. Пароль користувач вводить лише там.
2. Steam повертає браузер на /callback із підписаним Steam ID.
3. Підпис перевіряємо прямим запитом до Steam: даним із браузера самим по собі не віримо.
4. Створюємо сесію: випадковий ключ у cookie, у базі лише його хеш.
"""
import hashlib
import logging
import os
import re
import secrets
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import RedirectResponse

import db

log = logging.getLogger("uvicorn.error")

STEAM_LOGIN = "https://steamcommunity.com/openid/login"
OPENID_NS = "http://specs.openid.net/auth/2.0"
CLAIMED_ID = re.compile(r"https?://steamcommunity\.com/openid/id/(\d{17})")
REQUIRED_SIGNED = {"op_endpoint", "claimed_id", "identity", "return_to", "response_nonce"}
NONCE_MAX_AGE = 300

SESSION_COOKIE = "dotabase_session"
STATE_COOKIE = "dotabase_login"
SESSION_DAYS = 30

# Адреса сайту в хмарі, де сторінки й API працюють разом. Render задає RENDER_EXTERNAL_URL сам.
# Локально порожня: сторінки відкриває Live Server на порту 5500.
SITE_URL = (os.getenv("SITE_URL") or os.getenv("RENDER_EXTERNAL_URL") or "").rstrip("/")
SITE_ORIGINS = [SITE_URL] if SITE_URL else ["http://127.0.0.1:5500", "http://localhost:5500"]

router = APIRouter(prefix="/api/auth", tags=["Вхід"])


def _addresses(request: Request) -> tuple[str, str]:
    """Адреси API і сайту. Локально вони мають той самий хост (127.0.0.1 або localhost), інакше
    браузер не надішле cookie. Чужий Host відхиляємо, щоб нас не змусили перенаправити на інший сайт."""
    if SITE_URL:
        return SITE_URL, SITE_URL
    host = request.url.hostname
    if host not in ("127.0.0.1", "localhost"):
        raise HTTPException(status_code=400, detail="Невідома адреса сервера")
    return f"http://{host}:{request.url.port or 80}", f"http://{host}:5500"


def _set_cookie(response: Response, api: str, name: str, value: str, max_age: int, path: str) -> None:
    response.set_cookie(
        name, value, max_age=max_age, path=path,
        httponly=True, samesite="lax", secure=api.startswith("https://"),
    )


# ---------------------------------------------------------------- сесії

def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def current_user(request: Request) -> dict | None:
    """Хто увійшов, або None."""
    token = request.cookies.get(SESSION_COOKIE)
    return db.session_user(_hash(token)) if token else None


def require_user(user: dict | None = Depends(current_user)) -> dict:
    if user is None:
        raise HTTPException(status_code=401, detail="Потрібно увійти")
    return user


def visitor(request: Request) -> str:
    """Адреса відвідувача. На хостингу запити приходять через Cloudflare, і справжню адресу пише вона,
    а початок X-Forwarded-For відвідувач може вигадати сам, тому він лише запасний варіант."""
    forwarded = ""
    if SITE_URL:
        forwarded = request.headers.get("cf-connecting-ip") or request.headers.get("x-forwarded-for", "").split(",")[0]
    return forwarded.strip() or (request.client.host if request.client else "")


def same_site(request: Request) -> None:
    """Захист від CSRF: змінювати дані можна лише зі сторінок нашого сайту."""
    if request.headers.get("origin") not in SITE_ORIGINS:
        raise HTTPException(status_code=403, detail="Запит не з сайту DOTABASE")


# ---------------------------------------------------------------- Steam

def _confirmed_by_steam(params: dict[str, str]) -> bool:
    """Питає Steam, чи справді він підписав цю відповідь."""
    body = urllib.parse.urlencode({**params, "openid.mode": "check_authentication"}).encode()
    request = urllib.request.Request(STEAM_LOGIN, data=body, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=15) as response:
        return "is_valid:true" in response.read(4096).decode("utf-8", "replace").split("\n")


def _steam_id(pairs: list[tuple[str, str]], expected_return: str) -> int | None:
    """Steam ID з відповіді Steam, або None, якщо відповідь підроблена, чужа чи застаріла."""
    params = {k: v for k, v in pairs if k.startswith("openid.")}
    if len(params) != sum(k.startswith("openid.") for k, _ in pairs):
        return None  # параметр повторюється: незрозуміло, котрий з них підписано
    get = lambda name: params.get(f"openid.{name}", "")

    match = CLAIMED_ID.fullmatch(get("claimed_id"))
    if (
        match is None
        or get("mode") != "id_res"
        or get("ns") != OPENID_NS
        or get("op_endpoint") != STEAM_LOGIN
        or get("identity") != get("claimed_id")
        or get("return_to") != expected_return
        or not REQUIRED_SIGNED <= set(get("signed").split(","))
    ):
        return None
    try:
        signed_at = datetime.strptime(get("response_nonce")[:20], "%Y-%m-%dT%H:%M:%SZ")
    except ValueError:
        return None
    if abs(time.time() - signed_at.replace(tzinfo=timezone.utc).timestamp()) > NONCE_MAX_AGE:
        return None
    return int(match.group(1)) if _confirmed_by_steam(params) else None


@router.get("/steam/login", summary="Почати вхід: перенаправляє на сайт Steam")
def steam_login(request: Request):
    api, _ = _addresses(request)
    state = secrets.token_urlsafe(24)
    query = urllib.parse.urlencode({
        "openid.ns": OPENID_NS,
        "openid.mode": "checkid_setup",
        "openid.return_to": f"{api}/api/auth/steam/callback?state={state}",
        "openid.realm": api,
        "openid.identity": f"{OPENID_NS}/identifier_select",
        "openid.claimed_id": f"{OPENID_NS}/identifier_select",
    })
    response = RedirectResponse(f"{STEAM_LOGIN}?{query}", status_code=302)
    _set_cookie(response, api, STATE_COOKIE, state, 900, "/api/auth")
    return response


@router.get("/steam/callback", summary="Сюди Steam повертає після входу")
def steam_callback(request: Request):
    api, site = _addresses(request)
    # state пов'язує відповідь із браузером, що почав вхід: чуже посилання на вхід не спрацює
    state = request.query_params.get("state", "")
    expected = request.cookies.get(STATE_COOKIE, "")
    steam_id = None
    if state and secrets.compare_digest(state.encode(), expected.encode()):
        try:
            steam_id = _steam_id(
                request.query_params.multi_items(), f"{api}/api/auth/steam/callback?state={state}"
            )
        except OSError as error:
            log.warning("Steam не відповів під час входу: %s", error)

    if steam_id is None:
        response = RedirectResponse(f"{site}/profile.html?login=failed", status_code=302)
    else:
        old = request.cookies.get(SESSION_COOKIE)
        if old:
            db.delete_session(_hash(old))
        token = secrets.token_urlsafe(32)
        db.create_session(steam_id, _hash(token), SESSION_DAYS * 86400)
        response = RedirectResponse(f"{site}/profile.html", status_code=302)
        _set_cookie(response, api, SESSION_COOKIE, token, SESSION_DAYS * 86400, "/api")
    response.delete_cookie(STATE_COOKIE, path="/api/auth")
    return response


@router.post("/logout", summary="Вийти", dependencies=[Depends(same_site)])
def logout(request: Request, response: Response):
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        db.delete_session(_hash(token))
    response.delete_cookie(SESSION_COOKIE, path="/api")
    return {"status": "ok"}
