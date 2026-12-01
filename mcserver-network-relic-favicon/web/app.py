from __future__ import annotations

import asyncio
import html
import json
import logging
import os
import re
from pathlib import Path
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, PlainTextResponse, Response
from fastapi.staticfiles import StaticFiles

from core import db
from core.config import PROJECT_ROOT, settings
from core.db import initialize_database
from core.logging_config import configure_logging
from web.api import admin_router, router
from bot.text_clean import clean_partner_summary, fallback_partner_summary
from web.legal_pages import build_legal_page

configure_logging()
logger = logging.getLogger(__name__)
STATIC_DIR = PROJECT_ROOT / "web" / "static"
BUILD_VERSION = "2026.12.01-discord-supervisor-v1"

app = FastAPI(
    title="MCSERVER NETWORK┃HU",
    description="Magyar Minecraft-szerverek, partnerkedés és közösségi lehetőségek az MCSERVER NETWORK┃HU oldalán.",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
app.include_router(router, prefix="/api")
app.include_router(admin_router)


@app.get("/favicon.ico", include_in_schema=False)
def favicon() -> FileResponse:
    return FileResponse(
        STATIC_DIR / "assets" / "favicon.ico",
        media_type="image/vnd.microsoft.icon",
        headers={"Cache-Control": "no-store, max-age=0"},
    )


@app.middleware("http")
async def disable_stale_browser_cache(request, call_next):
    response = await call_next(request)
    if request.url.path == "/" or request.url.path in {
        "/admin", "/partnerek", "/kitpvp", "/kingdoms", "/smp",
        "/minigames", "/oneblock", "/skypvp", "/duels", "/egyeb", "/health",
        "/eula", "/adatkezeles", "/sutik", "/impresszum", "/404", "/robots.txt", "/sitemap.xml", "/favicon.ico",
    } or request.url.path.startswith("/static/") or request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
    return response


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"detail": "A megadott adatok érvénytelenek. Ellenőrizd a kötelező mezőket és a megadott formátumot."},
    )


@app.exception_handler(404)
async def not_found_handler(request: Request, exc) -> HTMLResponse | JSONResponse:
    if request.url.path.startswith(("/api/", "/static/")):
        return JSONResponse(status_code=404, content={"detail": "A kért erőforrás nem található."})
    page_path = STATIC_DIR / "404.html"
    if page_path.exists():
        return HTMLResponse(page_path.read_text(encoding="utf-8"), status_code=404)
    return HTMLResponse("<!doctype html><html lang='hu'><meta charset='utf-8'><title>404</title><h1>Az oldal nem található</h1><a href='/'>Vissza a főoldalra</a></html>", status_code=404)


def _render_legal(key: str) -> HTMLResponse:
    page = build_legal_page(key)
    template = (STATIC_DIR / "legal.html").read_text(encoding="utf-8")
    description = page["lead"].replace('"', "&quot;")
    effective_date = html.escape(str(page["effective_date"]))
    replacements = {
        "{{TITLE}}": html.escape(page["title"]),
        "{{DESCRIPTION}}": html.escape(description, quote=True),
        "{{KICKER}}": html.escape(page["kicker"]),
        "{{LEAD}}": html.escape(page["lead"]),
        "{{WARNING}}": page["warning"],
        "{{CONTENT}}": page["content"],
        "{{DATE}}": html.escape(effective_date),
    }
    for token, value in replacements.items():
        template = template.replace(token, value)
    return HTMLResponse(template)


def _discord_bot_enabled() -> bool:
    """Return whether the Discord bot should run inside this web process."""
    value = os.getenv("RUN_DISCORD_BOT", "false").strip().lower()
    return value in {"1", "true", "yes", "on"}


def _web_worker_count() -> int:
    """Read the configured worker count without failing on invalid input."""
    try:
        return max(1, int(os.getenv("WEB_CONCURRENCY", "1")))
    except (TypeError, ValueError):
        return 1


