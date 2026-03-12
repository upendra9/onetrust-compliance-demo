FROM node:20-alpine

WORKDIR /app

# Copy package files first — Docker layer caching means npm install only
# re-runs when package.json or package-lock.json changes (not on every code change).
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/

# Run as non-root user (security best practice)
USER node

EXPOSE 3001
CMD ["node", "src/index.js"]
