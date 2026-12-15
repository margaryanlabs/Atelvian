# The reference preview must pass native release checks before it can replace a live build.
FROM node:22-alpine AS verification
WORKDIR /app
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node public ./public
COPY --chown=node:node test ./test
COPY --chown=node:node scripts ./scripts
COPY --chown=node:node database ./database
COPY --chown=node:node docs ./docs
COPY --chown=node:node runtime-deps ./runtime-deps
USER node
RUN npm run verify:release
RUN node scripts/resolve-runtime-lock.mjs

FROM node:22-alpine AS preview
WORKDIR /app
COPY --from=verification --chown=node:node /app/package.json ./
COPY --from=verification --chown=node:node /app/src ./src
COPY --from=verification --chown=node:node /app/public ./public
USER node
ENV PORT=3000
EXPOSE 3000
CMD ["node","src/server.mjs"]
