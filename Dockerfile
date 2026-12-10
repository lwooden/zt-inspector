# Builder has npm and the compile toolchain. The runtime image is UBI9
# Node.js minimal (glibc, no package manager, no Alpine).
# next.config.ts must set output: "standalone".

FROM registry.access.redhat.com/ubi9/nodejs-22:latest AS builder

USER 0
WORKDIR /app/src

# The UBI Node image often sets NODE_ENV=production, which would skip
# TypeScript, Tailwind, and the rest of the compile toolchain.
COPY package.json package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund \
	&& npm cache clean --force

COPY . .

# Route modules import the database client at load time, and that client
# refuses to load without DATABASE_URL. The pool is not opened during build.
# This value stays in the builder stage; set the real URL at runtime.
ENV NEXT_TELEMETRY_DISABLED=1 \
	NODE_ENV=production \
	DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build

RUN npm run build

FROM registry.access.redhat.com/ubi9/nodejs-22-minimal:latest AS runner

USER 0
WORKDIR /app/src

ENV NODE_ENV=production \
	NEXT_TELEMETRY_DISABLED=1 \
	PORT=3000 \
	HOSTNAME=0.0.0.0

COPY --from=builder --chown=1001:0 /app/src/.next/standalone ./
COPY --from=builder --chown=1001:0 /app/src/.next/static ./.next/static
COPY --from=builder --chown=1001:0 /app/src/public ./public

# Group 0 is writable so OpenShift can run as an arbitrary UID.
# Next writes fetch and image cache under .next/cache.
RUN mkdir -p .next/cache \
	&& chown -R 1001:0 .next \
	&& chmod -R g+rwX .next

USER 1001

EXPOSE 3000

CMD ["node", "server.js"]