async def _discord_bot_supervisor() -> None:
    """Run the Discord bot and restart it after unexpected exits."""
    retry_delay = 10
    maximum_retry_delay = 120

    while True:
        try:
            # Import lazily so the website can still start and serve pages
            # even if a Discord-specific dependency is temporarily unavailable.
            from bot.main import main as run_discord_bot

            logger.info(
                "Discord bot indítása",
                extra={"event": "discord_bot_starting", "build": BUILD_VERSION},
            )

            await run_discord_bot()

            logger.warning(
                "A Discord bot főfolyamata leállt; újraindítás következik.",
                extra={"event": "discord_bot_exited"},
            )
            retry_delay = 10

        except asyncio.CancelledError:
            logger.info(
                "Discord bot felügyelő leállítva",
                extra={"event": "discord_bot_supervisor_stopped"},
            )
            raise

        except Exception:
            logger.exception(
                "A Discord bot hibával leállt; automatikus újraindítás következik.",
                extra={"event": "discord_bot_crashed"},
            )

        logger.warning(
            "Discord bot újraindítása %s másodperc múlva.",
            retry_delay,
            extra={"event": "discord_bot_restart_scheduled"},
        )
        await asyncio.sleep(retry_delay)
        retry_delay = min(retry_delay * 2, maximum_retry_delay)


@app.on_event("startup")
async def startup() -> None:
    initialize_database()
    logger.info("A webkiszolgáló elindult", extra={"event": "web_started", "build": BUILD_VERSION})

    app.state.discord_bot_task = None

    if not _discord_bot_enabled():
        logger.warning(
            "A Discord bot indítása ki van kapcsolva (RUN_DISCORD_BOT nem true).",
            extra={"event": "discord_bot_disabled"},
        )
        return

    if not settings.discord_token:
        logger.error(
            "A Discord bot nem indítható el: hiányzik a DISCORD_TOKEN.",
            extra={"event": "discord_bot_missing_token"},
        )
        return

    worker_count = _web_worker_count()
    if worker_count > 1:
        logger.error(
            "A Discord bot nem indult el, mert WEB_CONCURRENCY nagyobb mint 1. "
            "Állítsd WEB_CONCURRENCY=1 értékre, hogy ne induljon el több botpéldány.",
            extra={"event": "discord_bot_multiple_workers_blocked", "count": worker_count},
        )
        return

    app.state.discord_bot_task = asyncio.create_task(
        _discord_bot_supervisor(),
        name="discord-bot-supervisor",
    )
    logger.info(
        "Discord bot háttérfeladat elindítva",
        extra={"event": "discord_task_created", "build": BUILD_VERSION},
    )


@app.on_event("shutdown")
async def shutdown() -> None:
    task = getattr(app.state, "discord_bot_task", None)
    if task is None or task.done():
        return

    logger.info(
        "Discord bot leállítása a webkiszolgáló leállásakor",
        extra={"event": "discord_bot_shutdown_requested"},
    )
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
    except Exception:
        logger.exception(
            "Hiba történt a Discord bot leállítása közben.",
            extra={"event": "discord_bot_shutdown_failed"},
        )


def _page_key(path: str) -> str:
    if path == "/":
        return "home"
    if path == "/partnerek":
        return "all"
    if path == "/egyeb":
        return "other"
    return path.strip("/")


def _safe_invite_url(partner: dict[str, Any]) -> str | None:
    code = str(partner.get("invite_code") or "")
    if not re.fullmatch(r"[A-Za-z0-9-]{2,100}", code):
        return None
    return f"https://discord.gg/{code}"


def _safe_icon_url(partner: dict[str, Any]) -> str | None:
    value = str(partner.get("icon_url") or "")
    if value.startswith("https://cdn.discordapp.com/icons/") and "\n" not in value and '"' not in value:
        return value
    return None


