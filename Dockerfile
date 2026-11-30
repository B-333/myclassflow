# Image du site (Coolify, build pack « Dockerfile »). Ne copie que ce qui est publié :
# outils/, docs/, tests/, .github/, .claude/… restent hors de l'image (voir .dockerignore).
FROM nginx:alpine
COPY deploiement/nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html/
RUN rm -rf /usr/share/nginx/html/deploiement
EXPOSE 80
