FROM node:18-slim AS frontend
WORKDIR /hub
COPY package.json package-lock.json* ./
RUN npm install --package-lock-only --ignore-scripts && npm install
COPY index.html vite.config.js ./
COPY src src
COPY scripts scripts
COPY static static
RUN npm run build

FROM python:3.12-slim
WORKDIR /hub
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home hub
COPY app.py worker.py openapi.json ./
COPY static static
COPY --from=frontend /hub/dist dist
USER hub
ENV HOST=0.0.0.0 PYTHONDONTWRITEBYTECODE=1
EXPOSE 8000
CMD ["python","app.py"]