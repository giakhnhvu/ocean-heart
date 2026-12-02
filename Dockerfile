FROM node:26-trixie

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY ./src/ ./src
COPY ./.env ./.env

USER node

CMD [ "node", "--env-file=.env", "./src/main.js" ]
