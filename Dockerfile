# ready-built site (branch made from main): nothing to compile on the server
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY dist ./dist
COPY server.mjs ./server.mjs
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
