FROM node:20 AS build

WORKDIR /
COPY . .
# COPY package*.json .

RUN npm install -g pnpm

RUN pnpm i



CMD ["pnpm run build"]
