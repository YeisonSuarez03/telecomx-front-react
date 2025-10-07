# Stage 1: Build the React app
FROM node:20-alpine as builder

WORKDIR /app

COPY package*.json ./
RUN npm install

# Accept environment variables at build time
ARG VITE_AUTHORIZER_URL
ARG VITE_AUTHORIZER_COOKIE_NAME
ARG VITE_API_GATEWAY_URL

# Expose them to the build process
ENV VITE_AUTHORIZER_URL=$VITE_AUTHORIZER_URL
ENV VITE_AUTHORIZER_COOKIE_NAME=$VITE_AUTHORIZER_COOKIE_NAME
ENV VITE_API_GATEWAY_URL=$VITE_API_GATEWAY_URL

COPY . .
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
