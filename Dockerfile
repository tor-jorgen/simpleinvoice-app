# Stage 1: Build the React app
FROM node:26-alpine AS builder
ARG API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$API_BASE_URL

# Prevent pnpm from downloading a non-Alpine Node binary
ENV npm_config_runtime_on_fail=error

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Install standalone pnpm and read version from packageManager in package.json
RUN PNPM_VERSION=$(node -p "require('./package.json').packageManager.split('@')[1].split('+')[0]") && \
    npm install -g "pnpm@${PNPM_VERSION}" --ignore-scripts

# Layer with dependencies
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --ignore-scripts

# Layer with source
COPY public ./public
COPY src ./src
COPY index.html ./
COPY vite.config.mjs tsconfig.json ./

RUN pnpm build

# Stage 2: Serve with nginx
FROM nginx:alpine-slim
RUN \
    apk update && \
    apk upgrade --no-cache && \
    rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder --chmod=755 /app/dist /usr/share/nginx/html
USER nginx
EXPOSE 8000
CMD ["nginx", "-g", "daemon off;"]
