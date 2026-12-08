FROM node:26-trixie

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY ./src/ ./src

USER node

CMD [ "node", "./src/main.js" ]
