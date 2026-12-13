# Builder has npm and the compile toolchain. The runtime image is UBI9
# Node.js minimal. It keeps the source tree and devDependencies so drizzle-kit
# can migrate, push, and seed. The Next.js server still runs from the
# standalone bundle.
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

RUN npm run build \
	&& mkdir -p .next/standalone/.next \
	&& cp -a .next/static .next/standalone/.next/static \
	&& cp -a public .next/standalone/public \
	&& rm -rf .next/cache

FROM registry.access.redhat.com/ubi9/nodejs-22-minimal:latest AS runner

USER 0
WORKDIR /app/src

ENV NODE_ENV=production \
	NEXT_TELEMETRY_DISABLED=1 \
	PORT=3000 \
	HOSTNAME=0.0.0.0

# Application source, migrations, and node_modules from `npm ci --include=dev`
# (drizzle-kit, tsx, dotenv, and the rest of the dev toolchain).
COPY --from=builder --chown=1001:0 /app/src /app/src

# Group 0 can write the tree so database prep and the Next cache work when
# OpenShift runs as an arbitrary UID.
RUN chown 1001:0 /app/src \
	&& mkdir -p .next/standalone/.next/cache \
	&& chmod g+rwx /app/src \
	&& chmod -R g+rwX drizzle db .next/standalone/.next

USER 1001

EXPOSE 3000

CMD ["node", ".next/standalone/server.js"]
