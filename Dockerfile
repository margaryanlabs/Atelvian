# Native release and locked runtime dependency verification.
FROM node:22-alpine AS verification
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node public ./public
COPY --chown=node:node test ./test
COPY --chown=node:node scripts ./scripts
COPY --chown=node:node database ./database
COPY --chown=node:node docs ./docs
# Allow unprivileged npm ci to create node_modules; runtime stays non-root.
RUN chown node:node /app
USER node
RUN npm run verify:release
RUN npm ci --ignore-scripts --no-audit --no-fund --omit=dev --registry=https://registry.npmjs.org --fetch-retries=0 --fetch-timeout=20000
RUN node scripts/verify-runtime-drivers.mjs
RUN npm audit --omit=dev --audit-level=high --registry=https://registry.npmjs.org --fetch-retries=0 --fetch-timeout=20000

# Opt-in isolated staging image. Never the default public preview target.
FROM node:22-alpine AS staging
WORKDIR /app
COPY --from=verification --chown=node:node /app/package.json /app/package-lock.json ./
COPY --from=verification --chown=node:node /app/node_modules ./node_modules
COPY --from=verification --chown=node:node /app/src ./src
COPY --from=verification --chown=node:node /app/public ./public
COPY --from=verification --chown=node:node /app/scripts/start-staging.mjs ./scripts/start-staging.mjs
USER node
ENV PORT=3000
EXPOSE 3000
CMD ["node","scripts/start-staging.mjs"]

FROM node:22-alpine AS preview
WORKDIR /app
COPY --from=verification --chown=node:node /app/package.json ./
COPY --from=verification --chown=node:node /app/src ./src
COPY --from=verification --chown=node:node /app/public ./public
USER node
ENV PORT=3000
EXPOSE 3000
CMD ["node","src/server.mjs"]
