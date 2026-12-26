FROM node:26.15.1-bookworm-slim AS build
WORKDIR /src
COPY package.json ./
RUN npm install -g "$(node -p 'require("./package.json").packageManager')"
COPY . .
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile && \
    pnpm --filter '@thomas-schaller/dice-app...' --workspace-concurrency=1 -r run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/projects/dice-app/dist/browser/ /usr/share/nginx/html/
EXPOSE 80
