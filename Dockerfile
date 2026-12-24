FROM node:26-trixie AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

FROM node:26-trixie AS run

WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY ./src/ ./src

USER node

CMD [ "node", "./src/bootstrap.js" ]
