#!/usr/bin/env bash
set -Eeuo pipefail

cd "$(dirname "$0")"

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Létrehoztam a .env fájlt az .env.example alapján. Töltsd ki a Discord-, Groq- és adminadatokat, majd indítsd újra a ./run.sh paranccsal."
  exit 1
fi

PYTHON_BOOTSTRAP="$(command -v python3 || command -v python || true)"
if [[ -z "$PYTHON_BOOTSTRAP" ]]; then
  echo "Nem található Python 3. Telepítsd az Arch csomagkezelőjével: sudo pacman -S python python-pip"
  exit 1
fi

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

WEB_HOST="$("$PYTHON_BIN" -c "from dotenv import dotenv_values; print(dotenv_values('.env').get('WEB_HOST') or '0.0.0.0')")"
WEB_PORT="$("$PYTHON_BIN" -c "from dotenv import dotenv_values; print(dotenv_values('.env').get('WEB_PORT') or '8000')")"

if command -v ss >/dev/null 2>&1 && ss -ltnH "sport = :${WEB_PORT}" | grep -q .; then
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
