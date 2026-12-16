# syntax=docker/dockerfile:1.7

# Stage 1: Build Vite + React application
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies with clean lockfile caching
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

# Copy source and build production bundle
COPY . .
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

# Stage 2: Lightweight Nginx production runtime
FROM nginx:1.27-alpine AS runner

# Remove default nginx static content and config
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

# Ensure nginx user owns runtime directories for non-root compatibility
RUN chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/log/nginx /etc/nginx/conf.d && \
    touch /var/run/nginx.pid && chown -R nginx:nginx /var/run/nginx.pid

USER nginx

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
