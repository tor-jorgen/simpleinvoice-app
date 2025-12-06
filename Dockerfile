# Stage 1: Build the React app
FROM node:22-alpine AS builder
ARG API_BASE_URL=http://localhost:8080
ARG CSRF_TOKEN=d2477104-adc0-405f-a2eb-7b49c1371ea3
ENV VITE_API_BASE_URL=$API_BASE_URL
ENV VITE_CSRF_TOKEN=$CSRF_TOKEN
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine-slim
RUN rm /etc/nginx/conf.d/default.conf
COPY --chown=nginx:nginx nginx.conf /etc/nginx/nginx.conf
COPY --from=builder --chown=nginx:nginx  /app/dist /usr/share/nginx/html
USER nginx
EXPOSE 8000
CMD ["nginx", "-g", "daemon off;"]
