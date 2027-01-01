#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if [[ ! -f dist/index.html || src -nt dist/index.html || -n "$(find src public -type f -newer dist/index.html -print -quit)" ]]; then
  if ! command -v npm >/dev/null && [[ -s "$HOME/.nvm/nvm.sh" ]]; then
    source "$HOME/.nvm/nvm.sh"
  fi
  npm run build || exit 1
fi
url=http://127.0.0.1:5173/
if curl -fsS --max-time 3 "$url" 2>/dev/null | grep -q '<title>StartupVerse'; then
  open "$url"
  exit 0
fi
echo "Keep this window open while playing. Press Control+C to stop."
python3 -m http.server 5173 --bind 127.0.0.1 --directory dist &
server=$!
trap 'kill "$server" 2>/dev/null' EXIT
while kill -0 "$server" 2>/dev/null; do
  if curl -fsS --max-time 4 "$url" 2>/dev/null | grep -q '<title>StartupVerse'; then
    open "$url"
    break
  fi
  sleep 1
done
wait "$server"
