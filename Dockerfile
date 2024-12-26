FROM node:20 AS build
WORKDIR /arc-web
COPY . .
# COPY package*.json .
RUN npm install -g pnpm && pnpm i
CMD ["pnpm run build"]