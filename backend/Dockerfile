# This file builds the production image: it builds the frontend, then runs the backend that also serves the frontend files.
# Edit this file when backend runtime packages, ports, or container startup rules change.
# Copy a stage pattern here when you add another small Python service image.
FROM node:25.6-alpine AS frontend

WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend ./
ENV VITE_BACKEND_URL=/api
RUN npm run build

FROM python:3.14-slim-trixie AS builder

COPY --from=ghcr.io/astral-sh/uv:0.13.7 /uv /uvx /bin/

ENV UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv

WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY backend ./backend

FROM python:3.14-slim-trixie AS runtime

ENV PATH="/opt/venv/bin:${PATH}" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN groupadd --gid 10001 app && \
    useradd --uid 10001 --gid 10001 --create-home --shell /usr/sbin/nologin app && \
    mkdir -p /data && \
    chown -R app:app /app /data

COPY --from=builder /opt/venv /opt/venv
COPY --from=builder /app/backend /app/backend
COPY --from=frontend /web/dist /app/static

ENV STATIC_DIR=/app/static

USER app

EXPOSE 8081

CMD ["python", "-m", "backend.main"]
