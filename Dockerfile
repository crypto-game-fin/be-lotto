# Stage 1: Builder stage
FROM node:22.6.0 AS builder

# Set the working directory
WORKDIR /app

# Copy package.json and yarn.lock to the working directory
COPY package.json yarn.lock ./

# Install dependencies using yarn with frozen lockfile
RUN yarn install --frozen-lockfile

# Copy the entire source code into the image
COPY . .

# Build the application
RUN yarn build

# Stage 2: Production stage
FROM node:22.6.0

# Set the working directory
WORKDIR /app

# Copy only the dist folder and ecosystem config from the builder image
COPY --from=builder /app/dist /app/dist
COPY --from=builder /app/ecosystem.config.js /app/ecosystem.config.js
COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/yarn.lock /app/yarn.lock

# Install production dependencies only
RUN yarn install --production --frozen-lockfile

# Install PM2 globally
RUN yarn global add pm2

# Start the application with PM2
CMD ["pm2-runtime", "start", "ecosystem.config.js"]
