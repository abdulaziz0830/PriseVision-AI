FROM node:22-alpine AS build
WORKDIR /app
COPY public-web/package*.json ./
RUN npm ci
COPY shared /shared
COPY public-web/ .
ARG VITE_API_URL=http://localhost:8000/api/v1
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build
FROM nginx:1.27-alpine
COPY public-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
