# syntax=docker/dockerfile:1

FROM node:22-slim AS frontend-builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM golang:1.27-alpine AS backend-builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -buildvcs=false -o /app/server .

FROM alpine:3.21 AS app
WORKDIR /app
COPY --from=backend-builder /app/server /app/server
COPY --from=frontend-builder /app/public /app/public
EXPOSE 8005
CMD ["sh", "-c", "/app/server migrate --force && /app/server serve --host 0.0.0.0 --port 8005"]
