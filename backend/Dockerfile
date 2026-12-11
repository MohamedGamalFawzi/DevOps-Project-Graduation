FROM node:22-alpine AS base
WORKDIR /app
COPY package.json .
RUN npm install --omit=dev
COPY . .

FROM base AS test
RUN node --test

FROM base
USER node
EXPOSE 3000
CMD ["node", "server.js"]
