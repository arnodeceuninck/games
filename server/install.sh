#!/usr/bin/env bash
# Installs or updates games-sync on the Docker node and adds it to the existing cloudflared tunnel.
# Safe to run again. The tunnel config is backed up, checked before use, and put back if cloudflared does not start.
set -euo pipefail
HOST=games-sync.arnodece.com DIR=${DIR:-/root/games} CONF=${CONF:-/etc/cloudflared/config.yml} REPO=https://github.com/arnodeceuninck/games
say() { echo "==> $*"; }

[ -f "$CONF" ] || { echo "No tunnel config at $CONF. Nothing changed." >&2; exit 1; }
TUNNEL=$(awk '$1=="tunnel:"{gsub(/["'\'']/,"",$2);print $2;exit}' "$CONF")
[ -n "$TUNNEL" ] || { echo "No tunnel id in $CONF. Nothing changed." >&2; exit 1; }

say "Getting the code"
if [ -d "$DIR/.git" ]; then git -C "$DIR" pull -q --ff-only; else git clone -q --depth 1 "$REPO" "$DIR"; fi
cd "$DIR/server"

PORT=$(sed -n 's/^PORT=//p' .env 2>/dev/null || true)
if [ -z "$PORT" ]; then
  for p in $(seq 8096 8130); do ss -ltnH "sport = :$p" | grep -q . || { PORT=$p; break; }; done
  [ -n "$PORT" ] || { echo "No free port found." >&2; exit 1; }
  echo "PORT=$PORT" > .env
fi

say "Starting the container on 127.0.0.1:$PORT"
docker compose up -d --build --quiet-pull
for i in $(seq 1 20); do curl -fsS -m 3 "http://127.0.0.1:$PORT/health" >/dev/null 2>&1 && break; [ "$i" = 20 ] && { docker compose logs --tail 20; echo "The container does not answer. The tunnel is unchanged." >&2; exit 1; }; sleep 1; done

if grep -qF "$HOST" "$CONF"; then say "The tunnel already has $HOST"; else
  say "Adding $HOST to the tunnel"
  BAK=$CONF.bak-$(date +%Y%m%d%H%M%S); NEW=$(mktemp)
  awk -v h="$HOST" -v p="$PORT" '!d && /^[[:space:]]*-[[:space:]]*service:[[:space:]]*["'\'']?http_status:/ {match($0,/^[[:space:]]*/);i=substr($0,1,RLENGTH);print i "- hostname: " h;print i "  service: http://127.0.0.1:" p;d=1} {print} END{exit !d}' "$CONF" > "$NEW" || { rm -f "$NEW"; echo "No final http_status rule in $CONF, so I left it alone." >&2; exit 1; }
  cloudflared tunnel --config "$NEW" ingress validate || { rm -f "$NEW"; echo "The new config is not valid. The tunnel is unchanged." >&2; exit 1; }
  cp -p "$CONF" "$BAK"; cat "$NEW" > "$CONF"; rm -f "$NEW"
  if ! systemctl restart cloudflared || ! { sleep 5; systemctl is-active --quiet cloudflared; }; then
    cp -p "$BAK" "$CONF"; systemctl restart cloudflared; echo "cloudflared did not start. The old config is back." >&2; exit 1; fi
fi

say "Creating the DNS record"
cloudflared tunnel route dns "$TUNNEL" "$HOST" || echo "The DNS record could not be made. Check it in Cloudflare: CNAME games-sync -> $TUNNEL.cfargotunnel.com, proxied." >&2

for i in $(seq 1 12); do curl -fsS -m 5 "https://$HOST/health" 2>/dev/null && { echo; say "Done: https://$HOST"; exit 0; }; sleep 5; done
say "Installed, but https://$HOST does not answer yet. DNS can take a few minutes."
