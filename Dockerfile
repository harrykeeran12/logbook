# === Stage 1: Build ============================================================
FROM node:22-alpine AS builder
WORKDIR /app

# Install build toolchain required by native Prisma dependencies (openssl, etc.)
RUN apk add --no-cache python3 make g++

# Install runtime dependencies first (layer caching)
COPY package*.json ./
RUN npm ci

# Copy source and generate Prisma client from schema
COPY . .
RUN npx prisma generate

# Build frontend (Vite) and compile backend (tsc)
RUN npm run build

# Prune dev dependencies so only runtime deps ship to final image
RUN npm prune --omit=dev

# === Stage 2: Runtime =========================================================
FROM node:22-alpine

# openssl is required by Prisma at runtime
RUN apk add --no-cache openssl

WORKDIR /app

# Copy only what's needed to run from the builder stage
COPY --from=builder /app/dist          ./dist
COPY --from=builder /app/prisma        ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/node_modules  ./node_modules

EXPOSE 8080
ENV NODE_ENV=production

CMD ["node", "dist/server.js"]