def _server_card(partner: dict[str, Any], categories_by_key: dict[str, dict[str, Any]]) -> str:
    name = html.escape(str(partner.get("name") or "Ismeretlen közösség"))
    cleaned_description = clean_partner_summary(str(partner.get("description") or ""))
    if not cleaned_description:
        cleaned_description = fallback_partner_summary("", partner.get("category"))
    description = html.escape(cleaned_description)
    icon_url = _safe_icon_url(partner)
    if icon_url:
        logo = f'<div class="server-logo"><img src="{html.escape(icon_url, quote=True)}" alt="{name} szerverikonja" loading="lazy" referrerpolicy="no-referrer"></div>'
    else:
        initials = html.escape((str(partner.get("name") or "?")[:1] or "?").upper())
        logo = f'<div class="server-logo"><span>{initials}</span></div>'

    category_tags: list[str] = []
    for key in partner.get("categories") or [partner.get("category") or "other"]:
        category = categories_by_key.get(str(key))
        if category:
            label = html.escape(f"{category['emoji']} {category['name']}")
            color = html.escape(str(category["color"] or "#8993a4"), quote=True)
            category_tags.append(f'<span class="server-category-tag" style="--tag-color:{color}">{label}</span>')
    tags = "".join(f'<span class="server-keyword">{html.escape(str(tag))}</span>' for tag in (partner.get("tags") or [])[:4])
    tag_block = f'<div class="server-keywords">{tags}</div>' if tags else ""
    category_block = f'<div class="server-categories">{"".join(category_tags)}</div>'
    warning = '<div class="server-warning">⚠ A meghívó jelenleg nem érvényes.</div>' if partner.get("status") == "expired_link" else ""
    invite = _safe_invite_url(partner)
    if invite:
        join = f'<a class="join-server-button" href="{html.escape(invite, quote=True)}" target="_blank" rel="noopener noreferrer">Csatlakozás <span>↗</span></a>'
    else:
        join = '<span class="invite-unavailable">Meghívó nem elérhető</span>'
    member_count = partner.get("member_count")
    online_count = partner.get("online_count")
    members = html.escape(f"{int(member_count):,}".replace(",", " ")) if member_count is not None else "—"
    online = html.escape(f"{int(online_count):,}".replace(",", " ")) if online_count is not None else "—"
    return (
        '<article class="server-card">'
        f'<div class="server-card-top">{logo}<div class="server-name-group"><h3 class="server-name">{name}</h3>'
        '<span class="server-type">DISCORD COMMUNITY</span></div><span class="server-mark" title="Partnerközösség">✦</span></div>'
        f'<p class="server-description">{description}</p>{category_block}{tag_block}{warning}'
        f'<div class="server-card-footer"><div class="player-metrics"><span class="player-count">♟ {members}</span>'
        f'<span class="online-count"><i class="online-indicator"></i>{online}</span></div>{join}</div></article>'
    )


def _render_partner_content(page_key: str, partners: list[dict[str, Any]], categories: list[dict[str, Any]]) -> str:
    if page_key == "home":
        return '<div class="empty-directory"><div class="empty-glyph">✦</div><h3>Fedezd fel a magyar Minecraft-közösségeket</h3><p>Válassz játékmódot a fenti világok közül.</p></div>'

    categories_by_key = {item["key"]: item for item in categories}
    if not partners:
        return (
            '<div class="empty-directory"><div class="empty-glyph">✧</div>'
            '<h3>Még nincs megjeleníthető partner</h3>'
            '<p>Amint új partnerhirdetés érkezik, itt fog megjelenni.</p></div>'
        )

    if page_key == "all":
        sections: list[str] = []
        assigned_ids: set[int] = set()
        for category in categories:
            group = [partner for partner in partners if category["key"] in partner.get("categories", [partner.get("category")])]
            if not group:
                continue
            assigned_ids.update(int(partner["id"]) for partner in group)
            emoji = html.escape(str(category["emoji"]))
            name = html.escape(str(category["name"]))
            color = html.escape(str(category["color"] or "#8993a4"), quote=True)
            cards = "".join(_server_card(partner, categories_by_key) for partner in group)
            sections.append(
                f'<section class="directory-category-group" data-cat="{html.escape(category["key"], quote=True)}">'
                f'<div class="directory-category-heading"><span class="category-heading-emoji" style="--category-color:{color}">{emoji}</span>'
                f'<div><h3>{name}</h3><p>{len(group)} megjelenés ebben a kategóriában</p></div></div>'
                f'<div class="partner-grid">{cards}</div></section>'
            )
        unmatched = [partner for partner in partners if int(partner["id"]) not in assigned_ids]
        if unmatched:
            sections.append('<div class="partner-grid">' + "".join(_server_card(partner, categories_by_key) for partner in unmatched) + "</div>")
        return "".join(sections)

    return '<div class="partner-grid">' + "".join(_server_card(partner, categories_by_key) for partner in partners) + "</div>"


