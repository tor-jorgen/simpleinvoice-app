# Stage 1: Build the React app
FROM node:22-alpine AS builder
ARG API_BASE_URL
ARG CSRF_TOKEN
ENV VITE_API_BASE_URL=$API_BASE_URL
ENV VITE_CSRF_TOKEN=$CSRF_TOKEN
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
