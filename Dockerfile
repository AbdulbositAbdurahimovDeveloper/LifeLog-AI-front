# Created by: Abdulbosit
# 1-bosqich: build. API manzili build vaqtida kiritiladi (maxfiy narsa emas).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=/api/v1
ARG VITE_TELEGRAM_BOT=
ARG VITE_GOOGLE_CLIENT_ID=
ARG VITE_FIREBASE_API_KEY=
ENV VITE_API_URL=$VITE_API_URL VITE_TELEGRAM_BOT=$VITE_TELEGRAM_BOT VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY
RUN npm run build

# 2-bosqich: faqat statik fayllar + nginx.
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
