FROM node:18-alpine

WORKDIR /app

COPY package.json ./

RUN npm install --omit=dev
RUN apk update && apk add --no-cache sqlite

COPY . .

RUN mkdir -p /app/data

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/database.sqlite

CMD ["node", "server/server.js"]
