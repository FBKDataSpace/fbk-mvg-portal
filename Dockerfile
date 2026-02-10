FROM node:22

WORKDIR /app
ENV HUSKY=0
COPY package*.json ./
RUN npm install npm@latest
COPY . .
CMD ["npm", "start"]