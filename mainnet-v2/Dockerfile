# Veylon MAINNET v2.0.0 public seed / read-only RPC node for Render (prebuilt static binary, no source).
# Genesis built in: veylon-mainnet, start 2026-12-12T10:12:00Z (1797070320000 ms),
# hash 0bdad840f6befb54224aca819f593ec5482bd8fbdac0d4fef73a1099122d4cc0. Not mining, no faucet.
FROM debian:trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/* \
 && useradd -m -u 10001 vey && mkdir -p /app /data && chown -R vey:vey /app /data
WORKDIR /app
COPY veylon-node /app/veylon-node
COPY website /app/website
RUN chmod +x /app/veylon-node
USER vey
ENV PORT=10000 QV_NO_UPDATE_CHECK=1
EXPOSE 10000
CMD ["sh", "-c", "DIR=/data/veylon-mainnet-v2; mkdir -p \"$DIR\" 2>/dev/null || DIR=/tmp/veylon-mainnet-v2; mkdir -p \"$DIR\"; [ -e \"$DIR/node.toml\" ] || /app/veylon-node init --network mainnet --yes --dir \"$DIR\" --name qv-main-seed-render --rpc 0.0.0.0:${PORT:-10000} --public-url wss://qv-main-seed-render.onrender.com/p2p/ws --bootnode wss://qv-main-seed-production.up.railway.app/p2p/ws --web-root /app/website --force; exec /app/veylon-node start --dir \"$DIR\""]
