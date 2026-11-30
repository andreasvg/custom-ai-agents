FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY data ./data
USER node
# No secrets here: they arrive at run time (env_file or /run/secrets).
CMD ["node", "src/api/main.ts"]
