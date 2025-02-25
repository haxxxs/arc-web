# Используем образ от Railway Nixpacks
FROM node:20
WORKDIR /app
COPY . .
RUN npm install -g pnpm && pnpm i
