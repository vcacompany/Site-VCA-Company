# Site na VPS (EasyPanel). As regras ficam no servidor.conf.
FROM nginx:stable-alpine
COPY servidor.conf /etc/nginx/conf.d/default.conf
COPY . /site
RUN rm -f /site/servidor.conf && chmod -R a+rX /site && nginx -t
EXPOSE 80
