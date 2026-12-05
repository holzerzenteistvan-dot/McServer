#!/usr/bin/env bash
set -Eeuo pipefail

cd "$(dirname "$0")"

# Renderen (és minden olyan környezetben, ahol a beállítások környezeti változók)
# nincs .env fájl. Ilyenkor nem másolunk mintát és nem állunk le.
ON_HOSTED="${RENDER:-}"
if [[ ! -f .env && -z "$ON_HOSTED" && -z "${DISCORD_TOKEN:-}" ]]; then
  cp .env.example .env
  echo "Létrehoztam a .env fájlt az .env.example alapján. Töltsd ki a Discord-, Groq- és adminadatokat, majd indítsd újra a ./run.sh paranccsal."
  exit 1
fi

PYTHON_BOOTSTRAP="$(command -v python3 || command -v python || true)"
if [[ -z "$PYTHON_BOOTSTRAP" ]]; then
  echo "Nem található Python 3. Telepítsd az Arch csomagkezelőjével: sudo pacman -S python python-pip"
  exit 1
fi

if [[ -n "$ON_HOSTED" ]]; then
  # Renderen a függőségeket a buildCommand telepíti a rendszer Pythonjába.
  PYTHON_BIN="$PYTHON_BOOTSTRAP"
else
  if [[ ! -x .venv/bin/python ]]; then
    echo "Python virtuális környezet létrehozása..."
    "$PYTHON_BOOTSTRAP" -m venv .venv
  fi
  PYTHON_BIN="$(pwd)/.venv/bin/python"
  if ! "$PYTHON_BIN" -c "import fastapi, discord, groq, dotenv, uvicorn" >/dev/null 2>&1; then
    echo "A projekt függőségeinek telepítése a saját .venv környezetbe..."
    "$PYTHON_BIN" -m pip install --upgrade pip
    "$PYTHON_BIN" -m pip install -r requirements.txt
  fi
fi

# Render a $PORT-on keresztül várja a webszervert; helyben a WEB_PORT (alapérték 8000) a mérvadó.
# A .env értékei csak akkor számítanak, ha nincs környezeti változó.
read -r WEB_HOST WEB_PORT < <("$PYTHON_BIN" - << 'PY'
import os
from pathlib import Path
from dotenv import dotenv_values
values = dotenv_values(".env") if Path(".env").exists() else {}
def pick(name, default):
    return os.getenv(name) or values.get(name) or default
host = pick("WEB_HOST", "0.0.0.0")
port = os.getenv("PORT") or pick("WEB_PORT", "8000")
print(host, port)
PY
)

if [[ -z "$ON_HOSTED" ]] && command -v ss >/dev/null 2>&1 && ss -ltnH "sport = :${WEB_PORT}" | grep -q .; then
  echo "A ${WEB_PORT} TCP port már használatban van. Valószínűleg egy korábbi webkiszolgáló fut."
  echo "Állítsd le a régi run.sh folyamatot Ctrl+C-vel, vagy ellenőrizd: ss -ltnp sport = :${WEB_PORT}."
  exit 1
fi

echo "MCSERVER NETWORK┃HU indítása ebből a projektmappából: $(pwd)"

"$PYTHON_BIN" -m uvicorn web.app:app --host "$WEB_HOST" --port "$WEB_PORT" &
WEB_PID=$!

# Keep the website alive even if the Discord bot exits (for example after a
# transient 403, network interruption, or a token change). Retry the bot only.
(
  while true; do
    if "$PYTHON_BIN" -m bot.main; then
      BOT_EXIT=0
    else
      BOT_EXIT=$?
    fi
    echo "A Discord bot leállt (kód: ${BOT_EXIT}); újraindítás 10 másodperc múlva."
    sleep 10
  done
) &
BOT_SUPERVISOR_PID=$!

shutdown() {
  trap - INT TERM EXIT
  kill "$BOT_SUPERVISOR_PID" "$WEB_PID" 2>/dev/null || true
  wait "$BOT_SUPERVISOR_PID" "$WEB_PID" 2>/dev/null || true
}
trap shutdown INT TERM EXIT

if wait "$WEB_PID"; then
  WEB_EXIT=0
else
  WEB_EXIT=$?
fi
shutdown
exit "$WEB_EXIT"
