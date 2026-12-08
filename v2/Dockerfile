# QuantaVeil Node container (static musl binaries, ~25 MB image).
#   docker build -t quantaveil/node:testnet-v2 <dir with qv-node, qv-wallet, qv-miner, docker-entrypoint.sh, website/>
FROM alpine:3.20
RUN adduser -S -D -H -h /data quantaveil && apk add --no-cache ca-certificates && mkdir /data && chown quantaveil /data
COPY qv-node qv-wallet qv-miner docker-entrypoint.sh /usr/local/bin/
COPY website /app/website
USER quantaveil
VOLUME /data
# RPC / web UI / Prometheus /metrics / P2P WebSocket (/p2p/ws) all on one port ($PORT, default 8545)
EXPOSE 8545
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- "http://127.0.0.1:${PORT:-8545}/api/status" >/dev/null || exit 1
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["start"]
