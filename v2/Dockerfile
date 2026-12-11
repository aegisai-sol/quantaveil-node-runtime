# Veylon testnet-v2 public seed / RPC node for Render (prebuilt binary, no source in build context).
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
CMD ["sh", "-c", "DIR=/data/veylon-tn2; mkdir -p \"$DIR\" 2>/dev/null || DIR=/tmp/veylon-tn2; mkdir -p \"$DIR\"; [ -e \"$DIR/node.toml\" ] || /app/veylon-node init --network testnet-v2 --dir \"$DIR\" --name qv-v2-seed-render --rpc 0.0.0.0:${PORT:-10000} --public-url wss://qv-v2-seed-render.onrender.com/p2p/ws --web-root /app/website --force >/dev/null; exec /app/veylon-node start --dir \"$DIR\""]
