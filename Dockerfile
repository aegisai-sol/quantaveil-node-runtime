# Single QuantaVeil node, configured entirely from environment variables (see docs/DEPLOY.md).
# Build context = output of deploy/make-context.sh (prebuilt qv-node binary + genesis + website-dist),
# so hosting platforms never receive the source code.
FROM debian:trixie-slim
RUN useradd -m -u 10001 qv && mkdir -p /app /data && chown qv /data
WORKDIR /app
COPY qv-node /app/qv-node
COPY genesis.json /app/genesis.json
COPY website /app/website
ENV QV_GENESIS_FILE=/app/genesis.json QV_DATA_DIR=/data PORT=8080
USER qv
EXPOSE 8080
CMD ["/app/qv-node", "run"]
