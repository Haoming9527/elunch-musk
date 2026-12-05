# Stage 1: Build shared, client, and server workspaces
FROM node:22-slim AS builder

WORKDIR /app

COPY package.json package-lock.json* tsconfig.base.json ./
COPY shared/package.json ./shared/
COPY client/package.json ./client/
COPY server/package.json ./server/

RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY shared ./shared
COPY client ./client
COPY server ./server

RUN npm run build

# Stage 2: Production runtime (Express server + built PWA static assets)
FROM node:22-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY server/package.json ./server/

RUN if [ -f package-lock.json ]; then \
      npm ci --omit=dev --workspace=shared --workspace=server --include-workspace-root=false; \
    else \
      npm install --omit=dev --workspace=shared --workspace=server --include-workspace-root=false; \
    fi && npm cache clean --force

COPY --from=builder /app/shared/dist ./shared/dist
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/client/dist ./client/dist

EXPOSE 8080

CMD ["node", "server/dist/index.js"]
