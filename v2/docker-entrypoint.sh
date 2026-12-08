#!/bin/sh
# First start: initialise a testnet-v2 node in $QV_DATA (default /data/testnet-v2).
# Env: PORT (API + P2P port, default 8545), QV_PUBLIC_URL (https://host if reachable from the internet),
#      QV_BOOTNODES (comma/space list), QV_MINE_THREADS (>0 = mine), QV_NAME, QV_WEB_ROOT (serve a website).
set -eu
NET=${QV_NETWORK:-testnet-v2}
D=${QV_DATA:-/data/$NET}
if [ ! -f "$D/node.toml" ]; then
  DP=8545; [ "$NET" = mainnet ] && DP=9545
  ARGS="--network $NET --yes --dir $D --rpc 0.0.0.0:${PORT:-$DP}"
  [ -n "${QV_PUBLIC_URL:-}" ] && ARGS="$ARGS --public-url $QV_PUBLIC_URL"
  [ -n "${QV_NAME:-}" ] && ARGS="$ARGS --name $QV_NAME"
  [ -n "${QV_WEB_ROOT:-}" ] && ARGS="$ARGS --web-root $QV_WEB_ROOT"
  for b in $(echo "${QV_BOOTNODES:-}" | tr ',' ' '); do ARGS="$ARGS --bootnode $b"; done
  qv-node init $ARGS
fi
if [ "${1:-start}" = start ] && [ "${QV_MINE_THREADS:-0}" -gt 0 ]; then
  exec qv-node mine --dir "$D" --threads "$QV_MINE_THREADS"
fi
[ "${1:-start}" = start ] && exec qv-node start --dir "$D"
exec qv-node "$@"
