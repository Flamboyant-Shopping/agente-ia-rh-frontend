# Estágio 1: gera o build de produção em /app/dist
FROM node:24-alpine AS build
WORKDIR /app

# Copia só os manifestos antes, para reaproveitar o cache do npm ci
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Estágio 2: só o nginx e os arquivos estáticos
FROM nginx:1.30-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

# Verifica só o nginx, sem depender da API
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
