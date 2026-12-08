# QuantaVeil node (prebuilt binary, no source). Tuned for tiny hosts (128 MB RAM / 250 MB disk):
# memory-only block window, no block log on disk (re-syncs from peers on restart).
FROM debian:trixie-slim
RUN useradd -m -u 10001 qv && mkdir -p /app /data && chown qv /data
WORKDIR /app
COPY qv-node /app/qv-node
COPY genesis.json /app/genesis.json
COPY website /app/website
ENV QV_GENESIS_FILE=/app/genesis.json QV_DATA_DIR=/data PORT=8080 QV_NO_BLOCK_LOG=1 QV_BLOCK_WINDOW=200
USER qv
EXPOSE 8080
CMD ["/app/qv-node", "run"]
