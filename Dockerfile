# syntax=docker/dockerfile:1

FROM golang:1.27-alpine AS backend-builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -buildvcs=false -o /app/server .

FROM alpine:3.21 AS app
WORKDIR /app
COPY --from=backend-builder /app/server /app/server
COPY --from=backend-builder /app/public /app/public
EXPOSE 8000
CMD ["sh", "-c", "/app/server migrate --force && /app/server"]
