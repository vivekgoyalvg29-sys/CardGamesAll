FROM node:22-alpine
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY services/server/package.json services/server/package.json
RUN npm install
COPY . .
RUN npm --workspace @cardgames/server run build
EXPOSE 4000
CMD ["npm", "--workspace", "@cardgames/server", "run", "start"]
