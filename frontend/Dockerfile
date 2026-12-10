# ---------- Étape 1 : compilation de l'application Angular avec Node ----------
FROM node:24-alpine AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx ng build --configuration production

# ---------- Étape 2 : service des fichiers statiques avec Nginx ----------
# L'image finale ne contient ni Node ni node_modules : seulement Nginx et le build.
FROM nginx:1.29-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/jailbreak-ctf/browser /usr/share/nginx/html

EXPOSE 80