def _render_index(path: str) -> HTMLResponse:
    page_key = _page_key(path)
    html_document = (STATIC_DIR / "index.html").read_text(encoding="utf-8")
    show_expired = db.get_setting("show_expired_links", "1") == "1"
    category = None if page_key in {"home", "all"} else page_key
    partners = [] if page_key == "home" else db.list_partners(
        include_expired=show_expired,
        category=category,
        sort="newest",
    )
    categories = db.public_categories()
    stats = db.get_stats()
    site = {
        "community_name": "MCSERVER NETWORK┃HU",
        "community_description": "Magyar Minecraft-szerverek, partnerkedés és közösségi lehetőségek egy helyen.",
    }
    initial_partners = []
    for partner in partners:
        item = dict(partner)
        item["description"] = clean_partner_summary(str(partner.get("description") or "")) or fallback_partner_summary("", partner.get("category"))
        initial_partners.append(item)
    initial_payload = {
        "page": page_key,
        "partners": initial_partners,
        "categories": categories,
        "stats": stats,
        "site": site,
        "build": BUILD_VERSION,
    }
    initial_json = json.dumps(initial_payload, ensure_ascii=False, separators=(",", ":"))
    initial_json = initial_json.replace("&", "\\u0026").replace("<", "\\u003c").replace(">", "\\u003e")

    html_document = html_document.replace('<body class="site-body">', f'<body class="site-body" data-page="{html.escape(page_key, quote=True)}">', 1)
    rendered = _render_partner_content(page_key, partners, categories)
    replacement_count = html_document.count("<!--SERVER_RENDERED_PARTNERS-->")
    html_document = html_document.replace("<!--SERVER_RENDERED_PARTNERS-->", rendered, 1)
    html_document = html_document.replace(
        '<span id="result-count">Partnerek betöltése…</span>',
        f'<span id="result-count">{len(partners)} partner szerver</span>',
    )
    html_document = html_document.replace(
        "</body>",
        f'<script id="initial-page-data" type="application/json">{initial_json}</script></body>',
        1,
    )
    if replacement_count != 1:
        logger.error("A szerveroldali partnerkártyák helye nem található a HTML-ben.")
    return HTMLResponse(html_document)


@app.get("/", include_in_schema=False)
def homepage() -> HTMLResponse:
    return _render_index("/")


@app.get("/kitpvp", include_in_schema=False)
@app.get("/kingdoms", include_in_schema=False)
@app.get("/smp", include_in_schema=False)
@app.get("/minigames", include_in_schema=False)
@app.get("/oneblock", include_in_schema=False)
@app.get("/skypvp", include_in_schema=False)
@app.get("/duels", include_in_schema=False)
@app.get("/egyeb", include_in_schema=False)
@app.get("/partnerek", include_in_schema=False)
def themed_page(request: Request) -> HTMLResponse:
    return _render_index(request.url.path)


@app.get("/admin", include_in_schema=False)
def admin_page() -> FileResponse:
    return FileResponse(STATIC_DIR / "admin.html")


@app.get("/eula", include_in_schema=False)
def eula_page() -> HTMLResponse:
    return _render_legal("eula")


@app.get("/adatkezeles", include_in_schema=False)
def privacy_page() -> HTMLResponse:
    return _render_legal("adatkezeles")


@app.get("/sutik", include_in_schema=False)
def cookies_page() -> HTMLResponse:
    return _render_legal("sutik")


@app.get("/impresszum", include_in_schema=False)
def imprint_page() -> HTMLResponse:
    return _render_legal("impresszum")


@app.get("/404", include_in_schema=False)
def explicit_not_found_page() -> HTMLResponse:
    return HTMLResponse((STATIC_DIR / "404.html").read_text(encoding="utf-8"), status_code=404)


@app.get("/robots.txt", include_in_schema=False)
def robots_txt() -> PlainTextResponse:
    return PlainTextResponse(
        "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin/\nDisallow: /health\nSitemap: /sitemap.xml\n",
        media_type="text/plain",
    )


@app.get("/sitemap.xml", include_in_schema=False)
def sitemap_xml(request: Request) -> Response:
    base = str(request.base_url).rstrip("/")
    routes = ["/", "/partnerek", "/kitpvp", "/kingdoms", "/smp", "/minigames", "/oneblock", "/skypvp", "/duels", "/egyeb", "/eula", "/adatkezeles", "/sutik", "/impresszum"]
    urls = "".join(f"<url><loc>{html.escape(base + route)}</loc></url>" for route in routes)
    body = f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>'
    return Response(content=body, media_type="application/xml")


@app.get("/health", include_in_schema=False)
def health() -> dict[str, Any]:
    stats = db.get_stats()
    bot_task = getattr(app.state, "discord_bot_task", None)
    return {
        "status": "ok",
        "build": BUILD_VERSION,
        "partners": stats["total"],
        "categories": len(stats["categories"]),
        "discord_bot_enabled": _discord_bot_enabled(),
        "discord_bot_task_running": bool(bot_task is not None and not bot_task.done()),
    }
