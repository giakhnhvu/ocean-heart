FROM node:26-trixie

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY ./src/ ./src

USER node

CMD [ "node", "./src/bootstrap.js" ]
