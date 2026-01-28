FROM node:latest
WORKDIR /app
COPY package*.json .
RUN npm install npm@latest
COPY . .
CMD ["npm", "start"]