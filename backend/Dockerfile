# Use small glibc-based image
FROM node:20-bookworm-slim

# Set working directory
WORKDIR /app

# Install system deps needed for onnxruntime
RUN apt-get update && apt-get install -y \
    python3 \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy package files first (better layer caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Install nodemon globally for dev
RUN npm install -g nodemon

# Copy rest of the app
COPY . .

# Expose backend port
EXPOSE 4000

# Default command (dev mode)
CMD ["nodemon", "index.js"]
