# Stage 1: Build the React app
FROM node:22-alpine AS builder
ARG API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$API_BASE_URL
WORKDIR /app

# Layer with dependencies
COPY package*.json ./
RUN npm ci --ignore-scripts

# Layer with source
COPY public ./public
COPY src ./src
COPY index.html ./
COPY vite.config.mjs tsconfig.json ./

RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine-slim
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder --chmod=755 /app/dist /usr/share/nginx/html
USER nginx
EXPOSE 8000
CMD ["nginx", "-g", "daemon off;"]
